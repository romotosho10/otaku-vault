import { NextResponse } from "next/server";

export const revalidate = 900;

type Item = {
  id: string;
  title: string;
  summary: string;
  source: string;
  url: string;
  publishedAt: string;
};

const decode = (value: string) =>
  value
    .replace(/<!\[CDATA\[(.*?)\]\]>/gs, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&hellip;/g, "…")
    .replace(/\s+/g, " ")
    .trim();

const pick = (block: string, tag: string) => {
  const match = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`));
  return match ? decode(match[1]) : "";
};

type Source = { label: string; url: string };

/** Curated feeds. Add or remove a source here and the timeline follows. */
const FEEDS: Source[] = [
  { label: "Anime News Network", url: "https://www.animenewsnetwork.com/all/rss.xml" },
  { label: "Crunchyroll News", url: "https://www.crunchyroll.com/news/rss" },
];

async function readFeed(source: Source, cutoff: number): Promise<Item[]> {
  try {
    const response = await fetch(source.url, {
      headers: { "User-Agent": "OtakuVault/1.0 (+https://otakuvault.club)" },
      next: { revalidate: 900 },
      signal: AbortSignal.timeout(9000),
    });
    if (!response.ok) return [];

    const xml = await response.text();
    const blocks = [...xml.matchAll(/<item[^>]*>([\s\S]*?)<\/item>/g)].map((match) => match[1]);

    return blocks
      .map((block, index) => {
        const parsed = new Date(pick(block, "pubDate"));
        return {
          id: `${source.label}-${index}-${parsed.getTime() || index}`,
          title: pick(block, "title"),
          summary: pick(block, "description").slice(0, 240),
          source: source.label,
          url: pick(block, "link"),
          publishedAt: parsed.toISOString(),
          valid: !Number.isNaN(parsed.getTime()) && parsed.getTime() >= cutoff,
        };
      })
      .filter((item) => item.valid && item.title && item.url)
      .map(({ valid: _valid, ...item }) => item);
  } catch {
    return [];
  }
}

/** Anime chatter from X (Twitter), when a bearer token is configured. */
async function readX(cutoff: number): Promise<Item[]> {
  const bearer = process.env.X_BEARER_TOKEN?.trim();
  if (!bearer) return [];

  const query = encodeURIComponent(
    '(anime OR manga OR "anime news") (trailer OR announcement OR season OR film) -is:retweet lang:en',
  );

  try {
    const response = await fetch(
      `https://api.x.com/2/tweets/search/recent?query=${query}&max_results=10&tweet.fields=created_at,public_metrics`,
      {
        headers: { Authorization: `Bearer ${bearer}` },
        next: { revalidate: 900 },
        signal: AbortSignal.timeout(9000),
      },
    );

    if (!response.ok) return [];

    const payload = (await response.json()) as {
      data?: { id: string; text: string; created_at?: string; public_metrics?: { like_count?: number } }[];
    };

    return (payload.data ?? [])
      .map((tweet) => {
        const parsed = new Date(tweet.created_at ?? "");
        return {
          id: `x-${tweet.id}`,
          title: tweet.text.split("\n")[0].slice(0, 140),
          summary: tweet.text.replace(/\s+/g, " ").slice(0, 220),
          source: "X · anime",
          url: `https://x.com/i/web/status/${tweet.id}`,
          publishedAt: parsed.toISOString(),
          valid: !Number.isNaN(parsed.getTime()) && parsed.getTime() >= cutoff,
        };
      })
      .filter((item) => item.valid)
      .map(({ valid: _valid, ...item }) => item);
  } catch {
    return [];
  }
}

export async function GET() {
  const cutoff = Date.now() - 48 * 3600_000;

  try {
    const [feeds, x] = await Promise.all([Promise.all(FEEDS.map((source) => readFeed(source, cutoff))), readX(cutoff)]);

    const seen = new Set<string>();
    const items = [...feeds.flat(), ...x]
      .filter((item) => {
        const key = item.title.toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
      .slice(0, 24);

    return NextResponse.json({ items, sources: [...FEEDS.map((feed) => feed.label), ...(process.env.X_BEARER_TOKEN ? ["X"] : [])] });
  } catch {
    return NextResponse.json({ items: [] });
  }
}
