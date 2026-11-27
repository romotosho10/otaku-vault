"use client";

import { useState } from "react";
import { useVault } from "@/lib/store";
import type { FanArt } from "@/lib/types";
import { Modal } from "./ui";

export function FanArtGallery({ limit }: { limit?: number }) {
  const { state, likeArt, submitArt, addComment } = useVault();
  const [openSubmit, setOpenSubmit] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState(state.member?.handle ?? "");
  const [fandom, setFandom] = useState("");
  const [kind, setKind] = useState<"Fanart" | "Meme">("Fanart");
  const [comment, setComment] = useState("");

  const approved = state.fanart.filter((art) => art.status === "approved");
  const visible = limit ? approved.slice(0, limit) : approved;
  const active = approved.find((art) => art.id === activeId) ?? null;
  const activeComments = active
    ? state.comments.filter((item) => item.postId === active.id).slice(0, 20)
    : [];

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    submitArt({ title, artist, fandom, kind });
    setTitle("");
    setFandom("");
    setOpenSubmit(false);
  };

  return (
    <>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {visible.map((art) => (
          <ArtTile key={art.id} art={art} onOpen={() => setActiveId(art.id)} />
        ))}

        <button
          onClick={() => setOpenSubmit(true)}
          className="group flex aspect-[4/5] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-white/20 bg-white/[0.02] p-4 text-center transition hover:border-ember/60 hover:bg-ember/[0.06]"
        >
          <span className="grid h-10 w-10 place-items-center rounded-full border border-white/20 text-xl text-mist transition group-hover:border-ember group-hover:text-ember">
            +
          </span>
          <span className="text-[12px] font-bold">Submit your art</span>
          <span className="text-[10px] leading-relaxed text-mist">
            Reviewed by execs. Approved pieces hang here with your credit.
          </span>
        </button>
      </div>

      {/* LIGHTBOX */}
      <Modal
        open={Boolean(active)}
        onClose={() => setActiveId(null)}
        title={active?.title ?? "Vault walls"}
        description={active ? `${active.artist} · ${active.fandom}` : undefined}
        wide
      >
        {active && (
          <div className="space-y-4">
            <figure
              className="protected-art relative overflow-hidden rounded-2xl border border-white/10 bg-black"
              onContextMenu={(event) => event.preventDefault()}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={active.image ?? ""}
                alt={`${active.title} by ${active.artist}`}
                draggable={false}
                onDragStart={(event) => event.preventDefault()}
                className="pointer-events-none w-full select-none object-contain"
              />
              <span className="absolute bottom-2 right-2 rounded-full bg-black/70 px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.14em] text-white/70">
                {active.credit ?? "Otaku Vault"} · do not repost
              </span>
            </figure>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold">{active.title}</p>
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-mist">
                  {active.artist} · art by {active.credit ?? "JARTS"}
                </p>
              </div>
              <button
                onClick={() => likeArt(active.id)}
                className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[10px] transition ${
                  state.likedArt.includes(active.id)
                    ? "border-ember/50 bg-ember/10 text-ember"
                    : "border-white/15 text-mist hover:text-cream"
                }`}
              >
                ♥ {active.likes}
              </button>
            </div>

            <div className="rounded-xl border border-white/10 bg-black/20 p-3 text-[10px] leading-relaxed text-mist">
              Every piece belongs to the artist. Downloading and reposting are disabled here — ask
              the artist before you share.
            </div>

            <div>
              <p className="label-mono mb-2">Comments · {activeComments.length}</p>
              <div className="space-y-2">
                {activeComments.map((item) => (
                  <div key={item.id} className="rounded-lg border border-white/8 bg-white/[0.02] px-3 py-2">
                    <p className="text-[11px] font-semibold text-cream">
                      {item.author} <span className="font-mono text-[9px] text-mist">{item.date.slice(0, 10)}</span>
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-mist">{item.body}</p>
                  </div>
                ))}
                {activeComments.length === 0 && (
                  <p className="text-[11px] text-mist/70">No comments yet. Say something about the piece.</p>
                )}
              </div>
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  if (addComment(active.id, comment)) setComment("");
                }}
                className="mt-3 flex gap-2"
              >
                <input
                  className="input !py-2.5 !text-xs"
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  placeholder={state.member ? "Add a comment" : "Join the vault to comment"}
                  aria-label="Comment on this artwork"
                />
                <button type="submit" className="btn btn-primary !py-2.5 !text-[11px]">
                  Post
                </button>
              </form>
            </div>
          </div>
        )}
      </Modal>

      {/* SUBMIT */}
      <Modal
        open={openSubmit}
        onClose={() => setOpenSubmit(false)}
        title="Submit to the vault walls"
        description="Execs review every upload. If it passes, it hangs here with your handle and credit."
      >
        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className="label" htmlFor="art-title">Artwork title</label>
            <input id="art-title" className="input" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Lines at Golden Hour" required />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="art-artist">Your handle</label>
              <input id="art-artist" className="input" value={artist} onChange={(event) => setArtist(event.target.value)} placeholder="@yourhandle" required />
            </div>
            <div>
              <label className="label" htmlFor="art-fandom">Fandom</label>
              <input id="art-fandom" className="input" value={fandom} onChange={(event) => setFandom(event.target.value)} placeholder="Original" />
            </div>
          </div>
          <div>
            <span className="label">Type</span>
            <div className="flex gap-2">
              {(["Fanart", "Meme"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setKind(option)}
                  className={`flex-1 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    kind === option ? "border-ember bg-ember/15 text-cream" : "border-white/12 text-mist"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-dashed border-white/15 bg-black/20 p-4 text-center text-[10px] leading-relaxed text-mist">
            Send the file to the exec team on WhatsApp after submitting — the desk attaches it and
            keeps your credit on the piece.
          </div>
          <button type="submit" className="btn btn-primary w-full">Send to exec review</button>
        </form>
      </Modal>
    </>
  );
}

function ArtTile({ art, onOpen }: { art: FanArt; onOpen: () => void }) {
  const { state, likeArt } = useVault();
  const liked = state.likedArt.includes(art.id);

  return (
    <figure className="group relative overflow-hidden rounded-2xl border border-white/10">
      <button
        type="button"
        onClick={onOpen}
        className="protected-art block aspect-[4/5] w-full overflow-hidden"
        aria-label={`View ${art.title}`}
        onContextMenu={(event) => event.preventDefault()}
      >
        {art.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={art.image}
            alt={`${art.title} by ${art.artist}`}
            draggable={false}
            className="h-full w-full select-none object-cover transition duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="relative h-full w-full" style={{ background: art.gradient }}>
            <span className="absolute inset-0 grid place-items-center px-4 text-center text-lg font-extrabold leading-tight text-white/85">
              {art.title}
            </span>
          </div>
        )}
      </button>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/5 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3">
        <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-flare">{art.fandom}</p>
        <p className="mt-0.5 truncate text-[12px] font-bold text-white">{art.title}</p>
        <div className="mt-1 flex items-center justify-between">
          <span className="truncate text-[10px] text-white/65">{art.artist}</span>
          <span className="flex items-center gap-1 font-mono text-[9px] text-white/65">♥ {art.likes}</span>
        </div>
      </div>
      <button
        type="button"
        onClick={() => likeArt(art.id)}
        aria-label={`Like ${art.title}`}
        className={`absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full border text-[11px] backdrop-blur transition ${
          liked ? "border-ember/60 bg-ember/30 text-white" : "border-white/25 bg-black/40 text-white/75"
        }`}
      >
        ♥
      </button>
    </figure>
  );
}
