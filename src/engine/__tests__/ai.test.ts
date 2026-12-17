import { describe, expect, it } from "vitest";
import { chooseAuctionAction, chooseCardToPlay, chooseContractBid } from "../ai";
import {
  DEFAULT_SETTINGS,
  applyAuctionAction,
  applyCardPlay,
  applyContractBid,
  dealNewRound,
  resolveCompletedTrick,
  startNewMatch,
} from "../gameReducer";
import { CARDS_PER_HAND } from "../types";

function createSeededRng(seedValue: number) {
  let seed = seedValue >>> 0;
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

describe("AI simulation invariants", () => {
  it("completes 20 full 4-AI rounds obeying every Israeli Whist invariant", () => {
    const rng = createSeededRng(20261217);
    let state = startNewMatch({ ...DEFAULT_SETTINGS, matchLength: 0 }, rng);

    for (let round = 1; round <= 20; round++) {
      let guard = 0;
      while (state.phase !== "round_summary") {
        guard++;
        if (guard > 400) {
          throw new Error(`Infinite loop guard hit in round ${round}`);
        }

        if (state.phase === "trump_auction") {
          const action = chooseAuctionAction(state, state.currentTurn);
          state = applyAuctionAction(state, state.currentTurn, action);
        } else if (state.phase === "all_pass_redeal") {
          state = dealNewRound(state, { isRedeal: true, rng });
        } else if (state.phase === "contract_bidding") {
          const bid = chooseContractBid(state, state.currentTurn);
          state = applyContractBid(state, state.currentTurn, bid);
        } else if (state.phase === "playing") {
          const card = chooseCardToPlay(state, state.currentTurn);
          state = applyCardPlay(state, state.currentTurn, card.id);
        } else if (state.phase === "trick_complete") {
          state = resolveCompletedTrick(state);
        } else {
          throw new Error(`Unexpected phase ${state.phase}`);
        }
      }

      const summary = state.lastRoundEntry!;
      expect(summary.totalBids).not.toBe(CARDS_PER_HAND);
      expect(summary.tricksWon.reduce((a, b) => a + b, 0)).toBe(13);
      expect(state.hands.every((h) => h.length === 0)).toBe(true);
      expect(summary.roundScores.every((s) => Number.isFinite(s))).toBe(true);

      state = dealNewRound(state, { isRedeal: false, rng });
    }
  });
});
