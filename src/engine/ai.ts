import {
  determineTrickWinner,
  getLegalCards,
  getValidContractBids,
  isValidTrumpBid,
} from "./rules";
import {
  AuctionAction,
  CARDS_PER_HAND,
  Card,
  GameState,
  MIN_TRUMP_BID,
  SUITS,
  Seat,
  Suit,
  TRUMP_RANK,
  TRUMP_SUITS,
  TrumpSuit,
} from "./types";

function groupBySuit(hand: readonly Card[]): Record<Suit, Card[]> {
  const grouped: Record<Suit, Card[]> = {
    clubs: [],
    diamonds: [],
    hearts: [],
    spades: [],
  };
  for (const card of hand) {
    grouped[card.suit].push(card);
  }
  for (const suit of SUITS) {
    grouped[suit].sort((a, b) => b.rank - a.rank);
  }
  return grouped;
}

/**
 * Estimates expected tricks a hand can win given a candidate trump suit (or NT).
 */
export function estimateTricks(hand: readonly Card[], trump: TrumpSuit): number {
  const bySuit = groupBySuit(hand);
  let tricks = 0;

  if (trump === "NT") {
    for (const suit of SUITS) {
      const cards = bySuit[suit];
      const ranks = new Set(cards.map((c) => c.rank));
      const len = cards.length;
      if (ranks.has(14)) tricks += 1.0;
      if (ranks.has(13) && len >= 2) tricks += 0.85;
      else if (ranks.has(13)) tricks += 0.35;
      if (ranks.has(12) && len >= 3) tricks += 0.65;
      if (ranks.has(11) && len >= 4) tricks += 0.4;
      if (len >= 5) tricks += (len - 4) * 0.7;
    }
    return Math.min(CARDS_PER_HAND, Math.max(0, tricks));
  }

  // Suit trump valuation
  const trumpCards = bySuit[trump];
  const trumpRanks = new Set(trumpCards.map((c) => c.rank));

  if (trumpRanks.has(14)) tricks += 1.0;
  if (trumpRanks.has(13) && trumpCards.length >= 2) tricks += 0.9;
  else if (trumpRanks.has(13)) tricks += 0.5;
  if (trumpRanks.has(12) && trumpCards.length >= 3) tricks += 0.75;
  if (trumpCards.length >= 4) {
    tricks += (trumpCards.length - 3) * 0.85;
  }

  let availableRuffTrumps = Math.max(0, trumpCards.length - 2);

  for (const suit of SUITS) {
    if (suit === trump) continue;
    const cards = bySuit[suit];
    const ranks = new Set(cards.map((c) => c.rank));
    const len = cards.length;

    if (ranks.has(14)) tricks += 0.95;
    if (ranks.has(13) && len >= 2) tricks += 0.75;
    if (ranks.has(12) && len >= 3) tricks += 0.45;

    // Ruffing power for voids / singletons when holding spare trumps
    if (len === 0 && availableRuffTrumps > 0) {
      const ruffs = Math.min(availableRuffTrumps, 1.5);
      tricks += ruffs;
      availableRuffTrumps = Math.max(0, availableRuffTrumps - 1);
    } else if (len === 1 && !ranks.has(14) && availableRuffTrumps > 0) {
      tricks += 0.75;
      availableRuffTrumps = Math.max(0, availableRuffTrumps - 1);
    }
  }

  return Math.min(CARDS_PER_HAND, Math.max(0, tricks));
}

/**
 * Chooses a Phase 1 auction action (Bid or Pass) for an AI seat.
 */
export function chooseAuctionAction(
  state: GameState,
  seat: Seat
): AuctionAction {
  const hand = state.hands[seat];

  // Evaluate each trump candidate
  let bestCandidate: { tricks: number; trump: TrumpSuit; raw: number } | null =
    null;

  for (const trump of TRUMP_SUITS) {
    const raw = estimateTricks(hand, trump);
    const rounded = Math.floor(raw + 0.2);
    if (rounded < MIN_TRUMP_BID) continue;

    // Try the minimum legal overbid up to our estimated trick capacity
    const minNeeded = state.highestBid
      ? TRUMP_RANK[trump] > TRUMP_RANK[state.highestBid.trump]
        ? state.highestBid.tricks
        : state.highestBid.tricks + 1
      : MIN_TRUMP_BID;

    const bidTricks = Math.max(MIN_TRUMP_BID, minNeeded);
    if (
      bidTricks <= rounded &&
      isValidTrumpBid({ tricks: bidTricks, trump }, state.highestBid)
    ) {
      if (
        !bestCandidate ||
        raw > bestCandidate.raw ||
        (raw === bestCandidate.raw &&
          TRUMP_RANK[trump] > TRUMP_RANK[bestCandidate.trump])
      ) {
        bestCandidate = { tricks: bidTricks, trump, raw };
      }
    }
  }

  if (!bestCandidate) {
    return { type: "pass" };
  }

  return {
    type: "bid",
    tricks: bestCandidate.tricks,
    trump: bestCandidate.trump,
  };
}

