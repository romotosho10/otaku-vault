"use client";

import Link from "next/link";
import { formatDate, formatMoney, formatTime, formatWeekday, useVault } from "@/lib/store";
import type { EventItem, MerchItem, Post } from "@/lib/types";
import { VaultMark } from "./logo";

export function PostCard({ post, featured = false, onOpen }: { post: Post; featured?: boolean; onOpen?: () => void }) {
  const { state, likePost } = useVault();
  const liked = state.likedPosts.includes(post.id);
  const cover = (
    <div className={`on-dark relative ${featured ? "h-56 md:h-full" : "h-44"} overflow-hidden`}>
      {post.cover ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={post.cover}
          alt=""
          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
        />
      ) : (
        <div className="h-full w-full bg-[radial-gradient(circle_at_30%_20%,#3a2030,#0b0b12_70%)" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a10] via-[#0a0a10]/20 to-transparent" />
      <span className="absolute left-3 top-3 chip !border-white/25 !bg-black/50">{post.tag}</span>
    </div>
  );

  return (
    <article className={`card card-hover group overflow-hidden ${featured ? "md:grid md:grid-cols-2" : ""}`}>
      {onOpen ? (
        <button type="button" onClick={onOpen} className="relative block w-full overflow-hidden text-left" aria-label={`Read ${post.title}`}>
          {cover}
        </button>
      ) : (
        <Link href={`/news#${post.id}`} className="relative block overflow-hidden">
          {cover}
        </Link>
      )}
      <div className={`p-4 md:p-5 ${featured ? "flex flex-col justify-center" : ""}`}>
        <div className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-mist">
          <span className="text-flare">{post.fandom}</span>
          <span className="h-1 w-1 rounded-full bg-white/25" />
          <span>{formatDate(post.date)}</span>
          <span className="h-1 w-1 rounded-full bg-white/25" />
          <span>{post.readMins} min</span>
        </div>
        {onOpen ? (
          <button type="button" onClick={onOpen} className="block text-left">
            <h3 className={`mt-2 font-bold leading-snug transition group-hover:text-flare ${featured ? "text-xl md:text-2xl" : "text-base"}`}>
              {post.title}
            </h3>
          </button>
        ) : (
          <Link href={`/news#${post.id}`}>
            <h3 className={`mt-2 font-bold leading-snug transition group-hover:text-flare ${featured ? "text-xl md:text-2xl" : "text-base"}`}>
              {post.title}
            </h3>
          </Link>
        )}
        <p className={`mt-2 text-xs leading-relaxed text-mist ${featured ? "" : "line-clamp-3"}`}>{post.excerpt}</p>
        <div className="mt-4 flex items-center justify-between">
          <span className="font-mono text-[9px] uppercase tracking-widest text-mist">By {post.author}</span>
          <button
            onClick={() => likePost(post.id)}
            className={`flex items-center gap-1.5 font-mono text-[10px] transition ${
              liked ? "text-ember" : "text-mist hover:text-cream"
            }`}
            aria-label="Like this post"
          >
            ♥ {post.likes}
          </button>
        </div>
      </div>
    </article>
  );
}

export function EventCard({ event }: { event: EventItem }) {
  const { rsvpCount } = useVault();
  const count = rsvpCount(event.id);

  return (
    <article className="card card-hover group overflow-hidden">
      <div className="on-dark relative h-40 overflow-hidden">
        {event.poster.startsWith("/") ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={event.poster} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
        ) : (
          <div className="h-full w-full" style={{ background: event.poster }} />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a10] to-transparent" />
        <div className="absolute bottom-3 left-3 flex gap-1.5">
          {event.tags.slice(0, 2).map((tag) => (
            <span key={tag} className="chip !border-white/20 !bg-black/50 !text-[9px]">{tag}</span>
          ))}
        </div>
        {event.kind === "past" && (
          <span className="absolute right-3 top-3 chip !border-white/20 !bg-black/60">Archive</span>
        )}
      </div>
      <div className="p-4">
        <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-flare">
          {formatWeekday(event.date)} {formatDate(event.date)} · {formatTime(event.date)}
        </p>
        <h3 className="mt-1.5 text-base font-bold leading-snug">{event.title}</h3>
        <p className="mt-1 text-[11px] text-mist">{event.venue}, {event.city}</p>
        <div className="mt-3 flex items-center justify-between">
          <span className="font-mono text-[9px] uppercase tracking-widest text-mist">
            {event.kind === "past" ? `${(event.attendance ?? count).toLocaleString()} attended` : `${count.toLocaleString()} / ${event.capacity} RSVP`}
          </span>
          <Link href={event.kind === "past" ? "/events#archive" : "/events#doomsday"} className="font-mono text-[9px] uppercase tracking-widest text-cream transition hover:text-ember">
            {event.kind === "past" ? "Recap →" : "RSVP →"}
          </Link>
        </div>
      </div>
    </article>
  );
}

export function MerchCard({ item }: { item: MerchItem }) {
  const { toast } = useVault();
  const soldOut = item.status === "Sold out";

  return (
    <article className="card card-hover group overflow-hidden">
      <div className="on-dark relative aspect-square overflow-hidden" style={{ background: item.gradient }}>
        <div className="absolute inset-0 grid place-items-center">
          <VaultMark className="h-20 w-20 text-white/25 transition duration-700 group-hover:scale-110 group-hover:text-white/40" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        {item.badge && <span className="absolute left-3 top-3 chip !border-white/25 !bg-black/50 !text-[9px]">{item.badge}</span>}
        <span className={`absolute right-3 top-3 chip !text-[9px] ${soldOut ? "!border-white/15 !bg-black/50 !text-mist" : "!border-emerald-300/30 !bg-black/50 !text-emerald-200"}`}>
          {item.status}
        </span>
        <div className="absolute bottom-3 left-3 font-mono text-[8px] uppercase tracking-[0.2em] text-white/60">
          Otaku Vault · {item.category}
        </div>
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-bold leading-snug">{item.name}</h3>
          <span className="shrink-0 font-mono text-xs font-bold text-flare">{formatMoney(item.price)}</span>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <span className="font-mono text-[9px] uppercase tracking-widest text-mist">
            {soldOut ? "Restock pending" : `${item.stock} left`}
          </span>
          <button
            disabled={soldOut}
            onClick={() => toast(soldOut ? "Sold out. Join the waitlist on the shop page." : `${item.name} added to your interest list.`, soldOut ? "warn" : "ok")}
            className={`font-mono text-[9px] uppercase tracking-widest transition ${
              soldOut ? "cursor-not-allowed text-mist/50" : "text-cream hover:text-ember"
            }`}
          >
            {soldOut ? "Unavailable" : "Reserve →"}
          </button>
        </div>
      </div>
    </article>
  );
}
