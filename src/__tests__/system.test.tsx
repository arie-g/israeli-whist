import React from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { WhistGame } from "@/components/WhistGame";
import { DEFAULT_SETTINGS, startNewMatch } from "@/engine";
import { saveGameState } from "@/lib/storage";

function advanceTimers(ms = 200) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

describe("Israeli Whist system tests", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("renders setup screen in Hebrew RTL by default, toggles to English LTR and back, and starts a 4-round Fast match", () => {
    render(<WhistGame />);

    expect(screen.getByText("ויסט ישראלי")).toBeInTheDocument();
    const initialRoot = screen.getByText("ויסט ישראלי").closest("[dir]");
    expect(initialRoot).toHaveAttribute("dir", "rtl");
    expect(document.documentElement.lang).toBe("he");
    expect(document.documentElement.dir).toBe("rtl");

    // Toggle to English
    fireEvent.click(screen.getByRole("button", { name: "English" }));
    expect(screen.getByText("Israeli Whist")).toBeInTheDocument();
    const enRoot = screen.getByText("Israeli Whist").closest("[dir]");
    expect(enRoot).toHaveAttribute("dir", "ltr");
    expect(document.documentElement.lang).toBe("en");
    expect(document.documentElement.dir).toBe("ltr");

    // Toggle back to Hebrew
    fireEvent.click(screen.getByRole("button", { name: "עברית" }));
    expect(screen.getByText("ויסט ישראלי")).toBeInTheDocument();

    // Select 4 Rounds and Fast speed, then start
    fireEvent.click(screen.getByRole("button", { name: "4 סיבובים" }));
    fireEvent.click(screen.getByRole("button", { name: "מהירה" }));
    fireEvent.click(
      screen.getByRole("button", { name: /חלק קלפים והתחל/i })
    );

    expect(screen.getByText("סיבוב 1/4")).toBeInTheDocument();
    expect(screen.getByText("שלב 1: מכרז השליט")).toBeInTheDocument();
    expect(screen.getByLabelText("Your hand").children).toHaveLength(13);
  });

  it("enforces Phase 1 auction overbids and transitions to Phase 2 contract bidding", () => {
    render(<WhistGame />);
    fireEvent.click(screen.getByRole("button", { name: "מהירה" }));
    fireEvent.click(
      screen.getByRole("button", { name: /חלק קלפים והתחל/i })
    );

    // Human speaks first in Round 1: bid 6 Spades
    fireEvent.click(screen.getByRole("button", { name: "עלה ♠" }));
    fireEvent.click(screen.getByRole("button", { name: /אשר הכרזה \(6 ♠\)/i }));

    // Advance AI turns until Phase 2 starts (or if an AI outbids, respond until Phase 2)
    for (let i = 0; i < 20; i++) {
      if (screen.queryByText("שלב 2: הצהרת לקיחות")) break;
      const passBtn = screen.queryByRole("button", { name: "פאס" });
      if (passBtn) {
        fireEvent.click(passBtn);
      }
      advanceTimers(200);
    }

    expect(screen.getByText("שלב 2: הצהרת לקיחות")).toBeInTheDocument();
  });

  it("enforces 13-sum restriction when human is the 4th contract bidder", () => {
    // Seed a deterministic state directly in Phase 2 where human (Seat 0) is last bidder
    // and seats 1, 2, 3 already bid 6, 3, 2 (sum = 11 -> forbidden = 2)
    const base = startNewMatch({ ...DEFAULT_SETTINGS, speed: "fast" });
    const phase2State = {
      ...base,
      phase: "contract_bidding" as const,
      declarer: 1 as const,
      trump: "hearts" as const,
      highestBid: { seat: 1 as const, tricks: 6, trump: "hearts" as const },
      bids: [null, 6, 3, 2] as [number | null, number | null, number | null, number | null],
      contractOrder: [2 as const, 3 as const, 0 as const],
      contractStep: 2,
      currentTurn: 0 as const,
    };
    saveGameState(phase2State);

    render(<WhistGame />);
    const resumeBtn = screen.getByRole("button", {
      name: /המשך משחק שמור/i,
    });
    fireEvent.click(resumeBtn);

    expect(
      screen.getByText(/חוק המכריז האחרון: המספר 2 חסום/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "הצהר לקיחות 2" })
    ).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "הצהר לקיחות 1" })
    ).toBeEnabled();

    fireEvent.click(screen.getByRole("button", { name: "הצהר לקיחות 1" }));
    // Total bids = 6 + 3 + 2 + 1 = 12 -> אנדר (12/13)
    expect(screen.getByText(/אנדר \(12\/13\)/i)).toBeInTheDocument();
  });

  it("plays a complete 13-trick round, opens Round Summary, and advances to Round 2", () => {
    render(<WhistGame />);
    fireEvent.click(screen.getByRole("button", { name: "4 סיבובים" }));
    fireEvent.click(screen.getByRole("button", { name: "מהירה" }));
    fireEvent.click(
      screen.getByRole("button", { name: /חלק קלפים והתחל/i })
    );

    let safety = 0;
    while (!screen.queryByRole("dialog", { name: /סיכום סיבוב 1/i })) {
      safety++;
      if (safety > 300) {
        throw new Error("Timed out waiting for Round 1 Summary");
      }

      // If human needs to act in Phase 1 auction, bid 6 Clubs once or pass
      const passBtn = screen.queryByRole("button", { name: "פאס" });
      if (passBtn) {
        const bidBtn = screen.queryByRole("button", { name: /אשר הכרזה/i });
        if (bidBtn && screen.queryByText("פתיחה (מינימום 6)")) {
          fireEvent.click(bidBtn);
        } else {
          fireEvent.click(passBtn);
        }
        advanceTimers(200);
        continue;
      }

      // If human needs to declare in Phase 2 contract bidding, click first enabled contract button
      const declareBtns = screen.queryAllByRole("button", {
        name: /^הצהר לקיחות \d+$/,
      });
      if (declareBtns.length > 0) {
        const enabledDeclare = declareBtns.find(
          (btn) => !(btn as HTMLButtonElement).disabled
        );
        if (enabledDeclare) {
          fireEvent.click(enabledDeclare);
          advanceTimers(200);
          continue;
        }
      }

      // If human needs to play a card in Phase 3, verify hand & click first legal card
      if (screen.queryByText("תורך")) {
        const handContainer = screen.getByLabelText("Your hand");
        const cards = within(handContainer).getAllByRole("button");
        const enabledCard = cards.find(
          (btn) => !(btn as HTMLButtonElement).disabled
        );
        expect(enabledCard).toBeDefined();
        fireEvent.click(enabledCard!);
        advanceTimers(200);
        continue;
      }

      advanceTimers(350);
    }

    const summaryDialog = screen.getByRole("dialog", {
      name: /סיכום סיבוב 1/i,
    });
    expect(summaryDialog).toBeInTheDocument();

    // Advance to Round 2
    fireEvent.click(
      within(summaryDialog).getByRole("button", { name: /חלק סיבוב הבא/i })
    );
    expect(screen.getByText("סיבוב 2/4")).toBeInTheDocument();

    // Verify Scoreboard & Rules modals open and close cleanly
    fireEvent.click(screen.getByRole("button", { name: /לוח ניקוד/i }));
    const scoreboard = screen.getByRole("dialog", {
      name: /טבלת ניקוד מצטברת/i,
    });
    expect(scoreboard).toBeInTheDocument();
    expect(within(scoreboard).getByText("#1")).toBeInTheDocument();
    fireEvent.click(within(scoreboard).getByRole("button", { name: "סגור" }));
    expect(
      screen.queryByRole("dialog", { name: /טבלת ניקוד מצטברת/i })
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /חוקים/i }));
    const rules = screen.getByRole("dialog", {
      name: /ויסט ישראלי — חוקים וניקוד/i,
    });
    expect(rules).toBeInTheDocument();
    fireEvent.click(within(rules).getByRole("button", { name: "סגור" }));
    expect(
      screen.queryByRole("dialog", {
        name: /ויסט ישראלי — חוקים וניקוד/i,
      })
    ).not.toBeInTheDocument();
  });
});
