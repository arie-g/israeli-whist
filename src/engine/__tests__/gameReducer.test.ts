import { describe, expect, it } from "vitest";
import {
  DEFAULT_SETTINGS,
  applyAuctionAction,
  applyCardPlay,
  applyContractBid,
  dealNewRound,
  resolveCompletedTrick,
  startNewMatch,
} from "../gameReducer";
import { getLegalCards } from "../rules";

describe("gameReducer state machine", () => {
  it("defaults language to Hebrew", () => {
    expect(DEFAULT_SETTINGS.language).toBe("he");
  });

  it("handles all-pass redeal without incrementing roundNumber", () => {
    let state = startNewMatch(DEFAULT_SETTINGS);
    expect(state.roundNumber).toBe(1);
    expect(state.currentTurn).toBe(0);

    state = applyAuctionAction(state, 0, { type: "pass" });
    state = applyAuctionAction(state, 1, { type: "pass" });
    state = applyAuctionAction(state, 2, { type: "pass" });
    state = applyAuctionAction(state, 3, { type: "pass" });

    expect(state.phase).toBe("all_pass_redeal");

    const redealt = dealNewRound(state, { isRedeal: true });
    expect(redealt.phase).toBe("trump_auction");
    expect(redealt.roundNumber).toBe(1);
    expect(redealt.redealCount).toBe(1);
  });

  it("transitions smoothly from Phase 1 -> Phase 2 -> Phase 3 -> Round Summary", () => {
    let state = startNewMatch({ ...DEFAULT_SETTINGS, matchLength: 4 });

    // Seat 0 bids 6 spades, others pass
    state = applyAuctionAction(state, 0, {
      type: "bid",
      tricks: 6,
      trump: "spades",
    });
    state = applyAuctionAction(state, 1, { type: "pass" });
    state = applyAuctionAction(state, 2, { type: "pass" });
    state = applyAuctionAction(state, 3, { type: "pass" });

    expect(state.phase).toBe("contract_bidding");
    expect(state.declarer).toBe(0);
    expect(state.trump).toBe("spades");
    expect(state.bids[0]).toBe(6);
    expect(state.currentTurn).toBe(1);

    // Seat 1 bids 3, Seat 2 bids 2 -> sum = 11, Seat 3 cannot bid 2
    state = applyContractBid(state, 1, 3);
    state = applyContractBid(state, 2, 2);
    expect(() => applyContractBid(state, 3, 2)).toThrow();

    state = applyContractBid(state, 3, 1);
    expect(state.phase).toBe("playing");
    expect(state.currentTurn).toBe(0); // Declarer leads first trick

    // Play 13 tricks picking the first legal card each turn
    for (let trick = 1; trick <= 13; trick++) {
      for (let play = 0; play < 4; play++) {
        const seat = state.currentTurn;
        const legal = getLegalCards(state.hands[seat], state.currentTrick);
        state = applyCardPlay(state, seat, legal[0].id);
      }
      expect(state.phase).toBe("trick_complete");
      state = resolveCompletedTrick(state);
    }

    expect(state.phase).toBe("round_summary");
    expect(state.history).toHaveLength(1);
    const totalTricks = state.tricksWon.reduce((a, b) => a + b, 0);
    expect(totalTricks).toBe(13);
  });

  it("terminates immediately on 13 NT auction bid", () => {
    let state = startNewMatch(DEFAULT_SETTINGS);
    state = applyAuctionAction(state, 0, {
      type: "bid",
      tricks: 13,
      trump: "NT",
    });
    expect(state.phase).toBe("contract_bidding");
    expect(state.declarer).toBe(0);
    expect(state.trump).toBe("NT");
  });
});
