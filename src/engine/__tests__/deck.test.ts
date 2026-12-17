import { describe, expect, it } from "vitest";
import {
  createDeck,
  dealHands,
  formatCardLabel,
  shuffleDeck,
  sortHand,
} from "../deck";
import { Card } from "../types";

describe("deck utilities", () => {
  it("creates a standard 52-card deck with unique cards", () => {
    const deck = createDeck();
    expect(deck).toHaveLength(52);
    const ids = new Set(deck.map((c) => c.id));
    expect(ids.size).toBe(52);
  });

  it("shuffles deterministically with a seeded RNG and deals 13 cards per player", () => {
    let seed = 42;
    const rng = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    const deck = shuffleDeck(createDeck(), rng);
    const hands = dealHands(deck);
    expect(hands).toHaveLength(4);
    for (const hand of hands) {
      expect(hand).toHaveLength(13);
    }
    const allIds = new Set(hands.flat().map((c) => c.id));
    expect(allIds.size).toBe(52);
  });

  it("sorts a hand by alternating suit colors (spades, hearts, clubs, diamonds) and descending rank", () => {
    const cards: Card[] = [
      { id: "diamonds-2", suit: "diamonds", rank: 2 },
      { id: "spades-10", suit: "spades", rank: 10 },
      { id: "spades-14", suit: "spades", rank: 14 },
      { id: "clubs-13", suit: "clubs", rank: 13 },
      { id: "hearts-12", suit: "hearts", rank: 12 },
    ];
    const sorted = sortHand(cards);
    expect(sorted.map((c) => formatCardLabel(c))).toEqual([
      "A♠",
      "10♠",
      "Q♥",
      "K♣",
      "2♦",
    ]);
  });
});
