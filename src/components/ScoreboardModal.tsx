"use client";

import React from "react";
import { X } from "lucide-react";
import { Language, RoundHistoryEntry, SEATS } from "@/engine/types";
import { TRANSLATIONS } from "@/lib/i18n";
import { SuitIcon } from "./PlayingCard";

interface ScoreboardModalProps {
  language: Language;
  history: readonly RoundHistoryEntry[];
  cumulativeScores: readonly [number, number, number, number];
  onClose: () => void;
}

export function ScoreboardModal({
  language,
  history,
  cumulativeScores,
  onClose,
}: ScoreboardModalProps) {
  const t = TRANSLATIONS[language];
  const isRtl = language === "he";

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      role="dialog"
      aria-modal="true"
      aria-label={t.modals.scoreboardTitle}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
    >
      <div className="w-full max-w-2xl max-h-[85vh] flex flex-col rounded-3xl bg-slate-950 border border-emerald-400/30 shadow-2xl p-5 sm:p-6 animate-modal-pop">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-extrabold text-white">
            {t.modals.scoreboardTitle}
          </h2>
          <button
            type="button"
            aria-label={t.modals.close}
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Cumulative Totals Strip */}
        <div className="grid grid-cols-4 gap-2 mb-4">
          {SEATS.map((seat) => (
            <div
              key={seat}
              className="rounded-2xl bg-white/5 border border-white/10 p-3 text-center"
            >
              <div className="text-xs text-slate-300 font-medium">
                {t.players[seat]}
              </div>
              <div className="text-lg font-extrabold text-emerald-300 tabular-nums mt-0.5">
                {cumulativeScores[seat] > 0
                  ? `+${cumulativeScores[seat]}`
                  : cumulativeScores[seat]}
              </div>
            </div>
          ))}
        </div>

        <div className="overflow-auto rounded-2xl border border-white/10 flex-1">
          {history.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-400">
              {t.modals.noRoundsYet}
            </div>
          ) : (
            <table className="w-full text-xs sm:text-sm">
              <thead className="bg-white/5 text-slate-300 sticky top-0">
                <tr>
                  <th className="py-2.5 px-3 text-start">{t.roundLabel}</th>
                  <th className="py-2.5 px-2 text-center">{t.trumpLabel}</th>
                  {SEATS.map((seat) => (
                    <th key={seat} className="py-2.5 px-2 text-center">
                      {t.players[seat]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {history.map((entry) => (
                  <tr key={entry.roundNumber}>
                    <td className="py-2 px-3 font-bold text-slate-200">
                      #{entry.roundNumber}{" "}
                      <span className="text-[10px] text-slate-400">
                        ({entry.totalBids}/13)
                      </span>
                    </td>
                    <td className="py-2 px-2 text-center">
                      <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-white/95">
                        <SuitIcon suit={entry.trump} className="w-3.5 h-3.5" />
                      </span>
                    </td>
                    {SEATS.map((seat) => {
                      const delta = entry.roundScores[seat];
                      return (
                        <td
                          key={seat}
                          className="py-2 px-2 text-center tabular-nums"
                        >
                          <div className="text-[11px] text-slate-400">
                            {entry.tricksWon[seat]}/{entry.bids[seat]}
                          </div>
                          <div
                            className={`font-bold ${
                              delta >= 0 ? "text-emerald-300" : "text-rose-400"
                            }`}
                          >
                            {delta > 0 ? `+${delta}` : delta}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
