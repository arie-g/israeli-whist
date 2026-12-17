export type Suit = "clubs" | "diamonds" | "hearts" | "spades";

export type TrumpSuit = Suit | "NT";

/**
 * Numeric card rank: 2..10, 11=Jack, 12=Queen, 13=King, 14=Ace.
 */
export type Rank = 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14;

export interface Card {
  id: string;
  suit: Suit;
  rank: Rank;
}

/**
 * Table seats in clockwise order:
 * 0 = South (Human), 1 = West (AI), 2 = North (AI), 3 = East (AI)
 */
export type Seat = 0 | 1 | 2 | 3;

export const SEATS: readonly Seat[] = [0, 1, 2, 3] as const;

export const SUITS: readonly Suit[] = [
  "clubs",
  "diamonds",
  "hearts",
  "spades",
] as const;

export const TRUMP_SUITS: readonly TrumpSuit[] = [
  "clubs",
  "diamonds",
  "hearts",
  "spades",
  "NT",
] as const;

export const CARDS_PER_HAND = 13;
export const MIN_TRUMP_BID = 6;

export const TRUMP_RANK: Record<TrumpSuit, number> = {
  clubs: 0,
  diamonds: 1,
  hearts: 2,
  spades: 3,
  NT: 4,
};

export interface TrumpBid {
  seat: Seat;
  tricks: number; // 6..13
  trump: TrumpSuit;
}

export type AuctionAction =
  | { type: "bid"; tricks: number; trump: TrumpSuit }
  | { type: "pass" };

export type GamePhase =
  | "setup"
  | "trump_auction"
  | "all_pass_redeal"
  | "contract_bidding"
  | "playing"
  | "trick_complete"
  | "round_summary"
  | "match_over";

export interface TrickPlay {
  seat: Seat;
  card: Card;
}

export interface CompletedTrick {
  plays: TrickPlay[];
  ledSuit: Suit;
  winner: Seat;
}

export type ContractType = "under" | "over";

export interface RoundHistoryEntry {
  roundNumber: number;
  dealer: Seat;
  declarer: Seat;
  trump: TrumpSuit;
  declarerBidTricks: number;
  bids: [number, number, number, number];
  tricksWon: [number, number, number, number];
  totalBids: number;
  contractType: ContractType;
  roundScores: [number, number, number, number];
  cumulativeScores: [number, number, number, number];
}

export type MatchLength = 4 | 8 | 12 | 0; // 0 = Endless
export type GameSpeed = "normal" | "fast";
export type Language = "en" | "he";

export interface GameSettings {
  matchLength: MatchLength;
  speed: GameSpeed;
  language: Language;
  soundEnabled: boolean;
}

export interface PlayerMeta {
  seat: Seat;
  isHuman: boolean;
  avatarColor: string;
}

export interface GameState {
  phase: GamePhase;
  settings: GameSettings;
  roundNumber: number;
  redealCount: number;
  dealer: Seat;
  currentTurn: Seat;
  hands: [Card[], Card[], Card[], Card[]];
  cumulativeScores: [number, number, number, number];

  // Phase 1: Trump auction
  highestBid: TrumpBid | null;
  passedSeats: [boolean, boolean, boolean, boolean];
  auctionHistory: Array<{ seat: Seat; action: AuctionAction }>;
  lastActionBySeat: [string | null, string | null, string | null, string | null];

  // Phase 2: Contract declarations
  declarer: Seat | null;
  trump: TrumpSuit | null;
  bids: [number | null, number | null, number | null, number | null];
  contractOrder: Seat[];
  contractStep: number; // 0..2 for the 3 non-declarers

  // Phase 3: Trick play
  tricksWon: [number, number, number, number];
  currentTrick: TrickPlay[];
  trickNumber: number; // 1..13
  lastTrick: CompletedTrick | null;
  trickWinner: Seat | null;

  // Phase 4: Summary & history
  history: RoundHistoryEntry[];
  lastRoundEntry: RoundHistoryEntry | null;
}
