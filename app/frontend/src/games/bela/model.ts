import type { Translate } from "../../platform/Library";
export type Suit = "H" | "S" | "D" | "C";
export type Rank = "7" | "8" | "9" | "10" | "J" | "Q" | "K" | "A";
export type CardCode = `${Suit}_${Rank}`;
export type Score = [number, number];
export type Deck = {
  t: Translate;
  suits: Record<Suit, string>;
  rank: (key: Rank) => string;
  illustrated: boolean;
  hungarian: boolean;
  seat: (player: number, own: number) => string;
};
export interface Setup {
  dealer: number;
  player: number;
  caller: number;
  trump: Suit;
  match_score: Score;
}
export interface PlayEvent {
  player: number;
  card: CardCode;
  bela?: boolean;
}
export interface Position {
  remaining_counts: number[];
  next_player: number | null;
  trick: { plays: PlayEvent[] };
  awarded_melds: Score;
}
export interface Match extends Position {
  setup: Setup;
  hand: CardCode[];
  legal_cards: CardCode[];
  completed_tricks: { plays: PlayEvent[] }[];
  score: Score;
  winner: number | null;
  result?: { recorded?: Score };
  bela_players: number[];
  events: { event: { type: string; player: number; has_meld?: boolean } }[];
}
export interface Declarations {
  presence: { player: number; has_meld: boolean }[];
  winning_team: number | null;
  reveals: {
    player: number;
    melds: { kind: string; points: number; high: Rank; cards: CardCode[] }[];
  }[];
}
export interface Bot {
  dealer: number;
  caller: number | null;
  position: number;
  calling_player: number | null;
  passes: number[];
  score: Score;
  trump: Suit | null;
  forced: boolean;
  suggestion: Suit | null;
  rankings: { suit: Suit }[];
  declarations?: Declarations;
}
