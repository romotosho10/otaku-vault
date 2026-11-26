"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PostCard } from "@/components/cards";
import { Reveal, SectionHead } from "@/components/ui";
import { formatDate, useVault } from "@/lib/store";
import type { Post } from "@/lib/types";

export default function NewsPage() {
  const { state, likePost, addComment, join } = useVault();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [comment, setComment] = useState("");
  const [name, setName] = useState("");
  const [handle, setHandle] = useState("");

  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (hash && state.posts.some((post) => post.id === hash)) {
      setSelectedId(hash);
    }
  }, [state.posts]);

  const selected = state.posts.find((post) => post.id === selectedId) ?? null;
  const comments = state.comments.filter((entry) => entry.postId === selectedId);
  const totalReads = state.posts.reduce((sum, post) => sum + post.readMins * 140, 0);

  const openPost = (post: Post) => {
    setSelectedId(post.id);
    window.history.replaceState(null, "", `#${post.id}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <header className="relative overflow-hidden border-b border-white/8">
        <div className="orb -top-20 right-10 h-56 w-56 bg-sakura/20" />
        <div className="container-x relative py-12 md:py-16">
          <span className="kicker">Newsroom</span>
          <h1 className="display mt-3 max-w-3xl text-4xl md:text-6xl">
            The daily <span className="text-gradient">vault dispatch.</span>
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-mist">
            Reviews, theories and reading guides from the exec desk. Members can comment on every
            story — keep it spoiler-tagged and keep it civil.
          </p>
          <div className="mt-6 flex flex-wrap gap-5 font-mono text-[9px] uppercase tracking-[0.18em] text-mist">
            <span>{state.posts.length} published</span>
            <span>· {state.comments.length} comments</span>
            <span>· {totalReads.toLocaleString()} reads</span>
          </div>
        </div>
      </header>

      {selected ? (
        <article className="container-x py-10 md:py-14">
          <button
            onClick={() => {
              setSelectedId(null);
              window.history.replaceState(null, "", "/news");
            }}
            className="btn btn-ghost !py-2 !text-[10px]"
          >
            ← Back to feed
          </button>

          <div className="mt-6 grid gap-8 lg:grid-cols-[0.72fr_0.28fr]">
            <div>
              {selected.cover && (
                <div className="mb-7 aspect-[16/8] overflow-hidden rounded-2xl border border-white/10">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={selected.cover} alt="" className="h-full w-full object-cover" />
                </div>
              )}
              <div className="flex flex-wrap items-center gap-2">
                <span className="chip !border-ember/40 !bg-ember/10 !text-[#ffb9a8]">{selected.tag}</span>
                <span className="chip">{selected.fandom}</span>
                <span className="font-mono text-[9px] uppercase tracking-widest text-mist">
                  {formatDate(selected.date)} · {selected.readMins} min read
                </span>
              </div>
              <h1 className="display mt-4 text-3xl md:text-[3.2rem]">{selected.title}</h1>
              <p className="mt-4 border-l-2 border-ember/60 pl-4 text-sm leading-relaxed text-cream/80 md:text-base">
                {selected.excerpt}
              </p>
              <div className="mt-7 space-y-4 text-sm leading-[1.9] text-mist md:text-[0.95rem]">
                {selected.body.split("\n\n").map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>

              <div className="mt-8 flex items-center justify-between border-y border-white/10 py-4">
                <p className="font-mono text-[10px] uppercase tracking-widest text-mist">Written by {selected.author}</p>
                <button
                  onClick={() => likePost(selected.id)}
                  className={`flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest transition ${
                    state.likedPosts.includes(selected.id) ? "text-ember" : "text-mist hover:text-cream"
                  }`}
                >
                  ♥ {selected.likes} likes
                </button>
              </div>

              {/* COMMENTS */}
              <section className="mt-10" id="comments">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-extrabold">Comments <span className="text-mist">({comments.length})</span></h2>
                  {state.member && (
                    <span className="font-mono text-[9px] uppercase tracking-widest text-mist">
                      Signed in as {state.member.handle}
                    </span>
                  )}
                </div>

                {state.member ? (
                  <form
                    onSubmit={(event) => {
                      event.preventDefault();
                      if (addComment(selected.id, comment)) setComment("");
                    }}
                    className="mt-4"
                  >
                    <textarea
                      className="input min-h-[90px] resize-y"
                      placeholder="Drop your take. Spoilers get a warning, not a ban… first time."
                      value={comment}
                      onChange={(event) => setComment(event.target.value)}
                      required
                    />
                    <div className="mt-2 flex justify-end">
                      <button type="submit" className="btn btn-primary !py-2.5 !text-[11px]">Post comment</button>
                    </div>
                  </form>
                ) : (
                  <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                    <p className="text-xs text-mist">
                      Comments are for vault members. Create a free pass to join the thread.
                    </p>
                    <form
                      onSubmit={(event) => {
                        event.preventDefault();
                        join(name, handle || name);
                        setName("");
                        setHandle("");
                      }}
                      className="mt-3 grid gap-2 sm:grid-cols-[1fr_1fr_auto]"
                    >
                      <input className="input !py-2.5 !text-xs" placeholder="Display name" value={name} onChange={(event) => setName(event.target.value)} required />
                      <input className="input !py-2.5 !text-xs" placeholder="@handle" value={handle} onChange={(event) => setHandle(event.target.value)} />
                      <button type="submit" className="btn btn-primary !py-2.5 !text-[11px]">Create pass</button>
                    </form>
                  </div>
                )}

                <div className="mt-5 space-y-3">
                  {comments.length === 0 && (
                    <p className="rounded-xl border border-dashed border-white/12 p-5 text-center text-xs text-mist">
                      No comments yet. Be the first to break the silence.
                    </p>
                  )}
                  {comments.map((entry) => (
                    <div key={entry.id} className="rounded-xl border border-white/8 bg-white/[0.02] p-4">
                      <div className="flex items-center gap-2">
                        <span className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-ember/60 to-sakura/40 text-[9px] font-extrabold">
                          {entry.author.slice(0, 2).toUpperCase()}
                        </span>
                        <div>
                          <p className="text-[12px] font-bold">{entry.author}</p>
                          <p className="font-mono text-[8px] uppercase tracking-widest text-mist">
                            {entry.handle} · {formatDate(entry.date)}
                          </p>
                        </div>
                      </div>
                      <p className="mt-2.5 text-[12px] leading-relaxed text-cream/80">{entry.body}</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <aside className="space-y-4">
              <div className="card p-4">
                <p className="label-mono">More from the vault</p>
                <div className="mt-3 space-y-3">
                  {state.posts.filter((post) => post.id !== selected.id).slice(0, 4).map((post) => (
                    <button key={post.id} onClick={() => openPost(post)} className="block w-full text-left">
                      <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-flare">{post.fandom}</p>
                      <p className="mt-0.5 text-[12px] font-semibold leading-snug transition hover:text-flare">{post.title}</p>
                    </button>
                  ))}
                </div>
              </div>
              <div className="card p-4">
                <p className="label-mono">Vault rules</p>
                <ul className="mt-2 space-y-2 text-[11px] leading-relaxed text-mist">
                  <li>01 · Tag manga spoilers in the first line.</li>
                  <li>02 · Argue the take, not the person.</li>
                  <li>03 · Credit artists when you share.</li>
                </ul>
              </div>
              <Link href="/community" className="btn btn-ghost w-full !text-[11px]">Community hub →</Link>
            </aside>
          </div>
        </article>
      ) : (
        <section className="container-x py-10 md:py-14">
          <SectionHead
            kicker="Latest"
            title="All stories"
            copy="Sorted by publication date. Members can comment on any story."
          />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {state.posts.map((post, index) => (
              <Reveal key={post.id} delay={index * 50}>
                <PostCard post={post} onOpen={() => openPost(post)} />
              </Reveal>
            ))}
          </div>
          <p className="mt-8 text-center font-mono text-[9px] uppercase tracking-[0.18em] text-mist">
            {state.posts.length} stories · updated weekly
          </p>
        </section>
      )}
    </>
  );
}
