"use client";

import React from "react";
import { RotateCcw, Settings, Trophy } from "lucide-react";
import { Language, RoundHistoryEntry, SEATS } from "@/engine/types";
import { TRANSLATIONS } from "@/lib/i18n";

interface MatchOverModalProps {
  language: Language;
  cumulativeScores: readonly [number, number, number, number];
  lastRoundEntry: RoundHistoryEntry | null;
  onPlayAgain: () => void;
  onBackToSetup: () => void;
}

export function MatchOverModal({
  language,
  cumulativeScores,
  lastRoundEntry,
  onPlayAgain,
  onBackToSetup,
}: MatchOverModalProps) {
  const t = TRANSLATIONS[language];
  const isRtl = language === "he";

  const standings = [...SEATS]
    .map((seat) => ({
      seat,
      name: t.players[seat],
      score: cumulativeScores[seat],
      lastDelta: lastRoundEntry ? lastRoundEntry.roundScores[seat] : 0,
    }))
    .sort((a, b) => b.score - a.score);

  const winner = standings[0];

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      role="dialog"
      aria-modal="true"
      aria-label={t.modals.matchOverTitle}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
    >
      <div className="w-full max-w-md rounded-3xl bg-slate-950 border border-emerald-400/40 shadow-2xl p-6 animate-modal-pop">
        <div className="flex flex-col items-center text-center mb-5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-400/20 border border-emerald-400/40 flex items-center justify-center mb-3">
            <Trophy className="w-6 h-6 text-emerald-300" />
          </div>
          <h2 className="text-xl font-extrabold text-white">
            {t.modals.matchOverTitle}
          </h2>
          <p className="text-sm font-semibold text-emerald-300 mt-1">
            {t.modals.winnerBanner(winner.name, winner.score)}
          </p>
        </div>

        <div className="space-y-2 mb-6">
          {standings.map((row, idx) => (
            <div
              key={row.seat}
              className={`flex items-center justify-between px-4 py-3 rounded-2xl border ${
                idx === 0
                  ? "bg-emerald-400/15 border-emerald-400/40"
                  : "bg-white/5 border-white/10"
              }`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={`w-6 h-6 rounded-full text-xs font-black flex items-center justify-center ${
                    idx === 0
                      ? "bg-emerald-400 text-slate-950"
                      : "bg-white/10 text-slate-300"
                  }`}
                >
                  {idx + 1}
                </span>
                <span className="font-bold text-white text-sm">{row.name}</span>
              </div>
              <div className="text-end">
                <div className="font-extrabold text-emerald-200 text-sm tabular-nums">
                  {row.score > 0 ? `+${row.score}` : row.score} pts
                </div>
                {lastRoundEntry && (
                  <div className="text-[11px] text-slate-400 tabular-nums">
                    ({row.lastDelta > 0 ? `+${row.lastDelta}` : row.lastDelta})
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={onPlayAgain}
            className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-sm transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            {t.modals.playAgain}
          </button>
          <button
            type="button"
            onClick={onBackToSetup}
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm border border-white/15 transition-colors cursor-pointer"
          >
            <Settings className="w-4 h-4" />
            {t.modals.backToSetup}
          </button>
        </div>
      </div>
    </div>
  );
}
