"use client";

import { useEffect, useMemo, useState } from "react";
import { useVault } from "@/lib/store";
import type { FeedItem } from "@/lib/types";

type LiveItem = {
  id: string;
  title: string;
  summary: string;
  source: string;
  url: string;
  publishedAt: string;
};

const timeAgo = (iso: string) => {
  const diff = Date.now() - new Date(iso).getTime();
  if (Number.isNaN(diff)) return "now";
  const mins = Math.round(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
};

export function FeedTimeline() {
  const { state, likeFeed, addComment } = useVault();
  const [live, setLive] = useState<LiveItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"All" | "Vault" | "News">("All");
  const [openComments, setOpenComments] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [likedLive, setLikedLive] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/feed")
      .then((response) => response.json())
      .then((data: { items?: LiveItem[] }) => {
        if (!cancelled) setLive(data.items ?? []);
      })
      .catch(() => {
        if (!cancelled) setLive([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const items = useMemo(() => {
    const vault: FeedItem[] = state.feed;
    const combined = [
      ...live.map((item) => ({
        id: `live-${item.id}`,
        title: item.title,
        summary: item.summary,
        source: item.source,
        url: item.url,
        author: "Otaku Vault Admin",
        image: undefined as string | undefined,
        publishedAt: item.publishedAt,
        likes: 0,
        tag: "News",
        live: true,
      })),
      ...vault.map((item) => ({ ...item, live: false, url: undefined as string | undefined })),
    ];
    const filtered =
      filter === "All" ? combined : combined.filter((item) => (filter === "News" ? item.live : !item.live));
    return filtered.sort(
      (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    );
  }, [filter, live, state.feed]);

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_300px] lg:items-start">
      <div>
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {(["All", "Vault", "News"] as const).map((option) => (
            <button
              key={option}
              onClick={() => setFilter(option)}
              className={`rounded-full border px-3.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em] transition ${
                filter === option
                  ? "border-ember bg-ember/15 text-cream"
                  : "border-white/12 text-mist hover:border-white/25 hover:text-cream"
              }`}
            >
              {option}
            </button>
          ))}
          <span className="ml-auto flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-mist">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
            </span>
            {loading ? "scanning sources" : `${live.length} updates · last 24h`}
          </span>
        </div>

        <ol className="relative space-y-3 border-l border-white/10 pl-4 md:pl-6">
          {items.map((item) => {
            const liked = item.live ? likedLive.includes(item.id) : state.likedFeed.includes(item.id);
            const likes = item.likes + (item.live && liked ? 1 : 0);
            const comments = state.comments.filter((comment) => comment.postId === item.id);

            return (
              <li key={item.id} className="relative">
                <span className="absolute -left-[21px] top-5 h-2.5 w-2.5 rounded-full border border-white/25 bg-void md:-left-[29px]" />
                <article className="card p-4 md:p-5">
                  <div className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-mist">
                    <span className="text-flare">{item.tag}</span>
                    <span className="h-1 w-1 rounded-full bg-white/20" />
                    <span>{item.source}</span>
                    <span className="h-1 w-1 rounded-full bg-white/20" />
                    <span>{timeAgo(item.publishedAt)}</span>
                  </div>

                  <div className={item.image ? "mt-3 grid gap-4 sm:grid-cols-[120px_1fr]" : "mt-3"}>
                    {item.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.image}
                        alt=""
                        className="h-24 w-full rounded-lg border border-white/10 object-cover sm:h-20"
                      />
                    )}
                    <div>
                      <h3 className="text-base font-bold leading-snug">
                        {item.url ? (
                          <a href={item.url} target="_blank" rel="noreferrer" className="hover:text-flare">
                            {item.title}
                          </a>
                        ) : (
                          item.title
                        )}
                      </h3>
                      <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-mist">{item.summary}</p>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-4 border-t border-white/8 pt-3">
                    <span className="font-mono text-[9px] uppercase tracking-widest text-mist">
                      {item.author}
                    </span>
                    <button
                      onClick={() => {
                        if (item.live) {
                          setLikedLive((current) =>
                            liked ? current.filter((id) => id !== item.id) : [...current, item.id],
                          );
                        } else {
                          likeFeed(item.id);
                        }
                      }}
                      className={`ml-auto flex items-center gap-1.5 font-mono text-[10px] transition ${
                        liked ? "text-ember" : "text-mist hover:text-cream"
                      }`}
                    >
                      ♥ {likes}
                    </button>
                    <button
                      onClick={() => setOpenComments(openComments === item.id ? null : item.id)}
                      className="flex items-center gap-1.5 font-mono text-[10px] text-mist transition hover:text-cream"
                    >
                      ◌ {comments.length}
                    </button>
                  </div>

                  {openComments === item.id && (
                    <div className="mt-3 space-y-2 rounded-lg border border-white/8 bg-black/20 p-3">
                      {comments.length === 0 && (
                        <p className="text-[11px] text-mist/70">No comments yet.</p>
                      )}
                      {comments.map((comment) => (
                        <p key={comment.id} className="text-[11px] leading-relaxed text-mist">
                          <span className="font-semibold text-cream">{comment.handle}</span> {comment.body}
                        </p>
                      ))}
                      <form
                        onSubmit={(event) => {
                          event.preventDefault();
                          if (addComment(item.id, draft)) setDraft("");
                        }}
                        className="flex gap-2 pt-1"
                      >
                        <input
                          className="input !py-2 !text-[11px]"
                          value={draft}
                          onChange={(event) => setDraft(event.target.value)}
                          placeholder={state.member ? "Reply" : "Join to comment"}
                        />
                        <button type="submit" className="btn btn-primary !px-3 !py-2 !text-[10px]">
                          Send
                        </button>
                      </form>
                    </div>
                  )}
                </article>
              </li>
            );
          })}
        </ol>

        {!loading && items.length === 0 && (
          <p className="rounded-xl border border-dashed border-white/12 p-8 text-center text-sm text-mist">
            Nothing in the last 24 hours. Check back after the next episode drop.
          </p>
        )}
      </div>

      <aside className="space-y-3 lg:sticky lg:top-24">
        <div className="card p-4">
          <p className="label-mono">How this feed works</p>
          <p className="mt-2 text-[11px] leading-relaxed text-mist">
            The timeline checks anime news feeds every 30 minutes and keeps everything from the last
            24 hours. Vault announcements sit above it, written by the admin team.
          </p>
        </div>
        <div className="card p-4">
          <p className="label-mono">Earn while you read</p>
          <ul className="mt-2 space-y-1.5 text-[11px] text-mist">
            <li>Reaction · +5 XP</li>
            <li>Comment · +15 XP</li>
            <li>Room message · +30 XP</li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
