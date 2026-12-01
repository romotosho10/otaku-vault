"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { ADMIN_PASSCODE, STORAGE_KEY, seed } from "./seed";
import { isChallengeDay } from "./schedule";
import { site } from "./site";
import { BADGES, TIME_AWARD_CAP, TIME_AWARD_SECONDS, XP } from "./xp";
import type {
  Comment,
  EventItem,
  FanArt,
  FeedItem,
  LeaderEntry,
  MerchItem,
  Post,
  Ticket,
  VaultState,
  XpAction,
} from "./types";

type Toast = { id: number; message: string; tone: "ok" | "warn" | "info" };

type ArtInput = {
  title: string;
  artist: string;
  fandom: string;
  kind: "Fanart" | "Meme";
};

type VaultApi = {
  state: VaultState;
  ready: boolean;
  admin: boolean;
  toasts: Toast[];
  toast: (message: string, tone?: Toast["tone"]) => void;
  dismissToast: (id: number) => void;
  rsvpCount: (eventId: string) => number;
  join: (name: string, handle: string) => void;
  leave: () => void;
  votePoll: (pollId: string, optionId: string) => void;
  voteMatch: (matchId: string, side: "a" | "b") => void;
  likePost: (id: string) => void;
  addComment: (postId: string, body: string) => boolean;
  rsvp: (eventId: string, name: string, email: string, guests: number) => boolean;
  subscribe: (email: string) => boolean;
  likeArt: (id: string) => void;
  submitArt: (input: ArtInput) => void;
  guessChallenge: (answer: string) => boolean;
  adminLogin: (input: { email: string; passcode: string }) => boolean;
  adminLogout: () => void;
  adminAddPoll: (input: { title: string; note: string; options: string[] }) => void;
  adminResetPoll: (pollId: string) => void;
  adminAddPollOption: (pollId: string, label: string) => void;
  adminSetVotes: (pollId: string, optionId: string, votes: number) => void;
  adminSetMatchVotes: (matchId: string, side: "a" | "b", votes: number) => void;
  adminCloseMatch: (matchId: string, side: "a" | "b") => void;
  adminAdvance: (matchId: string) => void;
  adminAddPost: (post: Omit<Post, "id" | "date" | "likes" | "readMins">) => void;
  adminDeletePost: (id: string) => void;
  adminAddEvent: (event: Omit<EventItem, "id" | "kind" | "rsvps">) => void;
  adminDeleteEvent: (id: string) => void;
  adminSetEventCount: (id: string, rsvps: number) => void;
  adminSetAttendance: (id: string, attendance: number) => void;
  adminAddMerch: (item: Omit<MerchItem, "id">) => void;
  adminUpdateMerch: (id: string, patch: Partial<MerchItem>) => void;
  adminDeleteMerch: (id: string) => void;
  adminModerateArt: (id: string, status: FanArt["status"] | "remove") => void;
  adminSetChallenge: (patch: { answer?: string; entries?: number }) => void;
  adminAdjustXp: (id: string, delta: number) => void;
  adminClearRsvps: () => void;
  resetAll: () => void;
  bookTicket: (input: { eventId: string; name: string; email: string; phone: string; quantity: number }) => Ticket | null;
  syncTicket: (id: string, patch: { reference: string; code: string }) => void;
  confirmTicket: (id: string) => void;
  likeFeed: (id: string) => void;
  addChat: (roomId: string, body: string) => boolean;
  claimWhatsapp: (code: string) => boolean;
  checkIn: () => void;
  awardXp: (action: XpAction) => void;
  myEntry: LeaderEntry | null;
};

const VaultContext = createContext<VaultApi | null>(null);

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

const normalize = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9]/g, "");

const addXp = (board: LeaderEntry[], handle: string, amount: number) =>
  board.map((entry) =>
    entry.handle === handle ? { ...entry, xp: Math.max(0, entry.xp + amount) } : entry,
  );

