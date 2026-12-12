import type {
  CardCode,
  Deck,
  Position,
  Setup,
  PlayEvent,
  Score,
} from "./model";
import type { SavedMatch } from "../../platform/Library";
export interface Frame {
  position: Position & {
    trick_points: Score;
    trick_counts: Score;
    events: unknown[];
  };
  played: PlayEvent;
  trick_number: number;
  trick_complete: boolean;
  trick: { winner: number; points: number };
  hand_before: CardCode[];
  legal_cards: CardCode[];
  feedback: { flagged: boolean; note: string; alternative: CardCode | null };
}
interface Deal {
  number: number;
  score: Score;
  setup: Setup;
  frames: Frame[];
  recorded?: Score;
}
export interface Replay {
  deck: Deck;
  data: {
    name: string;
    match_id: string;
    deals: Deal[];
    unreadable_logs?: boolean;
  };
  saved: SavedMatch[];
  dealIndex: number;
  index: number;
  comparison: boolean;
  jump?: { backward: boolean } | null;
  quality?: { kind: string; label: string };
  critical: number[];
  label: (code: CardCode) => string;
  describe: (event: unknown) => string;
  choose: (code: CardCode) => void;
  live: () => void;
  go: (index: number) => void;
  deal: (index: number) => void;
  open: (matchId?: string) => void;
  decision: () => void;
}
export function selected(r: Replay) {
  const deal = r.data.deals[r.dealIndex];
  const frame = deal.frames[r.index];
  return {
    deal,
    frame,
    frames: deal.frames,
    own: deal.setup.player,
    team: deal.setup.player % 2,
    t: r.deck.t,
  };
}