/**
 * Chooses a Phase 2 exact contract declaration for an AI seat,
 * always obeying the 13-sum restriction on the final bidder.
 */
export function chooseContractBid(state: GameState, seat: Seat): number {
  const hand = state.hands[seat];
  const trump = state.trump ?? "NT";
  const validBids = getValidContractBids(state.bids);

  const estimated = estimateTricks(hand, trump);
  // Consider smart 0 bid when hand is very weak
  const target =
    estimated < 0.8 ? 0 : Math.min(CARDS_PER_HAND, Math.round(estimated));

  if (validBids.includes(target)) {
    return target;
  }

  // Fallback to closest legal bid (preferring slight under/over based on fractional part)
  const sorted = [...validBids].sort((a, b) => {
    const diffA = Math.abs(a - estimated);
    const diffB = Math.abs(b - estimated);
    if (Math.abs(diffA - diffB) > 0.001) return diffA - diffB;
    return a - b;
  });

  return sorted[0];
}

function cardStrengthKey(card: Card, trump: TrumpSuit): number {
  const isTrump = trump !== "NT" && card.suit === trump;
  return (isTrump ? 100 : 0) + card.rank;
}

/**
 * Chooses a legal card for an AI seat during Phase 3 trick play.
 */
export function chooseCardToPlay(state: GameState, seat: Seat): Card {
  const hand = state.hands[seat];
  const trump = state.trump ?? "NT";
  const legal = getLegalCards(hand, state.currentTrick);

  if (legal.length === 1) {
    return legal[0];
  }

  const bid = state.bids[seat] ?? 0;
  const won = state.tricksWon[seat];

  // Mode:
  // - "win": needs tricks (won < bid) OR failed zero bid (bid === 0 && won >= 1, reclaim +10 per extra trick!)
  // - "avoid": on target (won === bid) OR over-tricks busted (won > bid) OR intact zero (bid === 0 && won === 0)
  const wantsToWin =
    (bid > 0 && won < bid) || (bid === 0 && won >= 1);

  const isLeading = state.currentTrick.length === 0;
  const isLastToPlay = state.currentTrick.length === 3;

  if (isLeading) {
    const sorted = [...legal].sort((a, b) => {
      const diff = cardStrengthKey(a, trump) - cardStrengthKey(b, trump);
      return diff !== 0 ? diff : a.rank - b.rank;
    });

    if (wantsToWin) {
      // Lead highest non-trump Ace/King if available, otherwise highest strong card
      const highNonTrump = [...legal]
        .filter((c) => c.suit !== trump && c.rank >= 13)
        .sort((a, b) => b.rank - a.rank);
      if (highNonTrump.length > 0) return highNonTrump[0];

      // Otherwise lead highest legal card if clearly ahead, else probe low-middle
      const topCard = sorted[sorted.length - 1];
      if (topCard.rank >= 12) return topCard;
      return sorted[0];
    }

    // Wants to avoid winning: lead lowest non-trump card
    const nonTrump = sorted.filter((c) => c.suit !== trump);
    return nonTrump.length > 0 ? nonTrump[0] : sorted[0];
  }

  // Following to an existing trick
  const winningCards: Card[] = [];
  const losingCards: Card[] = [];

  for (const card of legal) {
    const hypothetical = [...state.currentTrick, { seat, card }];
    const winner = determineTrickWinner(hypothetical, trump);
    if (winner === seat) {
      winningCards.push(card);
    } else {
      losingCards.push(card);
    }
  }

  winningCards.sort(
    (a, b) => cardStrengthKey(a, trump) - cardStrengthKey(b, trump)
  );
  losingCards.sort(
    (a, b) => cardStrengthKey(a, trump) - cardStrengthKey(b, trump)
  );

  if (wantsToWin) {
    if (winningCards.length > 0) {
      // In 4th seat (or when winning with a non-trump), take it as cheaply as possible
      if (isLastToPlay) {
        return winningCards[0];
      }
      // If we have a strong winner (Ace/King or trump), win cheaply or strongly
      return winningCards[0];
    }
    // Cannot win right now: shed lowest card (preferring non-trump)
    const nonTrump = losingCards.filter((c) => c.suit !== trump);
    return nonTrump.length > 0 ? nonTrump[0] : losingCards[0];
  }

  // Wants to avoid winning:
  // Shed highest losing card to get rid of dangerous high ranks safely
  if (losingCards.length > 0) {
    const nonTrumpLosers = losingCards.filter((c) => c.suit !== trump);
    if (nonTrumpLosers.length > 0) {
      return nonTrumpLosers[nonTrumpLosers.length - 1];
    }
    return losingCards[losingCards.length - 1];
  }

  // Forced to beat current trick: if not 4th seat, play highest to maybe still get over-ruffed/over-taken,
  // or if 4th seat play lowest since we win regardless.
  if (isLastToPlay) {
    return winningCards[0];
  }
  return winningCards[winningCards.length - 1];
}
