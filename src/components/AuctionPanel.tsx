"use client";

import React, { useMemo, useState } from "react";
import { isValidTrumpBid } from "@/engine/rules";
import {
  AuctionAction,
  CARDS_PER_HAND,
  Language,
  MIN_TRUMP_BID,
  Seat,
  TRUMP_SUITS,
  TrumpBid,
  TrumpSuit,
} from "@/engine/types";
import { TRANSLATIONS } from "@/lib/i18n";
import { SuitIcon } from "./PlayingCard";

interface AuctionPanelProps {
  language: Language;
  currentTurn: Seat;
  highestBid: TrumpBid | null;
  passedSeats: readonly [boolean, boolean, boolean, boolean];
  onAction: (action: AuctionAction) => void;
}

const TRICK_OPTIONS = Array.from(
  { length: CARDS_PER_HAND - MIN_TRUMP_BID + 1 },
  (_, idx) => MIN_TRUMP_BID + idx
);

export function AuctionPanel({
  language,
  currentTurn,
  highestBid,
  passedSeats,
  onAction,
}: AuctionPanelProps) {
  const t = TRANSLATIONS[language];
  const isHumanTurn = currentTurn === 0 && !passedSeats[0];

  const firstValidBid = useMemo(() => {
    for (const tricks of TRICK_OPTIONS) {
      for (const trump of TRUMP_SUITS) {
        if (isValidTrumpBid({ tricks, trump }, highestBid)) {
          return { tricks, trump };
        }
      }
    }
    return { tricks: MIN_TRUMP_BID, trump: "clubs" as TrumpSuit };
  }, [highestBid]);

  const [selectedTricks, setSelectedTricks] = useState<number>(
    firstValidBid.tricks
  );
  const [selectedTrump, setSelectedTrump] = useState<TrumpSuit>(
    firstValidBid.trump
  );

  // Ensure selected combination stays valid when highestBid advances
  const effectiveTricks = useMemo(() => {
    const anyValidAtSelected = TRUMP_SUITS.some((suit) =>
      isValidTrumpBid({ tricks: selectedTricks, trump: suit }, highestBid)
    );
    return anyValidAtSelected ? selectedTricks : firstValidBid.tricks;
  }, [selectedTricks, highestBid, firstValidBid]);

  const effectiveTrump = useMemo(() => {
    if (
      isValidTrumpBid(
        { tricks: effectiveTricks, trump: selectedTrump },
        highestBid
      )
    ) {
      return selectedTrump;
    }
    return (
      TRUMP_SUITS.find((suit) =>
        isValidTrumpBid({ tricks: effectiveTricks, trump: suit }, highestBid)
      ) ?? firstValidBid.trump
    );
  }, [effectiveTricks, selectedTrump, highestBid, firstValidBid]);

  const canPlaceBid =
    isHumanTurn &&
    isValidTrumpBid(
      { tricks: effectiveTricks, trump: effectiveTrump },
      highestBid
    );

  return (
    <div
      dir={language === "he" ? "rtl" : "ltr"}
      className="w-full max-w-md mx-auto rounded-2xl bg-slate-950/90 border border-emerald-400/30 p-4 sm:p-5 shadow-2xl backdrop-blur-md animate-modal-pop"
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-emerald-300">
            {t.phaseAuctionTitle}
          </h2>
          <p className="text-xs text-slate-300 mt-0.5">{t.phaseAuctionDesc}</p>
        </div>

        <div className="px-2.5 py-1.5 rounded-xl bg-white/5 border border-white/10 text-end shrink-0">
          <div className="text-[10px] uppercase tracking-wider text-slate-400">
            {t.highestBidLabel}
          </div>
          {highestBid ? (
            <div className="flex items-center justify-end gap-1.5 text-sm font-bold text-white mt-0.5">
              <span>{t.players[highestBid.seat]}:</span>
              <span className="text-emerald-300">{highestBid.tricks}</span>
              <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-white/95">
                <SuitIcon suit={highestBid.trump} className="w-3.5 h-3.5" />
              </span>
            </div>
          ) : (
            <div className="text-xs font-semibold text-emerald-200/80 mt-0.5">
              {t.noBidYet}
            </div>
          )}
        </div>
      </div>

      {!isHumanTurn ? (
        <div className="py-4 text-center text-sm text-emerald-200 font-medium">
          {t.waitingFor(t.players[currentTurn])}
        </div>
      ) : (
        <div className="space-y-3">
          <div>
            <div className="text-xs font-semibold text-slate-300 mb-1.5">
              {t.selectTricks}
            </div>
            <div className="grid grid-cols-8 gap-1.5" dir="ltr">
              {TRICK_OPTIONS.map((num) => {
                const validForNum = TRUMP_SUITS.some((suit) =>
                  isValidTrumpBid({ tricks: num, trump: suit }, highestBid)
                );
                const selected = effectiveTricks === num;
                return (
                  <button
                    key={num}
                    type="button"
                    disabled={!validForNum}
                    onClick={() => setSelectedTricks(num)}
                    className={`py-1.5 rounded-lg text-sm font-bold transition-all ${
                      selected
                        ? "bg-emerald-400 text-slate-950 shadow-md"
                        : validForNum
                          ? "bg-white/10 text-white hover:bg-white/20"
                          : "bg-white/5 text-slate-600 cursor-not-allowed"
                    }`}
                  >
                    {num}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold text-slate-300 mb-1.5">
              {t.selectTrump}
            </div>
            <div className="grid grid-cols-5 gap-1.5" dir="ltr">
              {TRUMP_SUITS.map((suit) => {
                const valid = isValidTrumpBid(
                  { tricks: effectiveTricks, trump: suit },
                  highestBid
                );
                const selected = effectiveTrump === suit;
                return (
                  <button
                    key={suit}
                    type="button"
                    aria-label={t.trumpNames[suit]}
                    disabled={!valid}
                    onClick={() => setSelectedTrump(suit)}
                    className={`py-2 px-1 rounded-xl border flex flex-col items-center justify-center gap-0.5 transition-all ${
                      selected
                        ? "border-emerald-400 bg-emerald-400/20 ring-1 ring-emerald-400"
                        : valid
                          ? "border-white/15 bg-white/95 hover:bg-white"
                          : "border-white/5 bg-white/15 opacity-35 cursor-not-allowed"
                    }`}
                  >
                    <SuitIcon
                      suit={suit}
                      className={`w-4 h-4 ${
                        suit === "NT" ? "text-xs font-black !text-sky-600" : ""
                      }`}
                    />
                    <span
                      className={`text-[10px] font-bold ${
                        selected && suit !== "NT"
                          ? "text-emerald-200"
                          : suit === "NT"
                            ? selected
                              ? "text-sky-300"
                              : "text-sky-700"
                            : "text-slate-700"
                      }`}
                    >
                      {t.trumpShort[suit]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2.5 pt-1">
            <button
              type="button"
              disabled={!canPlaceBid}
              onClick={() =>
                onAction({
                  type: "bid",
                  tricks: effectiveTricks,
                  trump: effectiveTrump,
                })
              }
              className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-400 hover:bg-emerald-300 disabled:opacity-40 text-slate-950 font-bold text-sm transition-colors cursor-pointer"
            >
              {t.placeBid} ({effectiveTricks} {t.trumpShort[effectiveTrump]})
            </button>
            <button
              type="button"
              onClick={() => onAction({ type: "pass" })}
              className="py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-slate-100 font-semibold text-sm border border-white/15 transition-colors cursor-pointer"
            >
              {t.passLabel}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
