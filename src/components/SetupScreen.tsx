"use client";

import React from "react";
import { Play, RotateCcw, Sparkles, Volume2, VolumeX } from "lucide-react";
import { GameSettings, MatchLength } from "@/engine/types";
import { TRANSLATIONS } from "@/lib/i18n";
import { SuitIcon } from "./PlayingCard";

interface SetupScreenProps {
  settings: GameSettings;
  hasSavedMatch: boolean;
  onUpdateSettings: (partial: Partial<GameSettings>) => void;
  onStartMatch: () => void;
  onResumeMatch: () => void;
}

const MATCH_LENGTHS: readonly MatchLength[] = [4, 8, 12, 0];

export function SetupScreen({
  settings,
  hasSavedMatch,
  onUpdateSettings,
  onStartMatch,
  onResumeMatch,
}: SetupScreenProps) {
  const t = TRANSLATIONS[settings.language];
  const isRtl = settings.language === "he";

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      className="min-h-screen felt-table flex items-center justify-center p-4 sm:p-6"
    >
      <div className="w-full max-w-2xl rounded-3xl bg-slate-950/85 border border-emerald-400/25 shadow-2xl backdrop-blur-xl p-6 sm:p-8 animate-modal-pop">
        {/* Header & Language Switcher */}
        <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-2" dir="ltr">
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-white/95 shadow">
                <SuitIcon suit="spades" className="w-4 h-4" />
              </span>
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-white/95 shadow">
                <SuitIcon suit="hearts" className="w-4 h-4" />
              </span>
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-white/95 shadow">
                <SuitIcon suit="clubs" className="w-4 h-4" />
              </span>
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-white/95 shadow">
                <SuitIcon suit="diamonds" className="w-4 h-4" />
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {t.appTitle}
            </h1>
            <p className="text-sm text-emerald-300 font-medium">
              {t.appSubtitle}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({
                  language: settings.language === "en" ? "he" : "en",
                })
              }
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              {t.hud.langToggle}
            </button>
            <button
              type="button"
              aria-label={t.hud.soundToggle}
              onClick={() =>
                onUpdateSettings({ soundEnabled: !settings.soundEnabled })
              }
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white transition-colors cursor-pointer"
            >
              {settings.soundEnabled ? (
                <Volume2 className="w-4 h-4 text-emerald-300" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400" />
              )}
            </button>
          </div>
        </div>

        <p className="text-sm text-slate-300 leading-relaxed mb-6">
          {t.setup.tagline}
        </p>

        {/* Options Grid */}
        <div className="grid sm:grid-cols-2 gap-4 mb-6">
          <div className="rounded-2xl bg-white/5 border border-white/10 p-3.5">
            <div className="text-xs font-semibold text-slate-300 mb-2">
              {t.setup.matchLength}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {MATCH_LENGTHS.map((len) => {
                const active = settings.matchLength === len;
                return (
                  <button
                    key={len}
                    type="button"
                    onClick={() => onUpdateSettings({ matchLength: len })}
                    className={`py-2 px-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? "bg-emerald-400 text-slate-950 shadow"
                        : "bg-white/10 text-slate-200 hover:bg-white/15"
                    }`}
                  >
                    {len === 0 ? t.setup.endless : t.setup.roundsCount(len)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl bg-white/5 border border-white/10 p-3.5">
            <div className="text-xs font-semibold text-slate-300 mb-2">
              {t.setup.speed}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {(["normal", "fast"] as const).map((spd) => {
                const active = settings.speed === spd;
                return (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => onUpdateSettings({ speed: spd })}
                    className={`py-2 px-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? "bg-emerald-400 text-slate-950 shadow"
                        : "bg-white/10 text-slate-200 hover:bg-white/15"
                    }`}
                  >
                    {spd === "normal"
                      ? t.setup.speedNormal
                      : t.setup.speedFast}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <button
            type="button"
            onClick={onStartMatch}
            className="flex-1 flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-sm sm:text-base shadow-lg transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            {t.setup.startGame}
          </button>

          {hasSavedMatch && (
            <button
              type="button"
              onClick={onResumeMatch}
              className="flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl bg-emerald-600/90 hover:bg-emerald-500 text-white font-bold text-sm border border-emerald-400/30 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              {t.setup.resumeGame}
            </button>
          )}
        </div>

        {/* Quick Rules Highlights */}
        <div className="rounded-2xl bg-emerald-950/60 border border-emerald-400/20 p-4">
          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            {t.setup.rulesSummaryTitle}
          </div>
          <ul className="space-y-1.5 text-xs text-slate-200/90 leading-relaxed list-disc list-inside">
            {t.setup.rulesBullets.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
