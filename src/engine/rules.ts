import {
  CARDS_PER_HAND,
  Card,
  MIN_TRUMP_BID,
  SEATS,
  Seat,
  TRUMP_RANK,
  TrickPlay,
  TrumpBid,
  TrumpSuit,
} from "./types";

/**
 * Returns the next seat clockwise.
 */
export function nextSeat(seat: Seat): Seat {
  return ((seat + 1) % 4) as Seat;
}

/**
 * Validates whether a Phase 1 trump bid is legal given the current highest bid.
 * Opening minimum is 6 tricks; overbids must have strictly higher tricks or
 * equal tricks with a strictly higher trump suit rank (♣ < ♦ < ♥ < ♠ < NT).
 */
export function isValidTrumpBid(
  candidate: { tricks: number; trump: TrumpSuit },
  highestBid: TrumpBid | null
): boolean {
  if (
    !Number.isInteger(candidate.tricks) ||
    candidate.tricks < MIN_TRUMP_BID ||
    candidate.tricks > CARDS_PER_HAND
  ) {
    return false;
  }
  if (!highestBid) {
    return true;
  }
  if (candidate.tricks > highestBid.tricks) {
    return true;
  }
  if (candidate.tricks === highestBid.tricks) {
    return TRUMP_RANK[candidate.trump] > TRUMP_RANK[highestBid.trump];
  }
  return false;
}

/**
 * Finds the next clockwise seat that has not passed in Phase 1,
 * or null if all seats have passed.
 */
export function getNextActiveAuctionSeat(
  current: Seat,
  passedSeats: readonly [boolean, boolean, boolean, boolean]
): Seat | null {
  for (let offset = 1; offset <= 4; offset++) {
    const candidate = ((current + offset) % 4) as Seat;
    if (!passedSeats[candidate]) {
      return candidate;
    }
  }
  return null;
}

/**
 * Returns the trick count forbidden to the final bidder in Phase 2
 * so that the sum of all 4 declared contracts is never 13.
 * Returns null if more than 1 seat still needs to bid, or if 13 - sum is outside 0..13.
 */
export function getForbiddenContractBid(
  bids: readonly [number | null, number | null, number | null, number | null]
): number | null {
  const nullCount = bids.filter((b) => b === null).length;
  if (nullCount !== 1) {
    return null;
  }
  const currentSum = bids.reduce<number>(
    (acc, val) => acc + (val ?? 0),
    0
  );
  const forbidden = CARDS_PER_HAND - currentSum;
  if (forbidden >= 0 && forbidden <= CARDS_PER_HAND) {
    return forbidden;
  }
  return null;
}

/**
 * Returns all valid Phase 2 contract trick declarations (0..13),
 * excluding the 13-sum forbidden bid for the 4th bidder.
 */
export function getValidContractBids(
  bids: readonly [number | null, number | null, number | null, number | null]
): number[] {
  const forbidden = getForbiddenContractBid(bids);
  const valid: number[] = [];
  for (let n = 0; n <= CARDS_PER_HAND; n++) {
    if (n !== forbidden) {
      valid.push(n);
    }
  }
  return valid;
}

/**
 * Returns all legal cards a player may play from their hand given the current trick.
 * Must follow the led suit if holding at least one card of that suit.
 */
export function getLegalCards(
  hand: readonly Card[],
  currentTrick: readonly TrickPlay[]
): Card[] {
  if (currentTrick.length === 0) {
    return [...hand];
  }
  const ledSuit = currentTrick[0].card.suit;
  const matchingSuit = hand.filter((c) => c.suit === ledSuit);
  return matchingSuit.length > 0 ? matchingSuit : [...hand];
}

/**
 * Determines the winning seat of a completed 4-card (or partial) trick.
 * If trump is a suit and at least one trump was played, highest trump wins.
 * Otherwise, highest card of the led suit wins.
 */
export function determineTrickWinner(
  plays: readonly TrickPlay[],
  trump: TrumpSuit
): Seat {
  if (plays.length === 0) {
    throw new Error("Cannot determine winner of an empty trick");
  }
  const ledSuit = plays[0].card.suit;
  let winner = plays[0];

  for (let i = 1; i < plays.length; i++) {
    const contender = plays[i];
    const winnerIsTrump = trump !== "NT" && winner.card.suit === trump;
    const contenderIsTrump = trump !== "NT" && contender.card.suit === trump;

    if (contenderIsTrump && !winnerIsTrump) {
      winner = contender;
    } else if (contenderIsTrump && winnerIsTrump) {
      if (contender.card.rank > winner.card.rank) {
        winner = contender;
      }
    } else if (!winnerIsTrump && contender.card.suit === ledSuit) {
      if (winner.card.suit !== ledSuit || contender.card.rank > winner.card.rank) {
        winner = contender;
      }
    }
  }

  return winner.seat;
}

/** Helper returning the 3 non-declarer seats in clockwise order from declarer's left. */
export function getContractOrder(declarer: Seat): Seat[] {
  return SEATS.slice(1).map((_, idx) => ((declarer + 1 + idx) % 4) as Seat);
}
