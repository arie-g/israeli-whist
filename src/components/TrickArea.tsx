"use client";

import React from "react";
import { Language, Seat, TrickPlay } from "@/engine/types";
import { TRANSLATIONS } from "@/lib/i18n";
import { PlayingCard } from "./PlayingCard";

interface TrickAreaProps {
  language: Language;
  currentTrick: readonly TrickPlay[];
  trickWinner: Seat | null;
}

export function TrickArea({
  language,
  currentTrick,
  trickWinner,
}: TrickAreaProps) {
  const t = TRANSLATIONS[language];

  const getPlayForSeat = (seat: Seat) =>
    currentTrick.find((play) => play.seat === seat);

  const north = getPlayForSeat(2);
  const west = getPlayForSeat(1);
  const east = getPlayForSeat(3);
  const south = getPlayForSeat(0);

  return (
    <div className="relative flex flex-col items-center justify-center w-full max-w-sm mx-auto">
      {/* Keep physical table orientation LTR even when UI text is RTL */}
      <div
        dir="ltr"
        className="grid grid-cols-3 grid-rows-3 items-center justify-items-center gap-1.5 sm:gap-2 w-60 h-52 sm:w-72 sm:h-60"
      >
        <div className="col-start-2 row-start-1 flex items-center justify-center">
          {north && (
            <PlayingCard
              card={north.card}
              size="md"
              highlighted={trickWinner === 2}
            />
          )}
        </div>

        <div className="col-start-1 row-start-2 flex items-center justify-center">
          {west && (
            <PlayingCard
              card={west.card}
              size="md"
              highlighted={trickWinner === 1}
            />
          )}
        </div>

        <div className="col-start-3 row-start-2 flex items-center justify-center">
          {east && (
            <PlayingCard
              card={east.card}
              size="md"
              highlighted={trickWinner === 3}
            />
          )}
        </div>

        <div className="col-start-2 row-start-3 flex items-center justify-center">
          {south && (
            <PlayingCard
              card={south.card}
              size="md"
              highlighted={trickWinner === 0}
            />
          )}
        </div>
      </div>

      {trickWinner !== null && (
        <div
          dir={language === "he" ? "rtl" : "ltr"}
          className="mt-2 px-3.5 py-1 rounded-full bg-emerald-400 text-slate-950 text-xs sm:text-sm font-bold shadow-lg animate-card-enter"
        >
          {t.trickWinnerBanner(t.players[trickWinner])}
        </div>
      )}
    </div>
  );
}
