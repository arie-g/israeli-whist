"use client";

import React from "react";
import { ArrowRight } from "lucide-react";
import { Language, RoundHistoryEntry, SEATS } from "@/engine/types";
import { TRANSLATIONS } from "@/lib/i18n";
import { SuitIcon } from "./PlayingCard";

interface RoundSummaryModalProps {
  language: Language;
  entry: RoundHistoryEntry;
  onNextRound: () => void;
}

export function RoundSummaryModal({
  language,
  entry,
  onNextRound,
}: RoundSummaryModalProps) {
  const t = TRANSLATIONS[language];
  const isRtl = language === "he";

  const describeOutcome = (bid: number, won: number) => {
    if (bid === 0) {
      if (won === 0) {
        return entry.contractType === "under"
          ? t.modals.zeroMadeUnder
          : t.modals.zeroMadeOver;
      }
      return t.modals.zeroFailed(won);
    }
    if (won === bid) {
      return t.modals.exactMade;
    }
    return t.modals.missedBy(Math.abs(won - bid));
  };

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      role="dialog"
      aria-modal="true"
      aria-label={t.modals.roundSummaryTitle(entry.roundNumber)}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
    >
      <div className="w-full max-w-lg rounded-3xl bg-slate-950 border border-emerald-400/30 shadow-2xl p-5 sm:p-6 animate-modal-pop">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-white">
              {t.modals.roundSummaryTitle(entry.roundNumber)}
            </h2>
            <div className="flex items-center gap-2 text-xs text-slate-300 mt-1">
              <span>
                {t.declarerTitle}:{" "}
                <strong className="text-emerald-300">
                  {t.players[entry.declarer]}
                </strong>
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                {t.trumpLabel}:
                <span className="inline-flex items-center justify-center w-4 h-4 rounded bg-white/95">
                  <SuitIcon suit={entry.trump} className="w-3 h-3" />
                </span>
                <strong className="text-white">
                  {t.trumpShort[entry.trump]}
                </strong>
              </span>
            </div>
          </div>

          <span
            className={`px-3 py-1 rounded-full text-xs font-extrabold ${
              entry.contractType === "under"
                ? "bg-sky-500/20 text-sky-300 border border-sky-400/30"
                : "bg-rose-500/20 text-rose-300 border border-rose-400/30"
            }`}
          >
            {entry.contractType === "under" ? t.underLabel : t.overLabel} (
            {entry.totalBids}/13)
          </span>
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/10 mb-5">
          <table className="w-full text-xs sm:text-sm">
            <thead className="bg-white/5 text-slate-300">
              <tr>
                <th className="py-2.5 px-3 text-start font-semibold">
                  {t.modals.playerCol}
                </th>
                <th className="py-2.5 px-2 text-center font-semibold">
                  {t.modals.bidCol}
                </th>
                <th className="py-2.5 px-2 text-center font-semibold">
                  {t.modals.wonCol}
                </th>
                <th className="py-2.5 px-2 text-center font-semibold">
                  {t.modals.resultCol}
                </th>
                <th className="py-2.5 px-2 text-end font-semibold">
                  {t.modals.deltaCol}
                </th>
                <th className="py-2.5 px-3 text-end font-semibold">
                  {t.modals.totalCol}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {SEATS.map((seat) => {
                const bid = entry.bids[seat];
                const won = entry.tricksWon[seat];
                const delta = entry.roundScores[seat];
                const total = entry.cumulativeScores[seat];
                const hit = bid === won;

                return (
                  <tr
                    key={seat}
                    className={seat === 0 ? "bg-emerald-400/5" : "bg-transparent"}
                  >
                    <td className="py-2.5 px-3 font-bold text-white">
                      {t.players[seat]}
                    </td>
                    <td className="py-2.5 px-2 text-center tabular-nums text-slate-200">
                      {bid}
                    </td>
                    <td className="py-2.5 px-2 text-center tabular-nums text-slate-200">
                      {won}
                    </td>
                    <td className="py-2.5 px-2 text-center">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          hit
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-rose-500/20 text-rose-300"
                        }`}
                      >
                        {describeOutcome(bid, won)}
                      </span>
                    </td>
                    <td
                      className={`py-2.5 px-2 text-end font-bold tabular-nums ${
                        delta >= 0 ? "text-emerald-300" : "text-rose-400"
                      }`}
                    >
                      {delta > 0 ? `+${delta}` : delta}
                    </td>
                    <td className="py-2.5 px-3 text-end font-extrabold tabular-nums text-emerald-200">
                      {total > 0 ? `+${total}` : total}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <button
          type="button"
          onClick={onNextRound}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-sm transition-colors cursor-pointer"
        >
          {t.modals.nextRound}
          <ArrowRight className={`w-4 h-4 ${isRtl ? "rotate-180" : ""}`} />
        </button>
      </div>
    </div>
  );
}
