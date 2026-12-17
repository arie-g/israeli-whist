import { describe, expect, it } from "vitest";
import {
  determineTrickWinner,
  getForbiddenContractBid,
  getLegalCards,
  getNextActiveAuctionSeat,
  getValidContractBids,
  isValidTrumpBid,
} from "../rules";
import { Card, TrickPlay } from "../types";

describe("Israeli Whist rules", () => {
  describe("Phase 1 trump auction validation", () => {
    it("enforces minimum bid of 6 tricks", () => {
      expect(isValidTrumpBid({ tricks: 5, trump: "NT" }, null)).toBe(false);
      expect(isValidTrumpBid({ tricks: 6, trump: "clubs" }, null)).toBe(true);
      expect(isValidTrumpBid({ tricks: 14, trump: "spades" }, null)).toBe(false);
    });

    it("enforces suit rank hierarchy (clubs < diamonds < hearts < spades < NT)", () => {
      const highest = { seat: 0 as const, tricks: 6, trump: "hearts" as const };
      expect(isValidTrumpBid({ tricks: 6, trump: "clubs" }, highest)).toBe(false);
      expect(isValidTrumpBid({ tricks: 6, trump: "diamonds" }, highest)).toBe(false);
      expect(isValidTrumpBid({ tricks: 6, trump: "hearts" }, highest)).toBe(false);
      expect(isValidTrumpBid({ tricks: 6, trump: "spades" }, highest)).toBe(true);
      expect(isValidTrumpBid({ tricks: 6, trump: "NT" }, highest)).toBe(true);
      expect(isValidTrumpBid({ tricks: 7, trump: "clubs" }, highest)).toBe(true);
    });

    it("skips seats that have already passed", () => {
      expect(
        getNextActiveAuctionSeat(0, [false, true, false, true])
      ).toBe(2);
      expect(
        getNextActiveAuctionSeat(0, [true, true, true, true])
      ).toBeNull();
    });
  });

  describe("Phase 2 13-sum restriction", () => {
    it("returns null when more than one seat remains to bid", () => {
      expect(getForbiddenContractBid([6, 3, null, null])).toBeNull();
    });

    it("forbids exact complement of 13 for the 4th bidder", () => {
      // Sum so far is 6 + 3 + 2 = 11 -> forbidden = 2
      expect(getForbiddenContractBid([6, 3, 2, null])).toBe(2);
      const valid = getValidContractBids([6, 3, 2, null]);
      expect(valid).not.toContain(2);
      expect(valid).toHaveLength(13);
    });

    it("allows all 0..13 when sum already exceeds 13", () => {
      expect(getForbiddenContractBid([7, 4, 4, null])).toBeNull();
      expect(getValidContractBids([7, 4, 4, null])).toHaveLength(14);
    });

    it("forbids 0 when the first 3 bids already sum to 13", () => {
      expect(getForbiddenContractBid([6, 4, 3, null])).toBe(0);
      expect(getValidContractBids([6, 4, 3, null])).not.toContain(0);
    });
  });

  describe("Phase 3 legal card & trick resolution", () => {
    it("must follow led suit when able, otherwise any card is legal", () => {
      const hand: Card[] = [
        { id: "hearts-14", suit: "hearts", rank: 14 },
        { id: "hearts-5", suit: "hearts", rank: 5 },
        { id: "spades-13", suit: "spades", rank: 13 },
      ];

      const ledHearts: TrickPlay[] = [
        { seat: 1, card: { id: "hearts-10", suit: "hearts", rank: 10 } },
      ];
      expect(getLegalCards(hand, ledHearts).map((c) => c.id)).toEqual([
        "hearts-14",
        "hearts-5",
      ]);

      const ledClubs: TrickPlay[] = [
        { seat: 1, card: { id: "clubs-10", suit: "clubs", rank: 10 } },
      ];
      expect(getLegalCards(hand, ledClubs)).toHaveLength(3);
    });

    it("determines trick winner with trump vs non-trump and NT", () => {
      const plays: TrickPlay[] = [
        { seat: 0, card: { id: "hearts-14", suit: "hearts", rank: 14 } },
        { seat: 1, card: { id: "hearts-13", suit: "hearts", rank: 13 } },
        { seat: 2, card: { id: "spades-2", suit: "spades", rank: 2 } },
        { seat: 3, card: { id: "clubs-14", suit: "clubs", rank: 14 } },
      ];
      // With spades trump, 2 of spades beats Ace of hearts
      expect(determineTrickWinner(plays, "spades")).toBe(2);
      // In NT or clubs trump: in NT Ace of hearts wins; in clubs trump Ace of clubs wins
      expect(determineTrickWinner(plays, "NT")).toBe(0);
      expect(determineTrickWinner(plays, "clubs")).toBe(3);
    });
  });
});
