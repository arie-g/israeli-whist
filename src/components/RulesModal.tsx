"use client";

import React from "react";
import { X } from "lucide-react";
import { Language } from "@/engine/types";
import { TRANSLATIONS } from "@/lib/i18n";

interface RulesModalProps {
  language: Language;
  onClose: () => void;
}

export function RulesModal({ language, onClose }: RulesModalProps) {
  const t = TRANSLATIONS[language];
  const isRtl = language === "he";

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      role="dialog"
      aria-modal="true"
      aria-label={t.modals.rulesTitle}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
    >
      <div className="w-full max-w-2xl max-h-[85vh] flex flex-col rounded-3xl bg-slate-950 border border-emerald-400/30 shadow-2xl p-5 sm:p-6 animate-modal-pop">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-extrabold text-white">
            {t.modals.rulesTitle}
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

        <div className="overflow-auto space-y-4 pe-1 text-xs sm:text-sm text-slate-200 leading-relaxed">
          {t.modals.rulesSections.map((sec) => (
            <div
              key={sec.title}
              className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-2"
            >
              <h3 className="font-bold text-emerald-300">{sec.title}</h3>
              {sec.body.map((para, idx) => (
                <p key={idx} className="text-slate-300">
                  {para}
                </p>
              ))}
            </div>
          ))}

          <div className="rounded-2xl bg-emerald-950/60 border border-emerald-400/20 p-4">
            <h3 className="font-bold text-emerald-300 mb-2">
              {t.modals.scoringExamplesTitle}
            </h3>
            <div className="grid sm:grid-cols-2 gap-2">
              {t.modals.scoringExamples.map((ex) => (
                <div
                  key={ex.scenario}
                  className="flex items-center justify-between px-3 py-2 rounded-xl bg-black/30 border border-white/10"
                >
                  <span className="text-slate-200">{ex.scenario}</span>
                  <span className="font-bold text-emerald-300 tabular-nums">
                    {ex.points}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
