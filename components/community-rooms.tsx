"use client";

import { useMemo, useState } from "react";
import { useVault } from "@/lib/store";

export function CommunityRooms() {
  const { state, addChat } = useVault();
  const rooms = useMemo(
    () => state.fandoms.filter((room) => ["Anime", "Manga", "Manhwa", "Movies"].includes(room.category)),
    [state.fandoms],
  );
  const [roomId, setRoomId] = useState(rooms[0]?.id ?? "fd1");
  const [draft, setDraft] = useState("");

  const room = rooms.find((item) => item.id === roomId) ?? rooms[0];
  const messages = state.chat
    .filter((message) => message.roomId === roomId)
    .slice(-40);

  return (
    <div className="grid gap-3 lg:grid-cols-[240px_1fr]">
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
        {rooms.map((item) => {
          const active = item.id === roomId;
          const count = state.chat.filter((message) => message.roomId === item.id).length;
          return (
            <button
              key={item.id}
              onClick={() => setRoomId(item.id)}
              className={`flex shrink-0 items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition lg:w-full ${
                active
                  ? "border-ember/40 bg-ember/10"
                  : "border-white/8 bg-white/[0.02] hover:border-white/20"
              }`}
            >
              <span className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: item.accent }} />
                <span className={`text-[12px] font-semibold ${active ? "text-cream" : "text-mist"}`}>
                  {item.name}
                </span>
              </span>
              <span className="font-mono text-[9px] text-mist/60">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="card flex min-h-[380px] flex-col overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/8 px-4 py-3">
          <div>
            <p className="text-[13px] font-bold">{room?.name}</p>
            <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-mist">
              {room?.members.toLocaleString()} members · live room
            </p>
          </div>
          <span className="chip !text-[8px]">+30 XP per message</span>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
          {messages.length === 0 && (
            <p className="text-[11px] leading-relaxed text-mist">
              This room is quiet. Start the thread — spoiler tags in the first line, always.
            </p>
          )}
          {messages.map((message) => (
            <div key={message.id} className="flex gap-2.5">
              <span
                className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[10px] font-extrabold"
                style={{ background: `${room?.accent ?? "#ff4d2e"}33` }}
              >
                {message.author.slice(0, 1).toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold text-cream">
                  {message.author}{" "}
                  <span className="font-mono text-[8px] uppercase tracking-widest text-mist">
                    {message.handle}
                  </span>
                </p>
                <p className="mt-0.5 text-[12px] leading-relaxed text-mist">{message.body}</p>
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (addChat(roomId, draft)) setDraft("");
          }}
          className="flex gap-2 border-t border-white/8 p-3"
        >
          <input
            className="input !py-2.5 !text-xs"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={state.member ? `Message ${room?.name ?? "the room"}` : "Join the vault to post"}
            aria-label="Room message"
          />
          <button type="submit" className="btn btn-primary !px-4 !py-2.5 !text-[11px]">
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
