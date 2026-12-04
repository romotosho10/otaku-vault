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

/**
 * A database problem the exec team can actually act on. Supabase answers 401
 * for a wrong key, 404 for a table that was never created, and nothing at all
 * when SUPABASE_URL points somewhere dead — each needs a different fix, so the
 * failure is carried out to the caller instead of becoming a blank 500.
 */
export class StorageError extends Error {
  code: string;
  detail?: string;
  status: number;

  constructor(code: string, message: string, detail?: string, status = 503) {
    super(message);
    this.code = code;
    this.detail = detail;
    this.status = status;
  }
}

export function supabaseHost(): string | null {
  if (!bookingsDbConfigured()) return null;
  try {
    return new URL(base()).host;
  } catch {
    return "an invalid SUPABASE_URL";
  }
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

function supabaseFailure(action: "read" | "write", status: number): StorageError {
  if (status === 401 || status === 403) {
    return new StorageError(
      "STORAGE_AUTH",
      `Supabase rejected the desk's key (${status}). SUPABASE_SERVICE_ROLE_KEY must be the service_role secret, not the anon key.`,
      `host ${supabaseHost() ?? "?"} · ${action}`,
    );
  }
  if (status === 404) {
    return new StorageError(
      "STORAGE_TABLE_MISSING",
      `Supabase has no ${SUPABASE_TABLE} table (404). Run db/bookings.sql in the Supabase SQL editor.`,
      `host ${supabaseHost() ?? "?"} · ${action}`,
    );
  }
  return new StorageError(
    "STORAGE_UNREACHABLE",
    `Supabase answered ${status} while trying to ${action} bookings. Check SUPABASE_URL (${supabaseHost() ?? "unset"}).`,
    action,
  );
}

async function supabaseCall(url: string, init: RequestInit, action: "read" | "write"): Promise<Response> {
  try {
    return await fetch(url, {
      ...init,
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
  } catch (error) {
    throw new StorageError(
      "STORAGE_UNREACHABLE",
      `Could not reach Supabase at ${supabaseHost() ?? "an unset SUPABASE_URL"} while trying to ${action} bookings.`,
      error instanceof Error ? error.message : String(error),
    );
  }
}

async function supabaseRead(): Promise<Snapshot> {
  const response = await supabaseCall(
    `${base()}/rest/v1/${SUPABASE_TABLE}?id=eq.${ROW_ID}&select=version,doc&limit=1`,
    { headers: headers() },
    "read",
  );

  if (!response.ok) throw supabaseFailure("read", response.status);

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
  const response = await supabaseCall(
    `${base()}/rest/v1/${SUPABASE_TABLE}?id=eq.${ROW_ID}&version=eq.${snapshot.version}&select=version`,
    {
      method: "PATCH",
      headers: { ...headers(), Prefer: "return=representation" },
      body: JSON.stringify({ version: snapshot.version + 1, doc }),
    },
    "write",
  );

  if (!response.ok) throw supabaseFailure("write", response.status);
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

export type StorageReport =
  | { mode: "supabase" | "file"; ok: true; host: string | null; doc: VaultDoc }
  | { mode: "supabase" | "file"; ok: false; host: string | null; code: string; error: string };

/**
 * One honest read of the desk, for `GET /api/bookings`. A broken database used
 * to surface as a blank 500 with no clue in it; this names the host, the code
 * and the fix instead.
 */
export async function storageReport(): Promise<StorageReport> {
  const mode = storageMode();
  const host = supabaseHost();

  try {
    return { mode, ok: true, host, doc: await readDoc() };
  } catch (error) {
    return {
      mode,
      ok: false,
      host,
      code: error instanceof StorageError ? error.code : "STORAGE_UNKNOWN",
      error: error instanceof Error ? error.message : String(error),
    };
  }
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
