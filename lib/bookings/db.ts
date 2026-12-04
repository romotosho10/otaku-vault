import { constants } from "node:fs";
import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { emptyDoc, type VaultDoc } from "./types";

/**
 * One JSON document holds every booking, push subscription and the ticket
 * counter. Writes are compare-and-swap on a version column, so two execs
 * approving at the same instant cannot both win:
 *
 *   read doc + version  ->  patch WHERE version = v  ->  retry if 0 rows
 *
 * Supabase (PostgREST) is the durable backend on Vercel. Locally, and whenever
 * no database is configured, the same protocol runs against .data/bookings.json.
 */

const SUPABASE_TABLE = "vault_state";
const ROW_ID = "vault_state";

export function bookingsDbConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL?.trim() && process.env.SUPABASE_SERVICE_ROLE_KEY?.trim());
}

export function storageMode(): "supabase" | "file" {
  return bookingsDbConfigured() ? "supabase" : "file";
}

/** True when bookings survive a redeploy: Supabase, or a persistent disk. */
export function durableStorage(): boolean {
  return bookingsDbConfigured() || Boolean(process.env.VAULT_DATA_DIR?.trim());
}

type Snapshot = { doc: VaultDoc; version: number };

function base(): string {
  return process.env.SUPABASE_URL!.trim().replace(/\/+$/, "");
}

function headers(): Record<string, string> {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!.trim();
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
  };
}

function normalise(raw: unknown): VaultDoc {
  const doc = (raw ?? {}) as Partial<VaultDoc>;
  return {
    bookings: Array.isArray(doc.bookings) ? doc.bookings : [],
    push: Array.isArray(doc.push) ? doc.push : [],
    nextTicketNo: typeof doc.nextTicketNo === "number" ? doc.nextTicketNo : 1,
  };
}

/* ---------------------------------------------------------------- Supabase */

async function supabaseRead(): Promise<Snapshot> {
  const response = await fetch(
    `${base()}/rest/v1/${SUPABASE_TABLE}?id=eq.${ROW_ID}&select=version,doc&limit=1`,
    { headers: headers(), cache: "no-store", signal: AbortSignal.timeout(10_000) },
  );

  if (!response.ok) throw new Error(`Could not read bookings (${response.status})`);

  const rows = (await response.json()) as { version: number; doc: unknown }[];
  if (rows.length === 0) {
    // First run: create the row. A duplicate insert from a parallel request is
    // fine — whoever loses simply re-reads.
    await fetch(`${base()}/rest/v1/${SUPABASE_TABLE}`, {
      method: "POST",
      headers: { ...headers(), Prefer: "return=minimal,resolution=merge-duplicates" },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
      body: JSON.stringify([{ id: ROW_ID, version: 1, doc: emptyDoc() }]),
    }).catch(() => null);
    return { doc: emptyDoc(), version: 1 };
  }

  return { doc: normalise(rows[0].doc), version: Number(rows[0].version) };
}

async function supabaseWrite(snapshot: Snapshot, doc: VaultDoc): Promise<boolean> {
  const response = await fetch(
    `${base()}/rest/v1/${SUPABASE_TABLE}?id=eq.${ROW_ID}&version=eq.${snapshot.version}&select=version`,
    {
      method: "PATCH",
      headers: { ...headers(), Prefer: "return=representation" },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({ version: snapshot.version + 1, doc }),
    },
  );

  if (!response.ok) throw new Error(`Could not write bookings (${response.status})`);
  const rows = (await response.json().catch(() => [])) as unknown[];
  return rows.length > 0;
}

/* -------------------------------------------------------------- Local file */

type FileShape = Snapshot;

let fileChain: Promise<unknown> = Promise.resolve();
let resolvedDir: string | null = null;

/**
 * Where the JSON fallback lives.
 *
 * `process.cwd()` is read-only on Vercel and most serverless hosts, so writing
 * `.data/bookings.json` there throws EROFS and every booking fails with a
 * generic 500. Pick the first directory we can actually write to instead: an
 * explicit VAULT_DATA_DIR, then the project folder (local dev, a VPS), then
 * the OS temp dir. Only the last one works on a serverless host, and it is
 * per-instance — configure SUPABASE_* for a desk that survives.
 */
async function dataDir(): Promise<string> {
  if (resolvedDir) return resolvedDir;

  const candidates = [
    process.env.VAULT_DATA_DIR?.trim(),
    path.join(process.cwd(), ".data"),
    path.join(os.tmpdir(), "otaku-vault"),
  ].filter((dir): dir is string => Boolean(dir));

  for (const dir of candidates) {
    try {
      await mkdir(dir, { recursive: true });
      await access(dir, constants.W_OK);
      resolvedDir = dir;
      return dir;
    } catch {
      // Not writable here — try the next one.
    }
  }

  throw new Error("No writable directory for the booking desk.");
}

async function filePath(): Promise<string> {
  return path.join(await dataDir(), "bookings.json");
}

async function fileRead(): Promise<FileShape> {
  try {
    const raw = await readFile(await filePath(), "utf8");
    const parsed = JSON.parse(raw) as FileShape;
    return { doc: normalise(parsed.doc), version: Number(parsed.version) || 1 };
  } catch {
    return { doc: emptyDoc(), version: 1 };
  }
}

async function fileWrite(snapshot: FileShape, doc: VaultDoc): Promise<boolean> {
  const current = await fileRead();
  if (current.version !== snapshot.version) return false;
  await writeFile(
    await filePath(),
    JSON.stringify({ version: snapshot.version + 1, doc }, null, 2),
    "utf8",
  );
  return true;
}

/* ------------------------------------------------------------------ Public */

export async function readDoc(): Promise<VaultDoc> {
  if (bookingsDbConfigured()) return (await supabaseRead()).doc;
  return (await fileRead()).doc;
}

/**
 * Applies `update` to the freshest copy of the document and commits it, retrying
 * when another writer got there first. `update` must be pure and must re-check
 * any state it depends on, because it can be replayed.
 */
export async function mutate<T>(
  update: (doc: VaultDoc) => { doc: VaultDoc; result: T },
): Promise<T> {
  const run = async (): Promise<T> => {
    for (let attempt = 0; attempt < 6; attempt += 1) {
      const snapshot = bookingsDbConfigured() ? await supabaseRead() : await fileRead();
      const { doc, result } = update(structuredClone(snapshot.doc));
      const written = bookingsDbConfigured()
        ? await supabaseWrite(snapshot, doc)
        : await fileWrite(snapshot, doc);
      if (written) return result;
      await new Promise((resolve) => setTimeout(resolve, 40 + attempt * 40));
    }
    throw new Error("The booking desk is busy. Try again in a moment.");
  };

  if (bookingsDbConfigured()) return run();

  // Single process: serialise file writes so the version check stays honest.
  const queued = fileChain.then(run, run);
  fileChain = queued.catch(() => null);
  return queued;
}
