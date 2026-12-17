"use client";

import React from "react";
import { X } from "lucide-react";
import { CompletedTrick, Language } from "@/engine/types";
import { TRANSLATIONS } from "@/lib/i18n";
import { PlayingCard } from "./PlayingCard";

interface LastTrickPopoverProps {
  language: Language;
  lastTrick: CompletedTrick | null;
  onClose: () => void;
}

export function LastTrickPopover({
  language,
  lastTrick,
  onClose,
}: LastTrickPopoverProps) {
  const t = TRANSLATIONS[language];
  const isRtl = language === "he";

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      role="dialog"
      aria-modal="true"
      aria-label={t.modals.lastTrickTitle}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
    >
      <div className="w-full max-w-sm rounded-3xl bg-slate-950 border border-emerald-400/30 shadow-2xl p-5 animate-modal-pop">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-extrabold text-white">
            {t.modals.lastTrickTitle}
          </h2>
          <button
            type="button"
            aria-label={t.modals.close}
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!lastTrick ? (
          <p className="py-6 text-center text-sm text-slate-400">
            {t.modals.noLastTrick}
          </p>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-4 gap-2 justify-items-center" dir="ltr">
              {lastTrick.plays.map((play) => (
                <div key={play.card.id} className="flex flex-col items-center gap-1">
                  <PlayingCard
                    card={play.card}
                    size="sm"
                    highlighted={play.seat === lastTrick.winner}
                  />
                  <span className="text-[11px] font-semibold text-slate-300">
                    {t.players[play.seat]}
                  </span>
                </div>
              ))}
            </div>
            <div className="text-center text-xs font-bold text-emerald-300 pt-1">
              {t.trickWinnerBanner(t.players[lastTrick.winner])}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
