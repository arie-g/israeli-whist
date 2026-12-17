"use client";

import React from "react";
import { Crown } from "lucide-react";
import { Language, Seat } from "@/engine/types";
import { TRANSLATIONS } from "@/lib/i18n";

const SEAT_COLORS: Record<Seat, string> = {
  0: "bg-emerald-400 text-slate-950",
  1: "bg-sky-500 text-slate-950",
  2: "bg-rose-500 text-white",
  3: "bg-violet-500 text-white",
};

interface PlayerBadgeProps {
  seat: Seat;
  language: Language;
  score: number;
  bid: number | null;
  tricksWon: number;
  isCurrentTurn: boolean;
  isDealer: boolean;
  isDeclarer: boolean;
  isPassedInAuction?: boolean;
  speechBubble?: string | null;
  showContractProgress: boolean;
  compact?: boolean;
}

export function PlayerBadge({
  seat,
  language,
  score,
  bid,
  tricksWon,
  isCurrentTurn,
  isDealer,
  isDeclarer,
  isPassedInAuction = false,
  speechBubble,
  showContractProgress,
  compact = false,
}: PlayerBadgeProps) {
  const t = TRANSLATIONS[language];
  const name = t.players[seat];
  const initial = name.charAt(0);

  let progressStyle = "bg-slate-800/80 text-slate-200 border-white/10";
  if (showContractProgress && bid !== null) {
    if (tricksWon === bid) {
      progressStyle = "bg-emerald-600/90 text-white border-emerald-300/40";
    } else if (tricksWon > bid) {
      progressStyle = "bg-rose-600/90 text-white border-rose-300/40";
    }
  }

  return (
    <div className="relative flex flex-col items-center gap-1 select-none">
      {speechBubble && (
        <div className="mb-0.5 px-2.5 py-0.5 rounded-full text-xs font-bold tracking-wide bg-white text-slate-950 shadow-md animate-card-enter">
          {speechBubble === "PASS" ? t.passLabel : speechBubble}
        </div>
      )}

      <div
        className={`flex items-center gap-2.5 px-3 py-1.5 rounded-2xl border backdrop-blur-md transition-all ${
          isCurrentTurn
            ? "bg-slate-900/95 border-emerald-400 turn-ring"
            : isPassedInAuction
              ? "bg-slate-950/60 border-white/10 opacity-70"
              : "bg-slate-950/80 border-white/15"
        }`}
      >
        <div className="relative">
          <div
            className={`flex items-center justify-center font-bold rounded-full ${
              compact ? "w-7 h-7 text-xs" : "w-8 h-8 text-sm"
            } ${SEAT_COLORS[seat]}`}
          >
            {initial}
          </div>
          {isDealer && (
            <span
              title="Dealer"
              className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-white text-slate-950 text-[10px] font-black flex items-center justify-center border border-slate-950"
            >
              {t.dealerChip}
            </span>
          )}
        </div>

        <div className="flex flex-col leading-tight">
          <div className="flex items-center gap-1.5">
            <span className="text-xs sm:text-sm font-semibold text-white">
              {name}
            </span>
            {isDeclarer && (
              <Crown
                className="w-3.5 h-3.5 text-emerald-300 shrink-0"
                aria-label={t.declarerTitle}
              />
            )}
          </div>
          <span className="text-[11px] font-medium text-emerald-200/90 tabular-nums">
            {score > 0 ? `+${score}` : score} pts
          </span>
        </div>

        {bid !== null && (
          <div
            className={`ml-1 px-2 py-0.5 rounded-lg border text-xs font-bold tabular-nums ${progressStyle}`}
          >
            {showContractProgress ? `${tricksWon}/${bid}` : bid}
          </div>
        )}
      </div>
    </div>
  );
}
