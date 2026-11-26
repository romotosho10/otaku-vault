"use client";

import { useState } from "react";
import Link from "next/link";
import { EventCard } from "@/components/cards";
import { Countdown } from "@/components/countdown";
import { RsvpForm } from "@/components/rsvp-form";
import { Modal, Reveal, SectionHead, StatTile } from "@/components/ui";
import { formatDate, formatTime, useVault } from "@/lib/store";
import type { EventItem } from "@/lib/types";

export default function EventsPage() {
  const { state, rsvpCount } = useVault();
  const [openId, setOpenId] = useState<string | null>(null);
  const featured = state.events.find((event) => event.featured) ?? state.events[0];
  const upcoming = state.events.filter((event) => event.kind === "upcoming" && event.id !== featured.id);
  const past = state.events.filter((event) => event.kind === "past");
  const totalAttendance = past.reduce((sum, event) => sum + (event.attendance ?? 0), 0);
  const activeEvent = state.events.find((event) => event.id === openId);

  return (
    <>
      <header className="relative overflow-hidden border-b border-white/8">
        <div className="orb right-0 top-0 h-64 w-64 bg-ember/20" />
        <div className="container-x relative py-12 md:py-16">
          <span className="kicker">Events</span>
          <h1 className="display mt-3 max-w-3xl text-4xl md:text-6xl">
            Show up. That is <span className="text-gradient">the whole thing.</span>
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-mist">
            Screenings, meetups, tournaments and raves. RSVP here, get your pass by email, and
            check the archive to see what you missed.
          </p>
          <div className="mt-7 grid max-w-2xl grid-cols-3 gap-3">
            <StatTile label="Upcoming" value={state.events.filter((event) => event.kind === "upcoming").length} hint="Next 30 days" />
            <StatTile label="Total turnout" value={totalAttendance} hint={`${past.length} past events`} />
            <StatTile label="Doomsday RSVPs" value={rsvpCount(featured.id)} hint={`${featured.capacity} seats`} />
          </div>
        </div>
      </header>

      {/* FEATURED RSVP */}
      <section className="container-x section" id="doomsday">
        <div className="grid gap-6 lg:grid-cols-[1fr_0.85fr] lg:items-start">
          <Reveal>
            <div className="on-dark relative overflow-hidden rounded-3xl border border-white/12">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/img/doomsday.jpg" alt="Doomsday screening artwork" className="h-64 w-full object-cover md:h-[420px]" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a10] via-[#0a0a10]/20 to-transparent" />
              <div className="absolute left-5 top-5 flex gap-2">
                <span className="chip !border-ember/50 !bg-black/60 !text-flare">Marquee event</span>
                <span className="chip !border-white/20 !bg-black/60">18 Dec 2026</span>
              </div>
              <div className="absolute inset-x-0 bottom-0 p-5 md:p-7">
                <h2 className="display text-3xl md:text-4xl">Avengers: Doomsday</h2>
                <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.2em] text-flare">
                  Otaku Vault × Filmhouse IMAX, Benin City
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-4">
                  <Countdown target={featured.date} compact />
                  <div className="flex-1">
                    <div className="flex items-center justify-between font-mono text-[8px] uppercase tracking-widest text-mist">
                      <span>{rsvpCount(featured.id)} claimed</span>
                      <span>{Math.max(0, featured.capacity - rsvpCount(featured.id))} left</span>
                    </div>
                    <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/15">
                      <div
                        className="h-full bg-gradient-to-r from-ember to-flare transition-all duration-700"
                        style={{ width: `${Math.min(100, (rsvpCount(featured.id) / featured.capacity) * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <RsvpForm event={featured} />
          </Reveal>
        </div>
      </section>

      {/* UPCOMING */}
      <section className="container-x section pt-0">
        <Reveal>
          <SectionHead
            kicker="Calendar"
            title="What is next"
            copy="Every event is free for members unless stated. Bring a friend, bring a cosplay."
          />
        </Reveal>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {upcoming.map((event, index) => (
            <Reveal key={event.id} delay={index * 60}>
              <div className="flex h-full flex-col">
                <EventCard event={event} />
                <button
                  onClick={() => setOpenId(event.id)}
                  className="btn btn-ghost mt-2 w-full !py-2 !text-[10px]"
                >
                  RSVP · {Math.max(0, event.capacity - rsvpCount(event.id))} seats left
                </button>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ARCHIVE */}
      <section className="relative border-y border-white/8 bg-black/25" id="archive">
        <div className="container-x section">
          <Reveal>
            <SectionHead
              kicker="Past events archive"
              title="Proof we were outside"
              copy="Attendance numbers are updated by the exec team after every event."
              action={<Link href="/admin" className="btn btn-ghost !text-[11px]">Update counters →</Link>}
            />
          </Reveal>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {past.map((event, index) => (
              <Reveal key={event.id} delay={index * 50}>
                <ArchiveCard event={event} />
              </Reveal>
            ))}
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            <StatTile label="Total attendance" value={totalAttendance} hint="Across archived events" />
            <StatTile label="Events archived" value={past.length} hint="Since launch night" />
            <StatTile label="Avg. turnout" value={past.length ? Math.round(totalAttendance / past.length) : 0} hint="Per event" />
          </div>
        </div>
      </section>

      <section className="container-x section">
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-white/12 bg-white/[0.03] p-5 md:flex-row md:items-center md:p-7">
          <div>
            <p className="label-mono">Host with the vault</p>
            <p className="mt-1 text-lg font-extrabold">Got a venue, a screen, or an idea?</p>
            <p className="mt-1 text-xs text-mist">The exec team books partnerships 6 weeks ahead.</p>
          </div>
          <Link href="/exec" className="btn btn-primary">Talk to the execs</Link>
        </div>
      </section>

      <Modal
        open={Boolean(activeEvent)}
        onClose={() => setOpenId(null)}
        title={activeEvent?.title ?? "RSVP"}
        description="Reserve your seat. You will get a confirmation pass by email."
        wide
      >
        {activeEvent && <RsvpForm event={activeEvent} />}
      </Modal>
    </>
  );
}

function ArchiveCard({ event }: { event: EventItem }) {
  return (
    <article className="card card-hover h-full overflow-hidden">
      <div className="relative h-36 overflow-hidden">
        {event.poster.startsWith("/") ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={event.poster} alt="" className="h-full w-full object-cover opacity-80" />
        ) : (
          <div className="h-full w-full" style={{ background: event.poster }} />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a10] to-transparent" />
        <span className="absolute right-3 top-3 chip !border-white/20 !bg-black/60">{formatDate(event.date, { year: "numeric", month: undefined, day: undefined })}</span>
      </div>
      <div className="p-4">
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-mist">
          {formatDate(event.date)} · {formatTime(event.date)}
        </p>
        <h3 className="mt-1 text-sm font-bold">{event.title}</h3>
        <p className="mt-1 text-[11px] text-mist">{event.venue}, {event.city}</p>
        <p className="mt-2 text-[11px] leading-relaxed text-mist/80">{event.blurb}</p>
        <div className="mt-3 flex items-center justify-between border-t border-white/8 pt-2.5">
          <span className="font-mono text-[9px] uppercase tracking-widest text-mist">Attendance</span>
          <span className="font-mono text-[11px] font-bold text-flare">
            {(event.attendance ?? 0).toLocaleString()} / {event.capacity}
          </span>
        </div>
      </div>
    </article>
  );
}