const today = () => new Date().toISOString().slice(0, 10);

export function VaultProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<VaultState>(seed);
  const [ready, setReady] = useState(false);
  const [admin, setAdmin] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as Partial<VaultState>;
        setState((current) => ({ ...current, ...saved }));
      }
    } catch {
      /* corrupted local data falls back to seed */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage full or blocked: keep in-memory session */
    }
  }, [state, ready]);

  const toast = useCallback((message: string, tone: Toast["tone"] = "ok") => {
    const id = ++toastId.current;
    setToasts((list) => [...list, { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((list) => list.filter((item) => item.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((list) => list.filter((item) => item.id !== id));
  }, []);

  const patchState = useCallback((patch: (current: VaultState) => VaultState) => {
    setState((current) => patch(current));
  }, []);

  /** Adds XP to the signed-in member and re-derives their badges. */
  const awardXp = useCallback(
    (action: XpAction) => {
      const amount = XP[action];
      if (!amount) return;
      patchState((current) => {
        if (!current.member) return current;
        const leaderboard = addXp(current.leaderboard, current.member.handle, amount);
        const earned = leaderboard.find((entry) => entry.handle === current.member?.handle)?.xp ?? 0;
        const badges = BADGES.filter((badge) => earned >= badge.min).map((badge) => badge.id);
        return {
          ...current,
          leaderboard,
          badges,
          awards: [
            { id: uid(), memberId: current.member.id, action, amount, at: new Date().toISOString() },
            ...current.awards,
          ].slice(0, 60),
        };
      });
    },
    [patchState],
  );

  const myEntry = useMemo<LeaderEntry | null>(
    () =>
      state.member
        ? state.leaderboard.find((entry) => entry.handle === state.member?.handle) ?? null
        : null,
    [state.leaderboard, state.member],
  );

  /* Interaction time: one award per five visible minutes, capped per session. */
  useEffect(() => {
    if (!ready) return;
    const timer = window.setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState !== "visible") return;
      setState((current) => {
        if (!current.member) return current;
        if (current.timeAwards >= TIME_AWARD_CAP) return current;
        const seconds = current.sessionSeconds + 15;
        if (seconds < TIME_AWARD_SECONDS) return { ...current, sessionSeconds: seconds };
        const leaderboard = addXp(current.leaderboard, current.member.handle, XP.time);
        const earned = leaderboard.find((entry) => entry.handle === current.member?.handle)?.xp ?? 0;
        return {
          ...current,
          sessionSeconds: seconds - TIME_AWARD_SECONDS,
          timeAwards: current.timeAwards + 1,
          leaderboard,
          badges: BADGES.filter((badge) => earned >= badge.min).map((badge) => badge.id),
        };
      });
    }, 15_000);
    return () => window.clearInterval(timer);
  }, [ready]);

  const rsvpCount = useCallback(
    (eventId: string) => {
      const event = state.events.find((item) => item.id === eventId);
      const base = event?.rsvps ?? 0;
      const local = state.rsvps.filter((item) => item.eventId === eventId).length;
      const booked = state.tickets
        .filter((item) => item.eventId === eventId)
        .reduce((sum, item) => sum + item.quantity, 0);
      return base + local + booked;
    },
    [state.events, state.rsvps, state.tickets],
  );

  const join = useCallback(
    (name: string, handle: string) => {
      const cleanedHandle = handle.trim().startsWith("@") ? handle.trim() : `@${handle.trim()}`;
      const member = {
        id: uid(),
        name: name.trim() || "Vault Member",
        handle: cleanedHandle || "@member",
        joinedAt: new Date().toISOString(),
      };
      patchState((current) => ({
        ...current,
        member,
        leaderboard: current.leaderboard.some((entry) => entry.handle === member.handle)
          ? current.leaderboard
          : [
              ...current.leaderboard,
              {
                id: member.id,
                handle: member.handle,
                name: member.name,
                xp: 120,
                events: 0,
                wins: 0,
                fandom: "New recruit",
              },
            ],
      }));
      toast(`Welcome to the vault, ${member.name.split(" ")[0]}.`);
    },
    [patchState, toast],
  );

  const leave = useCallback(() => {
    patchState((current) => ({ ...current, member: null }));
    toast("Signed out of the vault.", "info");
  }, [patchState, toast]);

  const votePoll = useCallback(
    (pollId: string, optionId: string) => {
      if (state.votedPolls.includes(pollId)) {
        toast("You already voted in this poll.", "warn");
        return;
      }
      patchState((current) => ({
        ...current,
        votedPolls: [...current.votedPolls, pollId],
        polls: current.polls.map((poll) =>
          poll.id === pollId
            ? {
                ...poll,
                options: poll.options.map((option) =>
                  option.id === optionId ? { ...option, votes: option.votes + 1 } : option,
                ),
              }
            : poll,
        ),
      }));
      awardXp("vote");
      toast("Vote locked in · +25 XP");
    },
    [awardXp, patchState, state.votedPolls, toast],
  );

  const voteMatch = useCallback(
    (matchId: string, side: "a" | "b") => {
      if (state.votedMatches.includes(matchId)) {
        toast("One vote per match, champ.", "warn");
        return;
      }
      patchState((current) => ({
        ...current,
        votedMatches: [...current.votedMatches, matchId],
        bracket: current.bracket.map((match) =>
          match.id === matchId
            ? {
                ...match,
                [side]: { ...match[side], votes: match[side].votes + 1 },
              }
            : match,
        ),
      }));
      awardXp("vote");
      toast("Bracket vote counted · +25 XP");
    },
    [awardXp, patchState, state.votedMatches, toast],
  );

  const likePost = useCallback(
    (id: string) => {
      const liked = state.likedPosts.includes(id);
      patchState((current) => ({
        ...current,
        likedPosts: liked
          ? current.likedPosts.filter((item) => item !== id)
          : [...current.likedPosts, id],
        posts: current.posts.map((post) =>
          post.id === id ? { ...post, likes: post.likes + (liked ? -1 : 1) } : post,
        ),
      }));
      if (!liked) awardXp("like");
    },
    [awardXp, patchState, state.likedPosts],
  );

  const addComment = useCallback(
    (postId: string, body: string) => {
      if (!state.member) {
        toast("Join the vault to comment.", "warn");
        return false;
      }
      if (!body.trim()) return false;
      const comment: Comment = {
        id: uid(),
        postId,
        author: state.member.name,
        handle: state.member.handle,
        body: body.trim(),
        date: new Date().toISOString(),
      };
      patchState((current) => ({ ...current, comments: [comment, ...current.comments] }));
      awardXp("comment");
      toast("Comment posted · +15 XP");
      return true;
    },
    [awardXp, patchState, state.member, toast],
  );

  const rsvp = useCallback(
    (eventId: string, name: string, email: string, guests: number) => {
      if (!name.trim() || !email.includes("@")) {
        toast("Add a name and a valid email.", "warn");
        return false;
      }
      patchState((current) => ({
        ...current,
        rsvps: [
          {
            id: uid(),
            eventId,
            name: name.trim(),
            email: email.trim(),
            guests: Math.max(0, guests),
            createdAt: new Date().toISOString(),
          },
          ...current.rsvps,
        ],
      }));
      toast("You are on the list. Check your email for the QR pass.");
      return true;
    },
    [patchState, toast],
  );

  const subscribe = useCallback(
    (email: string) => {
      if (!email.includes("@")) {
        toast("That email does not look right.", "warn");
        return false;
      }
      if (state.newsletter.some((entry) => entry.email.toLowerCase() === email.toLowerCase())) {
        toast("You are already on the dispatch list.", "info");
        return false;
      }
      patchState((current) => ({
        ...current,
        newsletter: [{ email: email.trim(), date: new Date().toISOString() }, ...current.newsletter],
      }));
      toast("Subscribed. Friday dispatch incoming.");
      return true;
    },
    [patchState, state.newsletter, toast],
  );

  const likeArt = useCallback(
    (id: string) => {
      const liked = state.likedArt.includes(id);
      patchState((current) => ({
        ...current,
        likedArt: liked
          ? current.likedArt.filter((item) => item !== id)
          : [...current.likedArt, id],
        fanart: current.fanart.map((art) =>
          art.id === id ? { ...art, likes: art.likes + (liked ? -1 : 1) } : art,
        ),
      }));
      if (!liked) awardXp("like");
    },
    [awardXp, patchState, state.likedArt],
  );

  const submitArt = useCallback(
    (input: ArtInput) => {
      const gradients = [
        "linear-gradient(150deg,#2a1220,#7a2c4a)",
        "linear-gradient(150deg,#0d1226,#3b4ea8)",
        "linear-gradient(150deg,#101b1a,#22504a)",
        "linear-gradient(150deg,#22110c,#8a3218)",
      ];
      const art: FanArt = {
        id: uid(),
        title: input.title.trim() || "Untitled",
        artist: input.artist.trim() || "@anon",
        fandom: input.fandom.trim() || "Original",
        kind: input.kind,
        gradient: gradients[Math.floor(Math.random() * gradients.length)],
        likes: 0,
        status: "pending",
      };
      patchState((current) => ({ ...current, fanart: [art, ...current.fanart] }));
      awardXp("art");
      toast("Submitted. An exec will review it shortly · +80 XP");
    },
    [awardXp, patchState, toast],
  );

  const guessChallenge = useCallback(
    (answer: string) => {
      if (!isChallengeDay()) {
        toast("Guess The Character only runs on Fridays.", "warn");
        return false;
      }
      if (state.challengeGuess) {
        toast("You already played this week's challenge.", "warn");
        return false;
      }
      const correct = normalize(answer) === normalize(state.challenge.answer);
      patchState((current) => ({
        ...current,
        challengeGuess: answer.trim(),
        challenge: {
          ...current.challenge,
          entries: current.challenge.entries + 1,
        },
      }));
      /* Every attempt banks XP; a correct guess pays the full prize. */
      awardXp(correct ? "challenge" : "challengeTry");
      if (!state.member) {
        toast("Guess locked in. Join the vault to bank your XP.", "info");
        return correct;
      }
      toast(
        correct
          ? "Correct. +1,200 XP and a new badge."
          : "Locked in. +150 XP for the attempt · answer reveals Friday 8PM.",
        correct ? "ok" : "info",
      );
      return correct;
    },
    [awardXp, patchState, state.challenge.answer, state.challengeGuess, state.member, toast],
  );

  const bookTicket = useCallback(
    (input: { eventId: string; name: string; email: string; phone: string; quantity: number }) => {
      if (!input.name.trim() || !input.email.includes("@")) {
        toast("Add your name and a valid email so the ticket can reach you.", "warn");
        return null;
      }
      const event = state.events.find((item) => item.id === input.eventId);
      const price = event?.ticketPrice ?? 6500;
      const quantity = Math.max(1, Math.min(10, Math.round(input.quantity) || 1));
      const ticket: Ticket = {
        id: uid(),
        code: `OV-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
        eventId: input.eventId,
        name: input.name.trim(),
        email: input.email.trim(),
        phone: input.phone.trim(),
        quantity,
        amount: price * quantity,
        reference: `OV${Date.now().toString(36).toUpperCase()}`,
        status: "awaiting-payment",
        createdAt: new Date().toISOString(),
      };
      patchState((current) => ({ ...current, tickets: [ticket, ...current.tickets] }));
      if (state.member) awardXp("ticket");
      toast(`Seat reserved. Complete payment to confirm your pass.`);
      return ticket;
    },
    [awardXp, patchState, state.events, state.member, toast],
  );

  /* The server owns the payment reference; adopt it once checkout opens. */
  const syncTicket = useCallback(
    (id: string, patch: { reference: string; code: string }) => {
      patchState((current) => ({
        ...current,
        tickets: current.tickets.map((ticket) =>
          ticket.id === id ? { ...ticket, reference: patch.reference, code: patch.code } : ticket,
        ),
      }));
    },
    [patchState],
  );

  const confirmTicket = useCallback(
    (id: string) => {
      patchState((current) => ({
        ...current,
        tickets: current.tickets.map((ticket) =>
          ticket.id === id ? { ...ticket, status: "confirmed" } : ticket,
        ),
      }));
      toast("Payment noted. Your ticket is confirmed.", "ok");
    },
    [patchState, toast],
  );

  const likeFeed = useCallback(
    (id: string) => {
      const liked = state.likedFeed.includes(id);
      patchState((current) => ({
        ...current,
        likedFeed: liked
          ? current.likedFeed.filter((item) => item !== id)
          : [...current.likedFeed, id],
        feed: current.feed.map((item) =>
          item.id === id ? { ...item, likes: item.likes + (liked ? -1 : 1) } : item,
        ),
      }));
      if (!liked) awardXp("like");
    },
    [awardXp, patchState, state.likedFeed],
  );

  const addChat = useCallback(
    (roomId: string, body: string) => {
      if (!state.member) {
        toast("Join the vault to post in the rooms.", "warn");
        return false;
      }
      if (!body.trim()) return false;
      patchState((current) => ({
        ...current,
        chat: [
          ...current.chat,
          {
            id: uid(),
            roomId,
            author: state.member!.name,
            handle: state.member!.handle,
            body: body.trim(),
            createdAt: new Date().toISOString(),
          },
        ],
      }));
      awardXp("forum");
      toast("Message posted · +30 XP");
      return true;
    },
    [awardXp, patchState, state.member, toast],
  );

  const claimWhatsapp = useCallback(
    (code: string) => {
      if (!state.member) {
        toast("Join the vault first, then claim the code.", "warn");
        return false;
      }
      const cleaned = code.trim().toUpperCase();
      if (!state.whatsappCodes.includes(cleaned)) {
        toast("That code is not live. Check the pinned message in the group.", "warn");
        return false;
      }
      patchState((current) => ({
        ...current,
        whatsappCodes: current.whatsappCodes.filter((item) => item !== cleaned),
      }));
      awardXp("whatsapp");
      toast("WhatsApp check-in counted · +40 XP");
      return true;
    },
    [awardXp, patchState, state.member, state.whatsappCodes, toast],
  );

  const checkIn = useCallback(() => {
    if (state.checkinDate === today()) {
      toast("Already checked in today.", "info");
      return;
    }
    patchState((current) => ({ ...current, checkinDate: today() }));
    awardXp("checkin");
    toast("Checked in · +20 XP");
  }, [awardXp, patchState, state.checkinDate, toast]);

  const adminLogin = useCallback(
    ({ email, passcode }: { email: string; passcode: string }) => {
      const allowed = site.execEmails.map((entry) => entry.trim().toLowerCase()).filter(Boolean);
      if (allowed.length > 0 && !allowed.includes(email.trim().toLowerCase())) {
        toast("That email is not on the exec list.", "warn");
        return false;
      }
      if (passcode.trim() === ADMIN_PASSCODE) {
        setAdmin(true);
        toast("Exec console unlocked.");
        return true;
      }
      toast("Wrong passcode.", "warn");
      return false;
    },
    [toast],
  );

  const adminLogout = useCallback(() => {
    setAdmin(false);
    toast("Exec console locked.", "info");
  }, [toast]);

  const adminAddPoll = useCallback(
    (input: { title: string; note: string; options: string[] }) => {
      const options = input.options.filter((option) => option.trim());
      if (!input.title.trim() || options.length < 2) {
        toast("A poll needs a title and two options.", "warn");
        return;
      }
      patchState((current) => ({
        ...current,
        polls: [
          {
            id: uid(),
            title: input.title.trim(),
            note: input.note.trim() || "Fresh from the exec console.",
            closes: new Date(Date.now() + 3 * 864e5).toISOString(),
            options: options.map((label) => ({ id: uid(), label: label.trim(), votes: 0 })),
          },
          ...current.polls,
        ],
      }));
      toast("Poll published.");
    },
    [patchState, toast],
  );

  const adminResetPoll = useCallback(
    (pollId: string) => {
      patchState((current) => ({
        ...current,
        polls: current.polls.map((poll) =>
          poll.id === pollId
            ? { ...poll, options: poll.options.map((option) => ({ ...option, votes: 0 })) }
            : poll,
        ),
        votedPolls: current.votedPolls.filter((id) => id !== pollId),
      }));
      toast("Poll reset to zero.");
    },
    [patchState, toast],
  );

  const adminAddPollOption = useCallback(
    (pollId: string, label: string) => {
      if (!label.trim()) return;
      patchState((current) => ({
        ...current,
        polls: current.polls.map((poll) =>
          poll.id === pollId
            ? {
                ...poll,
                options: [...poll.options, { id: uid(), label: label.trim(), votes: 0 }],
              }
            : poll,
        ),
      }));
      toast("Option added.");
    },
    [patchState, toast],
  );

  const adminSetVotes = useCallback(
    (pollId: string, optionId: string, votes: number) => {
      patchState((current) => ({
        ...current,
        polls: current.polls.map((poll) =>
          poll.id === pollId
            ? {
                ...poll,
                options: poll.options.map((option) =>
                  option.id === optionId
                    ? { ...option, votes: Math.max(0, Number(votes) || 0) }
                    : option,
                ),
              }
            : poll,
        ),
      }));
    },
    [patchState],
  );

  const adminSetMatchVotes = useCallback(
    (matchId: string, side: "a" | "b", votes: number) => {
      patchState((current) => ({
        ...current,
        bracket: current.bracket.map((match) =>
          match.id === matchId
            ? { ...match, [side]: { ...match[side], votes: Math.max(0, Number(votes) || 0) } }
            : match,
        ),
      }));
    },
    [patchState],
  );

  const adminCloseMatch = useCallback(
    (matchId: string, side: "a" | "b") => {
      patchState((current) => ({
        ...current,
        bracket: current.bracket.map((match) =>
          match.id === matchId ? { ...match, status: "closed", winner: side } : match,
        ),
      }));
      toast("Match closed.");
    },
    [patchState, toast],
  );

  const adminAdvance = useCallback(
    (matchId: string) => {
      const routes: Record<string, [string, "a" | "b"]> = {
        qf1: ["sf1", "a"],
        qf2: ["sf1", "b"],
        qf3: ["sf2", "a"],
        qf4: ["sf2", "b"],
        sf1: ["f1", "a"],
        sf2: ["f1", "b"],
      };
      const route = routes[matchId];
      if (!route) {
        toast("This match has no next round.", "warn");
        return;
      }
      patchState((current) => {
        const source = current.bracket.find((match) => match.id === matchId);
        if (!source || !source.winner) return current;
        const winner = source[source.winner];
        return {
          ...current,
          bracket: current.bracket.map((match) =>
            match.id === route[0]
              ? { ...match, [route[1]]: { ...winner, votes: match[route[1]].votes } }
              : match,
          ),
        };
      });
      toast("Winner advanced to the next round.");
    },
    [patchState, toast],
  );

  const adminAddPost = useCallback(
    (post: Omit<Post, "id" | "date" | "likes" | "readMins">) => {
      if (!post.title.trim()) return;
      patchState((current) => ({
        ...current,
        posts: [
          {
            ...post,
            id: uid(),
            date: new Date().toISOString().slice(0, 10),
            likes: 0,
            readMins: Math.max(2, Math.round((post.body?.length ?? 200) / 700)),
          },
          ...current.posts,
        ],
      }));
      toast("Post published.");
    },
    [patchState, toast],
  );

  const adminDeletePost = useCallback(
    (id: string) => {
      patchState((current) => ({ ...current, posts: current.posts.filter((post) => post.id !== id) }));
      toast("Post removed.", "info");
    },
    [patchState, toast],
  );

  const adminAddEvent = useCallback(
    (event: Omit<EventItem, "id" | "kind" | "rsvps">) => {
      if (!event.title.trim()) return;
      patchState((current) => ({
        ...current,
        events: [{ ...event, id: uid(), kind: "upcoming", rsvps: 0 }, ...current.events],
      }));
      toast("Event added to the calendar.");
    },
    [patchState, toast],
  );

  const adminDeleteEvent = useCallback(
    (id: string) => {
      patchState((current) => ({ ...current, events: current.events.filter((event) => event.id !== id) }));
      toast("Event removed.", "info");
    },
    [patchState, toast],
  );

  const adminSetEventCount = useCallback(
    (id: string, rsvps: number) => {
      patchState((current) => ({
        ...current,
        events: current.events.map((event) =>
          event.id === id ? { ...event, rsvps: Math.max(0, Number(rsvps) || 0) } : event,
        ),
      }));
    },
    [patchState],
  );

  const adminSetAttendance = useCallback(
    (id: string, attendance: number) => {
      patchState((current) => ({
        ...current,
        events: current.events.map((event) =>
          event.id === id ? { ...event, attendance: Math.max(0, Number(attendance) || 0) } : event,
        ),
      }));
    },
    [patchState],
  );

  const adminAddMerch = useCallback(
    (item: Omit<MerchItem, "id">) => {
      if (!item.name.trim()) return;
      patchState((current) => ({
        ...current,
        merch: [{ ...item, id: uid() }, ...current.merch],
      }));
      toast("Merch added to the shop.");
    },
    [patchState, toast],
  );

  const adminUpdateMerch = useCallback(
    (id: string, patch: Partial<MerchItem>) => {
      patchState((current) => ({
        ...current,
        merch: current.merch.map((item) => (item.id === id ? { ...item, ...patch } : item)),
      }));
    },
    [patchState],
  );

  const adminDeleteMerch = useCallback(
    (id: string) => {
      patchState((current) => ({ ...current, merch: current.merch.filter((item) => item.id !== id) }));
      toast("Merch removed.", "info");
    },
    [patchState, toast],
  );

  const adminModerateArt = useCallback(
    (id: string, status: FanArt["status"] | "remove") => {
      patchState((current) => ({
        ...current,
        fanart:
          status === "remove"
            ? current.fanart.filter((art) => art.id !== id)
            : current.fanart.map((art) => (art.id === id ? { ...art, status } : art)),
      }));
      toast(status === "remove" ? "Submission removed." : "Submission approved.");
    },
    [patchState, toast],
  );

  const adminSetChallenge = useCallback(
    (patch: { answer?: string; entries?: number }) => {
      patchState((current) => ({
        ...current,
        challenge: {
          ...current.challenge,
          answer: patch.answer?.trim() || current.challenge.answer,
          entries:
            typeof patch.entries === "number"
              ? Math.max(0, patch.entries)
              : current.challenge.entries,
        },
      }));
      toast("Challenge updated.");
    },
    [patchState, toast],
  );

  const adminAdjustXp = useCallback(
    (id: string, delta: number) => {
      patchState((current) => ({
        ...current,
        leaderboard: current.leaderboard.map((entry) =>
          entry.id === id ? { ...entry, xp: Math.max(0, entry.xp + delta) } : entry,
        ),
      }));
    },
    [patchState],
  );

  const adminClearRsvps = useCallback(() => {
    patchState((current) => ({ ...current, rsvps: [] }));
    toast("Local RSVP submissions cleared.", "info");
  }, [patchState, toast]);

  const resetAll = useCallback(() => {
    setState(seed);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    toast("Vault data restored to the seeded state.", "info");
  }, [toast]);

  const api = useMemo<VaultApi>(
    () => ({
      state,
      ready,
      admin,
      toasts,
      toast,
      dismissToast,
      rsvpCount,
      join,
      leave,
      votePoll,
      voteMatch,
      likePost,
      addComment,
      rsvp,
      subscribe,
      likeArt,
      submitArt,
      guessChallenge,
      adminLogin,
      adminLogout,
      adminAddPoll,
      adminResetPoll,
      adminAddPollOption,
      adminSetVotes,
      adminSetMatchVotes,
      adminCloseMatch,
      adminAdvance,
      adminAddPost,
      adminDeletePost,
      adminAddEvent,
      adminDeleteEvent,
      adminSetEventCount,
      adminSetAttendance,
      adminAddMerch,
      adminUpdateMerch,
      adminDeleteMerch,
      adminModerateArt,
      adminSetChallenge,
      adminAdjustXp,
      adminClearRsvps,
      resetAll,
      bookTicket,
      syncTicket,
      confirmTicket,
      likeFeed,
      addChat,
      claimWhatsapp,
      checkIn,
      awardXp,
      myEntry,
    }),
    [
      state,
      ready,
      admin,
      toasts,
      toast,
      dismissToast,
      rsvpCount,
      join,
      leave,
      votePoll,
      voteMatch,
      likePost,
      addComment,
      rsvp,
      subscribe,
      likeArt,
      submitArt,
      guessChallenge,
      adminLogin,
      adminLogout,
      adminAddPoll,
      adminResetPoll,
      adminAddPollOption,
      adminSetVotes,
      adminSetMatchVotes,
      adminCloseMatch,
      adminAdvance,
      adminAddPost,
      adminDeletePost,
      adminAddEvent,
      adminDeleteEvent,
      adminSetEventCount,
      adminSetAttendance,
      adminAddMerch,
      adminUpdateMerch,
      adminDeleteMerch,
      adminModerateArt,
      adminSetChallenge,
      adminAdjustXp,
      adminClearRsvps,
      resetAll,
      bookTicket,
      syncTicket,
      confirmTicket,
      likeFeed,
      addChat,
      claimWhatsapp,
      checkIn,
      awardXp,
      myEntry,
    ],
  );

  return <VaultContext.Provider value={api}>{children}</VaultContext.Provider>;
}

export function useVault() {
  const context = useContext(VaultContext);
  if (!context) throw new Error("useVault must be used inside VaultProvider");
  return context;
}

export function formatMoney(value: number) {
  return `₦${value.toLocaleString("en-NG")}`;
}

export function formatDate(value: string, opts?: Intl.DateTimeFormatOptions) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...opts,
  });
}

/**
 * Weekday names are formatted separately from the date.
 * Combining `weekday` with day/month/year gives different separators in Node's ICU and
 * the browser's, which breaks hydration, so the parts are joined by hand instead.
 */
export function formatWeekday(value: string, style: "long" | "short" = "short") {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", { weekday: style, timeZone: "Africa/Lagos" });
}

export function formatTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

export function useCountdown(target: string) {
  const [left, setLeft] = useState(0);
  useEffect(() => {
    const tick = () => setLeft(Math.max(0, new Date(target).getTime() - Date.now()));
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [target]);
  const days = Math.floor(left / 864e5);
  const hours = Math.floor((left % 864e5) / 36e5);
  const minutes = Math.floor((left % 36e5) / 6e4);
  const seconds = Math.floor((left % 6e4) / 1000);
  return { days, hours, minutes, seconds, ended: left <= 0 };
}
