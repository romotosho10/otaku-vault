import { NextResponse } from "next/server";

export const revalidate = 1800;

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

export async function GET() {
  try {
    const response = await fetch("https://www.animenewsnetwork.com/all/rss.xml", {
      headers: { "User-Agent": "OtakuVault/1.0 (+https://otakuvault.club)" },
      next: { revalidate: 1800 },
      signal: AbortSignal.timeout(9000),
    });
    if (!response.ok) return NextResponse.json({ items: [] });

    const xml = await response.text();
    const blocks = [...xml.matchAll(/<item[^>]*>([\s\S]*?)<\/item>/g)].map((match) => match[1]);
    const cutoff = Date.now() - 24 * 3600_000;

    const items: Item[] = blocks
      .map((block, index) => {
        const published = pick(block, "pubDate");
        const parsed = new Date(published);
        return {
          id: `ann-${index}-${parsed.getTime() || index}`,
          title: pick(block, "title"),
          summary: pick(block, "description").slice(0, 240),
          source: "Anime News Network",
          url: pick(block, "link"),
          publishedAt: Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString(),
          valid: !Number.isNaN(parsed.getTime()) && parsed.getTime() >= cutoff,
        };
      })
      .filter((item) => item.valid && item.title)
      .map(({ valid: _valid, ...item }) => item)
      .slice(0, 10);

    return NextResponse.json({ items });
  } catch {
    return NextResponse.json({ items: [] });
  }
}
