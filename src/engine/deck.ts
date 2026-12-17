import { Card, Rank, SUITS, Suit } from "./types";

const RANKS: readonly Rank[] = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];

/**
 * Display order alternates black/red suits for clear hand readability.
 */
const SUIT_DISPLAY_ORDER: Record<Suit, number> = {
  spades: 0,
  hearts: 1,
  clubs: 2,
  diamonds: 3,
};

/** Create a standard 52-card deck. */
export function createDeck(): Card[] {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({
        id: `${suit}-${rank}`,
        suit,
        rank,
      });
    }
  }
  return deck;
}

/** Return a new Fisher-Yates shuffled copy of the deck. */
export function shuffleDeck(
  deck: readonly Card[],
  rng: () => number = Math.random
): Card[] {
  const copy = [...deck];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

/** Sort a hand by alternating suit color (♠ ♥ ♣ ♦) and descending rank (A..2). */
export function sortHand(cards: readonly Card[]): Card[] {
  return [...cards].sort((a, b) => {
    const suitDiff = SUIT_DISPLAY_ORDER[a.suit] - SUIT_DISPLAY_ORDER[b.suit];
    if (suitDiff !== 0) return suitDiff;
    return b.rank - a.rank;
  });
}

/** Deal 52 cards evenly into 4 sorted 13-card hands. */
export function dealHands(
  deck: readonly Card[]
): [Card[], Card[], Card[], Card[]] {
  if (deck.length !== 52) {
    throw new Error(`Expected 52 cards to deal, got ${deck.length}`);
  }
  return [
    sortHand(deck.slice(0, 13)),
    sortHand(deck.slice(13, 26)),
    sortHand(deck.slice(26, 39)),
    sortHand(deck.slice(39, 52)),
  ];
}

export function formatRank(rank: Rank): string {
  switch (rank) {
    case 14:
      return "A";
    case 13:
      return "K";
    case 12:
      return "Q";
    case 11:
      return "J";
    default:
      return String(rank);
  }
}

export const SUIT_SYMBOLS: Record<Suit, string> = {
  clubs: "♣",
  diamonds: "♦",
  hearts: "♥",
  spades: "♠",
};

export function formatCardLabel(card: Card): string {
  return `${formatRank(card.rank)}${SUIT_SYMBOLS[card.suit]}`;
}
