export type Post = {
  id: string;
  title: string;
  excerpt: string;
  body: string;
  fandom: string;
  tag: string;
  author: string;
  date: string;
  cover?: string;
  likes: number;
  readMins: number;
};

export type PollOption = { id: string; label: string; votes: number };

export type Poll = {
  id: string;
  title: string;
  note: string;
  closes: string;
  options: PollOption[];
};

export type BracketSide = { name: string; seed: number; votes: number };

export type BracketMatch = {
  id: string;
  round: "Quarterfinal" | "Semifinal" | "Final";
  label: string;
  a: BracketSide;
  b: BracketSide;
  status: "live" | "closed";
  winner?: "a" | "b";
};

export type Tournament = {
  id: string;
  name: string;
  edition: string;
  champion: string;
  runnerUp: string;
  prize: string;
  banner: string;
  bracketImage?: string;
  bracketImages?: string[];
  note: string;
};

export type HallEntry = {
  id: string;
  year: string;
  champion: string;
  runnerUp: string;
  event: string;
  note: string;
};

export type EventItem = {
  id: string;
  title: string;
  date: string;
  venue: string;
  city: string;
  blurb: string;
  poster: string;
  kind: "upcoming" | "past";
  capacity: number;
  rsvps: number;
  attendance?: number;
  featured?: boolean;
  tags: string[];
  ticketPrice?: number;
};

export type Ticket = {
  id: string;
  code: string;
  eventId: string;
  name: string;
  email: string;
  phone: string;
  quantity: number;
  amount: number;
  reference: string;
  status: "awaiting-payment" | "confirmed";
  createdAt: string;
};

export type FeedItem = {
  id: string;
  title: string;
  summary: string;
  source: string;
  url?: string;
  image?: string;
  author: string;
  publishedAt: string;
  likes: number;
  tag: string;
  live?: boolean;
};

export type ChatMessage = {
  id: string;
  roomId: string;
  author: string;
  handle: string;
  body: string;
  createdAt: string;
};

export type Award = {
  id: string;
  memberId: string;
  action: XpAction;
  amount: number;
  at: string;
};

export type XpAction =
  | "checkin"
  | "time"
  | "vote"
  | "like"
  | "comment"
  | "art"
  | "ticket"
  | "forum"
  | "challenge"
  | "challengeTry"
  | "tournament"
  | "whatsapp";

export type MerchItem = {
  id: string;
  name: string;
  price: number;
  category: string;
  status: "In stock" | "Pre-order" | "Sold out";
  stock: number;
  badge?: string;
  gradient: string;
};

export type Drop = {
  id: string;
  title: string;
  ends: string;
  note: string;
  pieces: number;
};

export type LeaderEntry = {
  id: string;
  handle: string;
  name: string;
  xp: number;
  events: number;
  wins: number;
  fandom: string;
};

export type Challenge = {
  id: string;
  title: string;
  week: string;
  image: string;
  clues: string[];
  answer: string;
  entries: number;
  reward: string;
};

export type FanArt = {
  id: string;
  title: string;
  artist: string;
  fandom: string;
  image?: string;
  gradient: string;
  likes: number;
  status: "pending" | "approved";
  kind: "Fanart" | "Meme";
  credit?: string;
};

export type FandomGroup = {
  id: string;
  name: string;
  category: "Anime" | "Manga" | "Manhwa" | "Movies" | "Games" | "Comics";
  members: number;
  threads: number;
  blurb: string;
  accent: string;
};

export type Recommendation = {
  id: string;
  title: string;
  type: string;
  fandom: string;
  note: string;
  rating: number;
  by: string;
};

export type Exec = {
  id: string;
  name: string;
  role: string;
  blurb: string;
  handle: string;
  accent: string;
  avatar?: string;
};

export type Comment = {
  id: string;
  postId: string;
  author: string;
  handle: string;
  body: string;
  date: string;
};

export type Rsvp = {
  id: string;
  eventId: string;
  name: string;
  email: string;
  guests: number;
  createdAt: string;
};

export type Member = { id: string; name: string; handle: string; joinedAt: string };

export type Subscriber = { email: string; date: string };

export type VaultState = {
  version: number;
  posts: Post[];
  polls: Poll[];
  bracket: BracketMatch[];
  tournament: Tournament;
  hall: HallEntry[];
  events: EventItem[];
  tickets: Ticket[];
  feed: FeedItem[];
  chat: ChatMessage[];
  merch: MerchItem[];
  drops: Drop[];
  leaderboard: LeaderEntry[];
  challenge: Challenge;
  fanart: FanArt[];
  fandoms: FandomGroup[];
  recs: Recommendation[];
  execs: Exec[];
  comments: Comment[];
  rsvps: Rsvp[];
  newsletter: Subscriber[];
  member: Member | null;
  votedPolls: string[];
  votedMatches: string[];
  likedPosts: string[];
  likedArt: string[];
  likedFeed: string[];
  challengeGuess: string | null;
  awards: Award[];
  badges: string[];
  whatsappCodes: string[];
  checkinDate: string | null;
  sessionSeconds: number;
  timeAwards: number;
};
