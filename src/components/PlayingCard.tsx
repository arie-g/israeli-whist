"use client";

import React from "react";
import { formatRank } from "@/engine/deck";
import { Card, Suit, TrumpSuit } from "@/engine/types";

interface SuitIconProps {
  suit: TrumpSuit;
  className?: string;
}

export function SuitIcon({ suit, className = "w-4 h-4" }: SuitIconProps) {
  if (suit === "NT") {
    return (
      <span
        className={`inline-flex items-center justify-center font-extrabold tracking-tight text-sky-300 ${className}`}
      >
        NT
      </span>
    );
  }

  const isRed = suit === "hearts" || suit === "diamonds";
  const colorClass = isRed ? "text-[#c81e1e]" : "text-[#18181b]";

  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={`${colorClass} ${className}`}
    >
      {suit === "spades" && (
        <path d="M12 2C9 6.5 4 10.2 4 14.3c0 2.7 2 4.5 4.4 4.5 1.3 0 2.4-.6 3.1-1.5-.2 1.8-.9 3.4-2.2 4.7h5.4c-1.3-1.3-2-2.9-2.2-4.7.7.9 1.8 1.5 3.1 1.5 2.4 0 4.4-1.8 4.4-4.5C20 10.2 15 6.5 12 2z" />
      )}
      {suit === "hearts" && (
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
      )}
      {suit === "diamonds" && (
        <path d="M12 2L4.5 12 12 22l7.5-10L12 2z" />
      )}
      {suit === "clubs" && (
        <path d="M12 2.5a4 4 0 0 0-3.4 6.1A4.2 4.2 0 0 0 4 12.7a4.2 4.2 0 0 0 4.2 4.2c1.2 0 2.3-.5 3.1-1.3-.2 1.8-.9 3.4-2.1 4.9h5.6c-1.2-1.5-1.9-3.1-2.1-4.9.8.8 1.9 1.3 3.1 1.3a4.2 4.2 0 0 0 4.2-4.2 4.2 4.2 0 0 0-4.6-4.1A4 4 0 0 0 12 2.5z" />
      )}
    </svg>
  );
}

const SUIT_LABEL: Record<Suit, string> = {
  spades: "Spades",
  hearts: "Hearts",
  diamonds: "Diamonds",
  clubs: "Clubs",
};

interface PlayingCardProps {
  card?: Card;
  faceDown?: boolean;
  playable?: boolean;
  disabled?: boolean;
  highlighted?: boolean;
  compact?: boolean;
  size?: "sm" | "md" | "lg";
  onClick?: () => void;
  className?: string;
}

export function PlayingCard({
  card,
  faceDown = false,
  playable = false,
  disabled = false,
  highlighted = false,
  compact = false,
  size = "md",
  onClick,
  className = "",
}: PlayingCardProps) {
  const sizeClasses =
    size === "sm"
      ? "w-11 h-16 rounded-lg"
      : size === "lg"
        ? "w-16 h-24 sm:w-20 sm:h-28 rounded-xl"
        : "w-14 h-20 sm:w-16 sm:h-24 rounded-xl";

  if (faceDown || !card) {
    return (
      <div
        aria-hidden="true"
        className={`${sizeClasses} relative overflow-hidden border border-emerald-200/35 bg-gradient-to-br from-emerald-900 via-emerald-950 to-slate-950 shadow-md select-none ${className}`}
      >
        <div
          className="absolute inset-1 rounded-md border border-emerald-400/30"
          style={{
            backgroundImage:
              "radial-gradient(circle at center, rgba(110, 231, 183, 0.16) 1px, transparent 1px)",
            backgroundSize: "6px 6px",
          }}
        />
      </div>
    );
  }

  const rankStr = formatRank(card.rank);
  const isRed = card.suit === "hearts" || card.suit === "diamonds";
  const textColor = isRed ? "text-[#c81e1e]" : "text-[#18181b]";
  const label = `${rankStr} of ${SUIT_LABEL[card.suit]}`;

  const interactiveClasses = playable
    ? "cursor-pointer hover:-translate-y-3 hover:shadow-xl active:translate-y-0 ring-1 ring-emerald-300/70 hover:ring-2 hover:ring-emerald-300"
    : disabled
      ? "opacity-45 cursor-not-allowed saturate-75"
      : "cursor-default";

  const highlightClasses = highlighted
    ? "ring-2 ring-emerald-400 shadow-[0_0_18px_rgba(52,211,153,0.55)]"
    : "shadow-lg";

  const content = (
    <div
      dir="ltr"
      className={`w-full h-full flex flex-col justify-between p-1.5 sm:p-2 bg-[#fcfaf5] rounded-[inherit] border border-stone-300 select-none transition-all duration-150 ${textColor} ${highlightClasses}`}
    >
      <div className="flex flex-col items-center leading-none self-start">
        <span
          className={`font-bold tracking-tight ${
            compact ? "text-xs sm:text-sm" : "text-sm sm:text-base"
          }`}
        >
          {rankStr}
        </span>
        <SuitIcon suit={card.suit} className="w-3 h-3 sm:w-3.5 sm:h-3.5 mt-0.5" />
      </div>

      <div className="flex items-center justify-center my-auto">
        <SuitIcon
          suit={card.suit}
          className={
            size === "sm"
              ? "w-5 h-5"
              : size === "lg"
                ? "w-7 h-7 sm:w-8 sm:h-8"
                : "w-6 h-6 sm:w-7 sm:h-7"
          }
        />
      </div>

      {!compact && (
        <div className="flex flex-col items-center leading-none self-end rotate-180">
          <span className="text-xs sm:text-sm font-bold tracking-tight">
            {rankStr}
          </span>
          <SuitIcon suit={card.suit} className="w-2.5 h-2.5 sm:w-3 sm:h-3 mt-0.5" />
        </div>
      )}
    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        aria-label={label}
        disabled={disabled}
        onClick={onClick}
        className={`${sizeClasses} relative text-left transition-transform duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 ${interactiveClasses} ${className}`}
      >
        {content}
      </button>
    );
  }

  return (
    <div
      aria-label={label}
      className={`${sizeClasses} relative animate-card-enter ${interactiveClasses} ${className}`}
    >
      {content}
    </div>
  );
}
