"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { formatDate, formatMoney, useVault } from "@/lib/store";
import { site } from "@/lib/site";

const tabs = [
  "Overview",
  "Polls",
  "Bracket",
  "Events",
  "Merch",
  "Newsroom",
  "Fanart",
  "Rewards",
] as const;

type Tab = (typeof tabs)[number];

export default function AdminPage() {
  const {
    state,
    admin,
    adminLogin,
    adminLogout,
    rsvpCount,
    adminSetMatchVotes,
    adminCloseMatch,
    adminAdvance,
    adminSetEventCount,
    adminModerateArt,
    adminSetChallenge,
    adminAdjustXp,
    adminClearRsvps,
    resetAll,
    toast,
  } = useVault();

  const [tab, setTab] = useState<Tab>("Overview");
  const [passcode, setPasscode] = useState("");

  const doomsday = state.events.find((event) => event.featured) ?? state.events[0];
  const pendingArt = state.fanart.filter((art) => art.status === "pending");

  const csv = useMemo(() => {
    const rows = [
      ["event", "name", "email", "guests", "submitted"],
      ...state.rsvps.map((entry) => [
        state.events.find((event) => event.id === entry.eventId)?.title ?? entry.eventId,
        entry.name,
        entry.email,
        String(entry.guests),
        entry.createdAt,
      ]),
    ];
    return rows.map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(",")).join("\n");
  }, [state.events, state.rsvps]);

  const download = (content: string, filename: string) => {
    const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    URL.revokeObjectURL(url);
    toast(`Downloaded ${filename}.`);
  };

  if (!admin) {
    return (
      <section className="container-x flex min-h-[70vh] items-center justify-center py-16">
        <div className="card relative w-full max-w-md overflow-hidden p-6 md:p-8">
          <div className="orb -right-10 -top-10 h-32 w-32 bg-ember/30" />
          <span className="kicker">Exec console</span>
          <h1 className="display mt-3 text-3xl">Staff only.</h1>
          <p className="mt-2 text-xs leading-relaxed text-mist">
            Passcode-protected control room for polls, RSVP counters, events, merch and the
            newsroom. Demo passcode: <span className="font-mono text-flare">{site.adminPasscode}</span>
          </p>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (adminLogin(passcode)) setPasscode("");
            }}
            className="mt-5 space-y-3"
          >
            <div>
              <label className="label" htmlFor="passcode">Passcode</label>
              <input
                id="passcode"
                type="password"
                className="input"
                value={passcode}
                onChange={(event) => setPasscode(event.target.value)}
                placeholder="••••••••"
                autoFocus
              />
            </div>
            <button type="submit" className="btn btn-primary w-full">Unlock console</button>
          </form>
          <Link href="/" className="mt-4 block text-center font-mono text-[9px] uppercase tracking-widest text-mist hover:text-cream">
            ← Back to the vault
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="container-x py-8 md:py-12">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="kicker">Exec console</span>
          <h1 className="display mt-2 text-3xl md:text-4xl">Control room</h1>
          <p className="mt-2 text-xs text-mist">Changes save to this browser instantly. Signed in as exec.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/" className="btn btn-ghost !py-2 !text-[10px]">View site</Link>
          <button onClick={adminLogout} className="btn btn-ghost !py-2 !text-[10px]">Lock console</button>
        </div>
      </div>

      <div className="mt-5 rounded-xl border border-amber-300/25 bg-amber-300/[0.06] px-4 py-3 text-[11px] leading-relaxed text-amber-100/80">
        Local demo mode: data lives in this browser. Wire a database (Supabase, Neon or Vercel Postgres)
        before launch so every member sees the same polls, RSVPs and comments.
      </div>

      <div className="no-scrollbar mt-5 flex gap-1.5 overflow-x-auto border-b border-white/10 pb-2">
        {tabs.map((item) => (
          <button
            key={item}
            onClick={() => setTab(item)}
            className={`shrink-0 rounded-full px-3.5 py-2 font-mono text-[9px] uppercase tracking-[0.14em] transition ${
              tab === item ? "bg-ember text-[#170705]" : "text-mist hover:bg-white/5 hover:text-cream"
            }`}
          >
            {item}
            {item === "Fanart" && pendingArt.length > 0 && (
              <span className="ml-1.5 rounded-full bg-black/30 px-1.5">{pendingArt.length}</span>
            )}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === "Overview" && doomsday && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <Metric label="Doomsday RSVPs" value={`${rsvpCount(doomsday.id)} / ${doomsday.capacity}`} hint="Live counter" />
              <Metric label="Local signups" value={String(state.rsvps.length)} hint="Via this site" />
              <Metric label="Newsletter" value={String(state.newsletter.length + 2400)} hint="List size" />
              <Metric label="Pending art" value={String(pendingArt.length)} hint="Needs review" />
            </div>

            <div className="card p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="label-mono">Marquee event</p>
                  <p className="mt-1 text-lg font-extrabold">{doomsday.title}</p>
                  <p className="text-[11px] text-mist">{formatDate(doomsday.date)} · {doomsday.venue}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => download(csv, "otaku-vault-rsvps.csv")} className="btn btn-primary !py-2 !text-[10px]">
                    Export RSVP CSV
                  </button>
                  <button
                    onClick={() =>
                      download(
                        [["email"], ...state.newsletter.map((entry) => [entry.email])]
                          .map((row) => row.join(","))
                          .join("\n"),
                        "newsletter.csv",
                      )
                    }
                    className="btn btn-ghost !py-2 !text-[10px]"
                  >
                    Newsletter CSV
                  </button>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="label">Seat counter (base)</label>
                  <input
                    type="number"
                    className="input !py-2"
                    value={doomsday.rsvps}
                    onChange={(event) => adminSetEventCount(doomsday.id, Number(event.target.value))}
                  />
                  <p className="mt-1 text-[10px] text-mist">Displayed: {rsvpCount(doomsday.id)} with local signups</p>
                </div>
                <div>
                  <label className="label">Capacity</label>
                  <p className="input !py-2 text-xs text-mist">{doomsday.capacity} seats</p>
                  <p className="mt-1 text-[10px] text-mist">Adjust capacity in the Events tab.</p>
                </div>
                <div className="flex items-end">
                  <button onClick={adminClearRsvps} className="btn btn-ghost w-full !py-2 !text-[10px]">Clear local signups</button>
                </div>
              </div>

              <div className="mt-5 max-h-64 overflow-y-auto rounded-xl border border-white/10">
                <table className="w-full text-left">
                  <thead className="sticky top-0 bg-[#111119] font-mono text-[8px] uppercase tracking-[0.16em] text-mist">
                    <tr>
                      <th className="px-3 py-2">Name</th>
                      <th className="px-3 py-2">Email</th>
                      <th className="hidden px-3 py-2 sm:table-cell">Guests</th>
                      <th className="px-3 py-2">Submitted</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/8 text-[11px]">
                    {state.rsvps.length === 0 && (
                      <tr>
                        <td colSpan={4} className="px-3 py-4 text-center text-mist">No signups in this browser yet.</td>
                      </tr>
                    )}
                    {state.rsvps.map((entry) => (
                      <tr key={entry.id}>
                        <td className="px-3 py-2">{entry.name}</td>
                        <td className="px-3 py-2 text-mist">{entry.email}</td>
                        <td className="hidden px-3 py-2 sm:table-cell">{entry.guests}</td>
                        <td className="px-3 py-2 text-mist">{formatDate(entry.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <div className="card p-5">
                <p className="label-mono">Quick actions</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  <button onClick={() => setTab("Polls")} className="btn btn-ghost !justify-start !py-2 !text-[10px]">Manage polls</button>
                  <button onClick={() => setTab("Bracket")} className="btn btn-ghost !justify-start !py-2 !text-[10px]">Bracket votes</button>
                  <button onClick={() => setTab("Events")} className="btn btn-ghost !justify-start !py-2 !text-[10px]">Event counters</button>
                  <button onClick={() => setTab("Merch")} className="btn btn-ghost !justify-start !py-2 !text-[10px]">Upload merch</button>
                </div>
              </div>
              <div className="card p-5">
                <p className="label-mono">Danger zone</p>
                <p className="mt-2 text-[11px] leading-relaxed text-mist">
                  Reset every poll, RSVP, comment and product back to the seeded demo state.
                </p>
                <button
                  onClick={() => {
                    if (window.confirm("Reset all vault data to the seed state?")) resetAll();
                  }}
                  className="btn btn-ghost mt-3 !py-2 !text-[10px] !text-ember"
                >
                  Reset demo data
                </button>
              </div>
            </div>
          </div>
        )}

        {tab === "Polls" && <PollsTab />}
        {tab === "Bracket" && (
          <div className="space-y-3">
            {state.bracket.map((match) => (
              <div key={match.id} className="card p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-mist">{match.round} · {match.label}</p>
                    <p className="mt-1 text-sm font-bold">
                      {match.a.name} vs {match.b.name}
                      {match.status === "closed" && (
                        <span className="ml-2 chip !text-[8px]">Closed · {match.winner === "a" ? match.a.name : match.b.name}</span>
                      )}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button onClick={() => adminCloseMatch(match.id, "a")} className="btn btn-ghost !px-3 !py-1.5 !text-[9px]">Close · A wins</button>
                    <button onClick={() => adminCloseMatch(match.id, "b")} className="btn btn-ghost !px-3 !py-1.5 !text-[9px]">Close · B wins</button>
                    <button onClick={() => adminAdvance(match.id)} className="btn btn-primary !px-3 !py-1.5 !text-[9px]">Advance winner</button>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">{match.a.name} votes</label>
                    <input
                      type="number"
                      className="input !py-2"
                      value={match.a.votes}
                      onChange={(event) => adminSetMatchVotes(match.id, "a", Number(event.target.value))}
                    />
                  </div>
                  <div>
                    <label className="label">{match.b.name} votes</label>
                    <input
                      type="number"
                      className="input !py-2"
                      value={match.b.votes}
                      onChange={(event) => adminSetMatchVotes(match.id, "b", Number(event.target.value))}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        {tab === "Events" && <EventsTab />}
        {tab === "Merch" && <MerchTab />}
        {tab === "Newsroom" && <NewsroomTab />}
        {tab === "Fanart" && (
          <div className="space-y-3">
            {state.fanart.map((art) => (
              <div key={art.id} className="card flex flex-wrap items-center gap-3 p-4">
                <div className="h-12 w-12 shrink-0 rounded-lg" style={{ background: art.gradient }} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{art.title}</p>
                  <p className="font-mono text-[9px] uppercase tracking-widest text-mist">
                    {art.artist} · {art.fandom} · {art.kind} · ♥ {art.likes}
                  </p>
                </div>
                <span className={`chip !text-[8px] ${art.status === "approved" ? "!border-emerald-300/30 !text-emerald-200" : "!border-flare/30 !text-flare"}`}>
                  {art.status}
                </span>
                <div className="flex gap-1.5">
                  <button onClick={() => adminModerateArt(art.id, "approved")} className="btn btn-ghost !px-3 !py-1.5 !text-[9px]">Approve</button>
                  <button onClick={() => adminModerateArt(art.id, "pending")} className="btn btn-ghost !px-3 !py-1.5 !text-[9px]">Hide</button>
                  <button onClick={() => adminModerateArt(art.id, "remove")} className="btn btn-ghost !px-3 !py-1.5 !text-[9px] !text-ember">Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
        {tab === "Rewards" && (
          <div className="grid gap-4 md:grid-cols-2">
            <div className="card p-5">
              <p className="label-mono">Friday challenge</p>
              <label className="label mt-3">Answer</label>
              <input
                className="input"
                value={state.challenge.answer}
                onChange={(event) => adminSetChallenge({ answer: event.target.value })}
              />
              <label className="label mt-3">Entries</label>
              <input
                type="number"
                className="input"
                value={state.challenge.entries}
                onChange={(event) => adminSetChallenge({ entries: Number(event.target.value) })}
              />
              <p className="mt-2 text-[10px] text-mist">Answer changes take effect instantly on the community page.</p>
            </div>
            <div className="card p-5">
              <p className="label-mono">Leaderboard XP</p>
              <div className="mt-3 max-h-[420px] space-y-2 overflow-y-auto pr-1">
                {[...state.leaderboard].sort((a, b) => b.xp - a.xp).map((entry) => (
                  <div key={entry.id} className="flex items-center gap-2 rounded-lg border border-white/8 px-3 py-2">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-bold">{entry.name}</p>
                      <p className="font-mono text-[8px] uppercase tracking-widest text-mist">{entry.handle}</p>
                    </div>
                    <span className="font-mono text-[10px] tabular-nums">{entry.xp.toLocaleString()}</span>
                    <button onClick={() => adminAdjustXp(entry.id, 150)} className="grid h-6 w-6 place-items-center rounded border border-white/15 text-[10px] hover:border-emerald-300/50">+</button>
                    <button onClick={() => adminAdjustXp(entry.id, -150)} className="grid h-6 w-6 place-items-center rounded border border-white/15 text-[10px] hover:border-ember/50">−</button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <p className="mt-8 text-center font-mono text-[9px] uppercase tracking-[0.18em] text-mist/60">
        Otaku Vault exec console · {state.posts.length} posts · {state.merch.length} products · {state.events.length} events
      </p>

    </section>
  );
}

function PollsTab() {
  const { state, adminAddPoll, adminResetPoll, adminAddPollOption, adminSetVotes } = useVault();
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [options, setOptions] = useState("");

  return (
    <div className="space-y-4">
      {state.polls.map((poll) => (
        <div key={poll.id} className="card p-4 md:p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-sm font-bold">{poll.title}</p>
              <p className="mt-0.5 text-[10px] text-mist">{poll.note} · closes {formatDate(poll.closes)}</p>
            </div>
            <button onClick={() => adminResetPoll(poll.id)} className="btn btn-ghost !px-3 !py-1.5 !text-[9px]">Reset votes</button>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {poll.options.map((option) => (
              <div key={option.id} className="flex items-center gap-2">
                <span className="min-w-0 flex-1 truncate text-[11px] text-mist">{option.label}</span>
                <input
                  type="number"
                  className="input !w-24 !py-1.5 !text-xs"
                  value={option.votes}
                  onChange={(event) => adminSetVotes(poll.id, option.id, Number(event.target.value))}
                  aria-label={`${option.label} votes`}
                />
              </div>
            ))}
          </div>
          <AddOption pollId={poll.id} onAdd={adminAddPollOption} />
        </div>
      ))}

      <form
        onSubmit={(event) => {
          event.preventDefault();
          adminAddPoll({ title, note, options: options.split("\n") });
          setTitle("");
          setNote("");
          setOptions("");
        }}
        className="card p-4 md:p-5"
      >
        <p className="label-mono">Create a poll</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <input className="input !py-2 !text-xs" placeholder="Poll title" value={title} onChange={(event) => setTitle(event.target.value)} required />
          <input className="input !py-2 !text-xs" placeholder="Note / rule" value={note} onChange={(event) => setNote(event.target.value)} />
        </div>
        <textarea
          className="input mt-2 min-h-[80px] !text-xs"
          placeholder={"One option per line\nGojo Satoru\nSukuna"}
          value={options}
          onChange={(event) => setOptions(event.target.value)}
          required
        />
        <button type="submit" className="btn btn-primary mt-2 !py-2 !text-[10px]">Publish poll</button>
      </form>
    </div>
  );
}

function EventsTab() {
  const { state, adminAddEvent, adminDeleteEvent, adminSetEventCount, adminSetAttendance, rsvpCount } = useVault();
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [venue, setVenue] = useState("");
  const [city, setCity] = useState("Benin City");
  const [capacity, setCapacity] = useState(100);
  const [blurb, setBlurb] = useState("");

  return (
    <div className="space-y-3">
      <div className="card p-4 md:p-5">
        <p className="label-mono">Add an event</p>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            adminAddEvent({
              title,
              date: new Date(date).toISOString(),
              venue,
              city,
              blurb,
              capacity,
              poster: "linear-gradient(140deg,#1a0d0d,#5c1313 60%,#ffb347)",
              tags: ["New"],
            });
            setTitle("");
            setBlurb("");
          }}
          className="mt-3 grid gap-2 sm:grid-cols-2"
        >
          <input className="input !py-2 !text-xs" placeholder="Event title" value={title} onChange={(event) => setTitle(event.target.value)} required />
          <input className="input !py-2 !text-xs" type="datetime-local" value={date} onChange={(event) => setDate(event.target.value)} required />
          <input className="input !py-2 !text-xs" placeholder="Venue" value={venue} onChange={(event) => setVenue(event.target.value)} />
          <input className="input !py-2 !text-xs" placeholder="City" value={city} onChange={(event) => setCity(event.target.value)} />
          <input className="input !py-2 !text-xs" type="number" placeholder="Capacity" value={capacity} onChange={(event) => setCapacity(Number(event.target.value))} />
          <input className="input !py-2 !text-xs" placeholder="Short blurb" value={blurb} onChange={(event) => setBlurb(event.target.value)} />
          <button type="submit" className="btn btn-primary !py-2 !text-[10px] sm:col-span-2">Publish event</button>
        </form>
      </div>

      {state.events.map((event) => (
        <div key={event.id} className="card p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-sm font-bold">{event.title}</p>
              <p className="font-mono text-[9px] uppercase tracking-widest text-mist">
                {event.kind} · {formatDate(event.date)} · {event.city}
              </p>
            </div>
            <button onClick={() => adminDeleteEvent(event.id)} className="font-mono text-[9px] uppercase tracking-widest text-ember">Delete</button>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-3">
            <div>
              <label className="label">RSVP count</label>
              <input type="number" className="input !py-1.5 !text-xs" value={event.rsvps} onChange={(input) => adminSetEventCount(event.id, Number(input.target.value))} />
            </div>
            <div>
              <label className="label">Capacity</label>
              <input type="number" className="input !py-1.5 !text-xs" value={event.capacity} onChange={(input) => adminSetEventCount(event.id, event.rsvps)} readOnly />
            </div>
            <div>
              <label className="label">Attendance</label>
              <input type="number" className="input !py-1.5 !text-xs" value={event.attendance ?? 0} onChange={(input) => adminSetAttendance(event.id, Number(input.target.value))} />
            </div>
          </div>
          <p className="mt-1.5 font-mono text-[9px] uppercase tracking-widest text-mist">
            Displayed RSVPs: <span className="text-flare">{rsvpCount(event.id)}</span>
          </p>
        </div>
      ))}
    </div>
  );
}

function MerchTab() {
  const { state, adminAddMerch, adminUpdateMerch, adminDeleteMerch } = useVault();
  const [name, setName] = useState("");
  const [price, setPrice] = useState(15000);
  const [category, setCategory] = useState("Tees");
  const [stock, setStock] = useState(50);

  return (
    <div className="space-y-3">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          adminAddMerch({
            name,
            price,
            category,
            stock,
            status: stock > 0 ? "In stock" : "Sold out",
            gradient: "linear-gradient(150deg,#141420,#3a2a55 55%,#a06bff)",
          });
          setName("");
        }}
        className="card p-4 md:p-5"
      >
        <p className="label-mono">Upload merch</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-4">
          <input className="input !py-2 !text-xs sm:col-span-2" placeholder="Product name" value={name} onChange={(event) => setName(event.target.value)} required />
          <input className="input !py-2 !text-xs" type="number" placeholder="Price ₦" value={price} onChange={(event) => setPrice(Number(event.target.value))} />
          <input className="input !py-2 !text-xs" placeholder="Category" value={category} onChange={(event) => setCategory(event.target.value)} />
          <input className="input !py-2 !text-xs" type="number" placeholder="Stock" value={stock} onChange={(event) => setStock(Number(event.target.value))} />
        </div>
        <button type="submit" className="btn btn-primary mt-2 !py-2 !text-[10px]">Add to shop</button>
        <p className="mt-2 text-[10px] text-mist">Need real product photos? Add an image URL field once storage is connected.</p>
      </form>

      {state.merch.map((item) => (
        <div key={item.id} className="card p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="h-10 w-10 shrink-0 rounded-lg" style={{ background: item.gradient }} />
            <div className="min-w-0 flex-1">
              <input className="input !py-1.5 !text-xs" value={item.name} onChange={(event) => adminUpdateMerch(item.id, { name: event.target.value })} aria-label="Product name" />
            </div>
            <input
              className="input !w-24 !py-1.5 !text-xs"
              type="number"
              value={item.price}
              onChange={(event) => adminUpdateMerch(item.id, { price: Number(event.target.value) })}
              aria-label={`${item.name} price`}
            />
            <input
              className="input !w-20 !py-1.5 !text-xs"
              type="number"
              value={item.stock}
              onChange={(event) => adminUpdateMerch(item.id, { stock: Number(event.target.value) })}
              aria-label={`${item.name} stock`}
            />
            <select
              className="input !w-28 !py-1.5 !text-xs"
              value={item.status}
              onChange={(event) => adminUpdateMerch(item.id, { status: event.target.value as typeof item.status })}
              aria-label={`${item.name} status`}
            >
              {["In stock", "Pre-order", "Sold out"].map((status) => (
                <option key={status} value={status} className="bg-coal">{status}</option>
              ))}
            </select>
            <button onClick={() => adminDeleteMerch(item.id)} className="font-mono text-[9px] uppercase tracking-widest text-ember">Del</button>
          </div>
          <p className="mt-1 font-mono text-[8px] uppercase tracking-widest text-mist">
            {item.category} · {formatMoney(item.price)}
          </p>
        </div>
      ))}
    </div>
  );
}

function NewsroomTab() {
  const { state, adminAddPost, adminDeletePost } = useVault();
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [body, setBody] = useState("");
  const [fandom, setFandom] = useState("Jujutsu Kaisen");
  const [tag, setTag] = useState("Feature");

  return (
    <div className="space-y-4">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          adminAddPost({ title, excerpt, body, fandom, tag, author: "Exec team" });
          setTitle("");
          setExcerpt("");
          setBody("");
        }}
        className="card p-4 md:p-5"
      >
        <p className="label-mono">Publish a story</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <input className="input !py-2 !text-xs sm:col-span-3" placeholder="Headline" value={title} onChange={(event) => setTitle(event.target.value)} required />
          <input className="input !py-2 !text-xs" placeholder="Fandom" value={fandom} onChange={(event) => setFandom(event.target.value)} />
          <input className="input !py-2 !text-xs" placeholder="Tag (Review, Theory…)" value={tag} onChange={(event) => setTag(event.target.value)} />
          <input className="input !py-2 !text-xs" value="Exec team" readOnly aria-label="Author" />
          <textarea className="input min-h-[60px] !text-xs sm:col-span-3" placeholder="Excerpt" value={excerpt} onChange={(event) => setExcerpt(event.target.value)} required />
          <textarea className="input min-h-[110px] !text-xs sm:col-span-3" placeholder="Body — separate paragraphs with a blank line" value={body} onChange={(event) => setBody(event.target.value)} required />
        </div>
        <button type="submit" className="btn btn-primary mt-2 !py-2 !text-[10px]">Publish post</button>
      </form>

      {state.posts.map((post) => (
        <div key={post.id} className="card flex flex-wrap items-center justify-between gap-2 p-4">
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">{post.title}</p>
            <p className="font-mono text-[9px] uppercase tracking-widest text-mist">
              {post.fandom} · {post.tag} · {formatDate(post.date)} · ♥ {post.likes}
            </p>
          </div>
          <button onClick={() => adminDeletePost(post.id)} className="font-mono text-[9px] uppercase tracking-widest text-ember">Delete</button>
        </div>
      ))}
    </div>
  );
}

function AddOption({ pollId, onAdd }: { pollId: string; onAdd: (pollId: string, label: string) => void }) {
  const [label, setLabel] = useState("");
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onAdd(pollId, label);
        setLabel("");
      }}
      className="mt-3 flex gap-2"
    >
      <input className="input !py-1.5 !text-xs" placeholder="Add an option…" value={label} onChange={(event) => setLabel(event.target.value)} />
      <button type="submit" className="btn btn-ghost !px-3 !py-1.5 !text-[9px]">Add</button>
    </form>
  );
}

function Metric({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="card p-4">
      <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-mist">{label}</p>
      <p className="mt-1.5 text-xl font-extrabold leading-tight">{value}</p>
      <p className="mt-0.5 text-[10px] text-mist/70">{hint}</p>
    </div>
  );
}
