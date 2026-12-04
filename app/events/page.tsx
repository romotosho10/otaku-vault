"use client";

import Link from "next/link";
import { Countdown } from "@/components/countdown";
import { TicketDesk } from "@/components/ticket-desk";
import { Reveal, SectionHead, StatTile } from "@/components/ui";
import { site, ticketDesk } from "@/lib/site";
import { formatDate, formatTime, formatWeekday, useVault } from "@/lib/store";

export default function EventsPage() {
  const { state } = useVault();
  const event = state.events.find((item) => item.featured) ?? state.events[0];
  const ticketsIssued = state.tickets.reduce((sum, ticket) => sum + ticket.quantity, 0);
  const walls = state.fanart.filter((art) => art.status === "approved" && art.image).slice(0, 4);

  return (
    <>
      <header className="relative overflow-hidden border-b border-white/8">
        <div className="container-x relative py-12 md:py-16">
          <span className="kicker">Events · Ticket desk</span>
          <h1 className="display mt-3 max-w-3xl text-4xl md:text-6xl">
            One screen. <span className="text-gradient">Opening night.</span>
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-mist">
            The vault takes over Filmhouse Benin for Avengers: Doomsday. Book below, transfer the
            exact amount to the account on the desk, and your ticket is issued the moment an exec
            confirms the transfer.
          </p>
          <div className="mt-7 grid max-w-2xl grid-cols-3 gap-3">
            <div className="card px-4 py-4">
              <p className="label-mono">Per seat</p>
              <p className="display mt-2 text-2xl text-cream md:text-3xl">
                ₦{(event.ticketPrice ?? ticketDesk.price).toLocaleString("en-NG")}
              </p>
              <p className="mt-1 text-[11px] text-mist">Bank transfer &middot; exec confirmed</p>
            </div>
            <StatTile label="Doors" value="10:30 AM" hint="18 Dec · IMAX" />
            <StatTile label="Tickets booked" value={ticketsIssued} hint="This screening" />
          </div>
        </div>
      </header>

      <section className="container-x section" id="book">
        <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr] lg:items-start">
          <Reveal>
            <div className="on-dark overflow-hidden rounded-3xl border border-white/12">
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={event.poster}
                  alt="Avengers: Doomsday poster"
                  className="h-72 w-full object-cover object-top md:h-[420px]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a10] via-[#0a0a10]/25 to-transparent" />
                <div className="absolute left-5 top-5 flex flex-wrap gap-2">
                  <span className="chip !border-ember/50 !bg-black/60 !text-flare">Marquee event</span>
                  <span className="chip !border-white/20 !bg-black/60">Filmhouse Benin</span>
                </div>
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-flare">
                    {formatWeekday(event.date, "long")} {formatDate(event.date)} · {formatTime(event.date)}
                  </p>
                  <h2 className="mt-1.5 text-2xl font-extrabold leading-tight md:text-3xl">
                    {event.title}
                  </h2>
                  <p className="mt-1 text-[11px] text-mist">
                    {event.venue}, {event.city}
                  </p>
                </div>
              </div>

              <div className="border-t border-white/10 bg-[#0a0a10] p-5">
                <p className="text-sm leading-relaxed text-mist">{event.blurb}</p>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    { label: "Doors", value: "10:30 AM" },
                    { label: "Screen", value: "IMAX" },
                    { label: "Spoilers", value: "11 PM" },
                    { label: "Format", value: "IMAX · private" },
                  ].map((item) => (
                    <div key={item.label} className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                      <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-mist">{item.label}</p>
                      <p className="mt-1 text-sm font-bold">{item.value}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4">
                  <Countdown target={event.date} compact />
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <TicketDesk event={event} />
          </Reveal>
        </div>
      </section>

      <section className="container-x section pt-0">
        <Reveal>
          <SectionHead
            kicker="How booking works"
            title="Four steps, one transfer."
            copy="Reserve the seat, send the exact amount to the vault account, and an exec confirms it. Your ticket is generated the moment the transfer clears."
          />
        </Reveal>
        <div className="grid gap-3 md:grid-cols-4">
          {[
            { step: "01", title: "Pick seats", body: "₦6,500 a seat, up to ten per booking. Your seat is held for 20 minutes while you transfer." },
            { step: "02", title: "Enter details", body: "Name, email and WhatsApp number. The ticket is tied to that email." },
            { step: "03", title: "Transfer", body: "Send the exact amount to the account shown, with your reference as the narration. An exec matches it and clears the seat." },
            { step: "04", title: "Show the pass", body: "The ticket is generated when the transfer clears and sent to your email. Lost it? Enter your reference and Gmail at /tickets to download it again." },
          ].map((item, index) => (
            <Reveal key={item.step} delay={index * 60}>
              <div className="card h-full p-5">
                <p className="font-mono text-[10px] text-flare">{item.step}</p>
                <p className="mt-2 text-sm font-bold">{item.title}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-mist">{item.body}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.02] p-4 text-[11px] leading-relaxed text-mist md:flex-row md:items-center md:justify-between">
            <p>
              Booking for a group or paying from a different account? Send the reference to the
              events desk on WhatsApp and an exec will confirm it manually.
            </p>
            <a href={site.whatsapp} target="_blank" rel="noreferrer" className="btn btn-whatsapp shrink-0 !py-2 !text-[11px]">
              Events desk
            </a>
          </div>
        </Reveal>
      </section>

      <section className="relative border-y border-white/8 bg-black/25" id="artwork">
        <div className="container-x section">
          <Reveal>
            <SectionHead
              kicker="Campaign artwork"
              title="The flyers and the banner."
              copy="Everything the exec team posts to the group chat and the timeline. Tap any piece to open it full size."
            />
          </Reveal>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { src: "/flyers/flyer-01-marquee.png", title: "Marquee", note: "The reference cut" },
              { src: "/flyers/flyer-02-boarding-pass.png", title: "Event pass", note: "Ticket-led" },
              { src: "/flyers/flyer-03-editorial.png", title: "Editorial", note: "Cream print ad" },
              { src: "/flyers/flyer-04-poster.png", title: "Poster", note: "Full-bleed poster" },
            ].map((flyer, index) => (
              <Reveal key={flyer.src} delay={index * 50}>
                <a
                  href={flyer.src}
                  target="_blank"
                  rel="noreferrer"
                  className="group block overflow-hidden rounded-2xl border border-white/10 bg-black"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={flyer.src}
                    alt={`Doomsday flyer — ${flyer.title}`}
                    className="w-full transition duration-700 group-hover:scale-[1.02]"
                  />
                  <span className="flex items-center justify-between gap-2 border-t border-white/10 px-3 py-2 font-mono text-[9px] uppercase tracking-[0.18em] text-mist">
                    <span className="text-cream">{flyer.title}</span>
                    <span>{flyer.note}</span>
                  </span>
                </a>
              </Reveal>
            ))}
          </div>
          <Reveal>
            <a
              href="/flyers/banner.png"
              target="_blank"
              rel="noreferrer"
              className="group mt-3 block overflow-hidden rounded-2xl border border-white/10 bg-black"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/flyers/banner.png"
                alt="Doomsday event banner"
                className="w-full transition duration-700 group-hover:scale-[1.01]"
              />
              <span className="flex items-center justify-between gap-2 border-t border-white/10 px-3 py-2 font-mono text-[9px] uppercase tracking-[0.18em] text-mist">
                <span className="text-cream">Website &amp; timeline banner</span>
                <span>1600 × 700</span>
              </span>
            </a>
          </Reveal>
        </div>
      </section>

      <section className="relative border-t border-white/8">
        <div className="container-x section">
          <Reveal>
            <SectionHead
              kicker="On the walls"
              title="Art from the vault, while you wait."
              copy="The fanart room keeps the queue tolerable. Every piece is credited to the artist who made it."
              action={
                <Link href="/community#fanart" className="btn btn-ghost !text-[11px]">
                  Open vault walls
                </Link>
              }
            />
          </Reveal>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {walls.map((art) => (
              <Link
                key={art.id}
                href="/community#fanart"
                className="group relative aspect-[4/5] overflow-hidden rounded-2xl border border-white/10"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={art.image}
                  alt={`${art.title} by ${art.credit ?? art.artist}`}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-3">
                  <p className="truncate text-[11px] font-bold text-white">{art.title}</p>
                  <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-white/60">
                    {art.credit ?? "JARTS"} · {art.artist}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x section">
        <div className="grid gap-3 md:grid-cols-3">
          {[
            { title: "Cosplay is welcome", body: "Props must pass the door check. No metal blades, no glass, no exceptions." },
            { title: "Spoiler embargo", body: "No spoilers anywhere until 11 PM. The exec team enforces it in every room." },
            { title: "Refunds", body: "Tickets transfer to another person up to 24 hours before. Refunds only if the screening moves." },
          ].map((note, index) => (
            <Reveal key={note.title} delay={index * 60}>
              <div className="card h-full p-5">
                <p className="text-sm font-bold">{note.title}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-mist">{note.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
