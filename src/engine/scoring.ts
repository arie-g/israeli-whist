import { CARDS_PER_HAND, ContractType } from "./types";

/**
 * Calculates a single player's round score according to Israeli Whist rules:
 * - Normal bid (>= 1):
 *   - Exact match: bid^2 + 10
 *   - Missed: -10 * |tricksWon - bid|
 * - Zero bid (0):
 *   - Exact match (0 tricks): +50 if Under (totalBids < 13), +25 if Over (totalBids > 13)
 *   - Failed (>= 1 trick): -50 + 10 * (tricksWon - 1)
 */
export function calculatePlayerScore(
  bid: number,
  tricksWon: number,
  totalBids: number
): number {
  if (totalBids === CARDS_PER_HAND) {
    throw new Error("Total bids in Israeli Whist cannot equal 13");
  }

  if (bid === 0) {
    if (tricksWon === 0) {
      return totalBids < CARDS_PER_HAND ? 50 : 25;
    }
    return -50 + 10 * (tricksWon - 1);
  }

  if (tricksWon === bid) {
    return bid * bid + 10;
  }

  return -10 * Math.abs(tricksWon - bid);
}

export interface RoundScoreResult {
  totalBids: number;
  contractType: ContractType;
  scores: [number, number, number, number];
}

/**
 * Computes round scores for all 4 seats and determines whether the round was Under or Over.
 */
export function scoreRound(
  bids: readonly [number, number, number, number],
  tricksWon: readonly [number, number, number, number]
): RoundScoreResult {
  const totalBids = bids[0] + bids[1] + bids[2] + bids[3];
  if (totalBids === CARDS_PER_HAND) {
    throw new Error("Invalid round: sum of all bids cannot equal 13");
  }
  const totalTricks =
    tricksWon[0] + tricksWon[1] + tricksWon[2] + tricksWon[3];
  if (totalTricks !== CARDS_PER_HAND) {
    throw new Error(
      `Invalid round: sum of tricks won must be 13, got ${totalTricks}`
    );
  }

  const contractType: ContractType =
    totalBids < CARDS_PER_HAND ? "under" : "over";

  const scores: [number, number, number, number] = [
    calculatePlayerScore(bids[0], tricksWon[0], totalBids),
    calculatePlayerScore(bids[1], tricksWon[1], totalBids),
    calculatePlayerScore(bids[2], tricksWon[2], totalBids),
    calculatePlayerScore(bids[3], tricksWon[3], totalBids),
  ];

  return { totalBids, contractType, scores };
}
