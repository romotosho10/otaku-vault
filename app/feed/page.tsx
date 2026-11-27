"use client";

import Link from "next/link";
import { FeedTimeline } from "@/components/feed-timeline";
import { Reveal, SectionHead } from "@/components/ui";
import { site } from "@/lib/site";

export default function FeedPage() {
  return (
    <>
      <header className="relative overflow-hidden border-b border-white/8">
        <div className="container-x relative py-12 md:py-16">
          <span className="kicker">The feed</span>
          <h1 className="display mt-3 max-w-3xl text-4xl md:text-6xl">
            Everything from the last <span className="text-gradient">24 hours.</span>
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-mist">
            Anime news pulled straight from the wires, plus every announcement the vault posts.
            Like it, argue about it, then take it to a room.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link href="/community#rooms" className="btn btn-primary">
              Open the rooms
            </Link>
            <a href={site.whatsapp} target="_blank" rel="noreferrer" className="btn btn-ghost">
              WhatsApp channel
            </a>
          </div>
        </div>
      </header>

      <section className="container-x section">
        <Reveal>
          <SectionHead
            kicker="Live timeline"
            title="Fresh from the vault"
            copy="Updates collected automatically and checked against the last 24 hours. Only the newest survive."
          />
        </Reveal>
        <Reveal>
          <FeedTimeline />
        </Reveal>
      </section>
    </>
  );
}
