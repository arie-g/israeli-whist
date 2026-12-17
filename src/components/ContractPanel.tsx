"use client";

import React from "react";
import { Lock } from "lucide-react";
import { getForbiddenContractBid } from "@/engine/rules";
import {
  CARDS_PER_HAND,
  Language,
  SEATS,
  Seat,
  TrumpSuit,
} from "@/engine/types";
import { TRANSLATIONS } from "@/lib/i18n";
import { SuitIcon } from "./PlayingCard";

interface ContractPanelProps {
  language: Language;
  currentTurn: Seat;
  declarer: Seat;
  trump: TrumpSuit;
  bids: readonly [number | null, number | null, number | null, number | null];
  onDeclare: (tricks: number) => void;
}

const CONTRACT_NUMBERS = Array.from(
  { length: CARDS_PER_HAND + 1 },
  (_, i) => i
);

export function ContractPanel({
  language,
  currentTurn,
  declarer,
  trump,
  bids,
  onDeclare,
}: ContractPanelProps) {
  const t = TRANSLATIONS[language];
  const isHumanTurn = currentTurn === 0;
  const forbidden = getForbiddenContractBid(bids);
  const currentSum = bids.reduce<number>((sum, val) => sum + (val ?? 0), 0);

  return (
    <div
      dir={language === "he" ? "rtl" : "ltr"}
      className="w-full max-w-md mx-auto rounded-2xl bg-slate-950/90 border border-emerald-400/30 p-4 sm:p-5 shadow-2xl backdrop-blur-md animate-modal-pop"
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-emerald-300">
            {t.phaseContractTitle}
          </h2>
          <p className="text-xs text-slate-300 mt-0.5">{t.phaseContractDesc}</p>
        </div>

        <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/10 border border-white/15 shrink-0">
          <span className="text-xs text-slate-300">{t.trumpLabel}:</span>
          <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-white/95">
            <SuitIcon suit={trump} className="w-3.5 h-3.5" />
          </span>
          <span className="text-xs font-bold text-emerald-300">
            {t.trumpShort[trump]}
          </span>
        </div>
      </div>

      {/* Live declaration chips for all 4 players */}
      <div className="grid grid-cols-4 gap-1.5 mb-3">
        {SEATS.map((seat) => {
          const val = bids[seat];
          const isActive = seat === currentTurn;
          const isDec = seat === declarer;
          return (
            <div
              key={seat}
              className={`rounded-xl px-2 py-1.5 border text-center ${
                isActive
                  ? "border-emerald-400 bg-emerald-400/15"
                  : "border-white/10 bg-white/5"
              }`}
            >
              <div className="text-[11px] font-medium text-slate-300 truncate">
                {t.players[seat]}
              </div>
              <div className="text-sm font-bold text-white mt-0.5">
                {val !== null ? val : "—"}
              </div>
              {isDec && (
                <div className="text-[9px] font-semibold text-emerald-300">
                  {t.declarerTitle}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between text-xs text-slate-300 mb-3 px-1">
        <span>
          {t.totalBidsLabel}:{" "}
          <strong className="text-emerald-300">{currentSum}</strong> / 13
        </span>
      </div>

      {!isHumanTurn ? (
        <div className="py-3 text-center text-sm text-emerald-200 font-medium">
          {t.waitingFor(t.players[currentTurn])}
        </div>
      ) : (
        <div className="space-y-2.5">
          {forbidden !== null && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-rose-500/15 border border-rose-400/35 text-xs text-rose-200">
              <Lock className="w-3.5 h-3.5 shrink-0 text-rose-300" />
              <span>{t.lastBidderWarning(forbidden)}</span>
            </div>
          )}

          <div className="grid grid-cols-7 gap-1.5" dir="ltr">
            {CONTRACT_NUMBERS.map((num) => {
              const isForbidden = forbidden === num;
              return (
                <button
                  key={num}
                  type="button"
                  disabled={isForbidden}
                  aria-label={`${t.declareContract} ${num}`}
                  onClick={() => onDeclare(num)}
                  className={`py-2 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-0.5 ${
                    isForbidden
                      ? "bg-rose-950/50 text-rose-400/50 border border-rose-500/20 cursor-not-allowed line-through"
                      : "bg-white/10 hover:bg-emerald-400 hover:text-slate-950 text-white border border-white/15 cursor-pointer"
                  }`}
                >
                  {num}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
