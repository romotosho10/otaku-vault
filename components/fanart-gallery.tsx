"use client";

import { useState } from "react";
import { useVault } from "@/lib/store";
import { Modal } from "./ui";

export function FanArtGallery({ limit }: { limit?: number }) {
  const { state, likeArt, submitArt } = useVault();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState(state.member?.handle ?? "");
  const [fandom, setFandom] = useState("");
  const [kind, setKind] = useState<"Fanart" | "Meme">("Fanart");

  const approved = state.fanart.filter((art) => art.status === "approved");
  const visible = limit ? approved.slice(0, limit) : approved;

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    submitArt({ title, artist, fandom, kind });
    setTitle("");
    setFandom("");
    setOpen(false);
  };

  return (
    <>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {visible.map((art) => (
          <figure key={art.id} className="group relative overflow-hidden rounded-2xl border border-white/10">
            <div className="aspect-[4/5] overflow-hidden">
              {art.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={art.image}
                  alt={art.title}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                />
              ) : (
                <div className="relative h-full w-full transition duration-700 group-hover:scale-110" style={{ background: art.gradient }}>
                  <div className="absolute inset-0 opacity-30 grain" />
                  <span className="absolute inset-0 grid place-items-center px-4 text-center font-display text-lg font-extrabold leading-tight text-white/85">
                    {art.title}
                  </span>
                </div>
              )}
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-3">
              <p className="font-mono text-[8px] uppercase tracking-[0.2em] text-flare">{art.fandom}</p>
              <p className="mt-0.5 truncate text-[12px] font-bold">{art.title}</p>
              <div className="mt-1 flex items-center justify-between">
                <span className="truncate text-[10px] text-mist">{art.artist}</span>
                <button
                  onClick={() => likeArt(art.id)}
                  aria-label={`Like ${art.title}`}
                  className={`flex items-center gap-1 font-mono text-[9px] transition ${
                    state.likedArt.includes(art.id) ? "text-ember" : "text-mist hover:text-cream"
                  }`}
                >
                  ♥ {art.likes}
                </button>
              </div>
            </div>
            <span className="absolute left-2 top-2 chip !border-white/20 !bg-black/50 !text-[8px]">{art.kind}</span>
          </figure>
        ))}

        <button
          onClick={() => setOpen(true)}
          className="group flex aspect-[4/5] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-white/20 bg-white/[0.02] p-4 text-center transition hover:border-ember/60 hover:bg-ember/[0.06]"
        >
          <span className="grid h-10 w-10 place-items-center rounded-full border border-white/20 text-xl text-mist transition group-hover:border-ember group-hover:text-ember">
            +
          </span>
          <span className="text-[12px] font-bold">Submit your art</span>
          <span className="text-[10px] leading-relaxed text-mist">Fanart or meme. Reviewed by execs.</span>
        </button>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Submit to the gallery"
        description="Drop your handle and title. Execs review every upload before it goes live."
      >
        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className="label" htmlFor="art-title">Artwork title</label>
            <input id="art-title" className="input" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Domain Expansion: Winter" required />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="art-artist">Your handle</label>
              <input id="art-artist" className="input" value={artist} onChange={(event) => setArtist(event.target.value)} placeholder="@yourhandle" required />
            </div>
            <div>
              <label className="label" htmlFor="art-fandom">Fandom</label>
              <input id="art-fandom" className="input" value={fandom} onChange={(event) => setFandom(event.target.value)} placeholder="Jujutsu Kaisen" />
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
            Image upload needs connected storage. For now your submission enters the queue as a
            text card and an exec can attach the file.
          </div>
          <button type="submit" className="btn btn-primary w-full">Send to exec review</button>
        </form>
      </Modal>
    </>
  );
}
