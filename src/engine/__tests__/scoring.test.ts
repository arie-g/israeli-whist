import { describe, expect, it } from "vitest";
import { calculatePlayerScore, scoreRound } from "../scoring";

describe("Israeli Whist scoring", () => {
  it("calculates exact normal bids as bid^2 + 10", () => {
    expect(calculatePlayerScore(1, 1, 10)).toBe(11);
    expect(calculatePlayerScore(3, 3, 10)).toBe(19); // 3^2 + 10 = 19
    expect(calculatePlayerScore(6, 6, 14)).toBe(46); // 6^2 + 10 = 46
    expect(calculatePlayerScore(13, 13, 14)).toBe(179);
  });

  it("penalizes missed normal bids by -10 per trick of difference", () => {
    expect(calculatePlayerScore(3, 4, 10)).toBe(-10);
    expect(calculatePlayerScore(3, 2, 10)).toBe(-10);
    expect(calculatePlayerScore(6, 3, 14)).toBe(-30);
    expect(calculatePlayerScore(2, 5, 14)).toBe(-30);
  });

  it("scores successful zero bids as +50 in Under and +25 in Over", () => {
    expect(calculatePlayerScore(0, 0, 12)).toBe(50); // Under (< 13)
    expect(calculatePlayerScore(0, 0, 14)).toBe(25); // Over (> 13)
  });

  it("scores failed zero bids as -50 for 1st trick and +10 back per extra trick", () => {
    expect(calculatePlayerScore(0, 1, 12)).toBe(-50);
    expect(calculatePlayerScore(0, 2, 12)).toBe(-40);
    expect(calculatePlayerScore(0, 3, 14)).toBe(-30);
  });

  it("throws if totalBids equals 13", () => {
    expect(() => scoreRound([6, 3, 2, 2], [6, 3, 2, 2])).toThrow();
  });

  it("scores a full Under round accurately", () => {
    // Total bids = 6 + 3 + 2 + 0 = 11 (Under)
    const res = scoreRound([6, 3, 2, 0], [6, 4, 3, 0]);
    expect(res.totalBids).toBe(11);
    expect(res.contractType).toBe("under");
    expect(res.scores).toEqual([46, -10, -10, 50]);
  });
});
