"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  History,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import {
  DEFAULT_SETTINGS,
  advanceFromRoundSummary,
  applyAuctionAction,
  applyCardPlay,
  applyContractBid,
  chooseAuctionAction,
  chooseCardToPlay,
  chooseContractBid,
  createInitialState,
  dealNewRound,
  getLegalCards,
  resolveCompletedTrick,
  startNewMatch,
  updateSettings,
} from "@/engine";
import { AuctionAction, GameSettings, GameState } from "@/engine/types";
import { TRANSLATIONS } from "@/lib/i18n";
import {
  playBidSound,
  playCardSound,
  playRoundEndSound,
  playTrickWinSound,
} from "@/lib/sound";
import { clearGameState, loadGameState, saveGameState } from "@/lib/storage";
import { AuctionPanel } from "./AuctionPanel";
import { ContractPanel } from "./ContractPanel";
import { LastTrickPopover } from "./LastTrickPopover";
import { MatchOverModal } from "./MatchOverModal";
import { PlayerBadge } from "./PlayerBadge";
import { PlayingCard, SuitIcon } from "./PlayingCard";
import { RoundSummaryModal } from "./RoundSummaryModal";
import { RulesModal } from "./RulesModal";
import { ScoreboardModal } from "./ScoreboardModal";
import { SetupScreen } from "./SetupScreen";
import { TrickArea } from "./TrickArea";

export function WhistGame() {
  const [state, setState] = useState<GameState>(() =>
    createInitialState(DEFAULT_SETTINGS)
  );
  const [savedState, setSavedState] = useState<GameState | null>(null);
  const [showScoreboard, setShowScoreboard] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const [showLastTrick, setShowLastTrick] = useState(false);

  // Hydrate saved match from localStorage on client mount only
  useEffect(() => {
    const loaded = loadGameState();
    if (loaded && loaded.phase !== "setup") {
      setSavedState(loaded);
    }
  }, []);

  // Persist active game state
  useEffect(() => {
    if (state.phase !== "setup") {
      saveGameState(state);
    }
  }, [state]);

  // Single cleaned-up effect driving AI turns, trick resolution, and all-pass redeals
  useEffect(() => {
    const isFast = state.settings.speed === "fast";
    const aiDelay = isFast ? 140 : 620;
    const trickPause = isFast ? 320 : 1100;
    const redealPause = isFast ? 500 : 1400;

    if (state.phase === "all_pass_redeal") {
      const timer = window.setTimeout(() => {
        setState((prev) =>
          prev.phase === "all_pass_redeal"
            ? dealNewRound(prev, { isRedeal: true })
            : prev
        );
      }, redealPause);
      return () => window.clearTimeout(timer);
    }

    if (state.phase === "trick_complete") {
      const timer = window.setTimeout(() => {
        setState((prev) => {
          if (prev.phase !== "trick_complete") return prev;
          const next = resolveCompletedTrick(prev);
          if (
            next.phase === "round_summary" ||
            next.phase === "match_over"
          ) {
            playRoundEndSound(prev.settings.soundEnabled);
          } else {
            playTrickWinSound(prev.settings.soundEnabled);
          }
          return next;
        });
      }, trickPause);
      return () => window.clearTimeout(timer);
    }

    if (state.phase === "trump_auction" && state.currentTurn !== 0) {
      const timer = window.setTimeout(() => {
        setState((prev) => {
          if (prev.phase !== "trump_auction" || prev.currentTurn === 0) {
            return prev;
          }
          const action = chooseAuctionAction(prev, prev.currentTurn);
          playBidSound(prev.settings.soundEnabled);
          return applyAuctionAction(prev, prev.currentTurn, action);
        });
      }, aiDelay);
      return () => window.clearTimeout(timer);
    }

    if (state.phase === "contract_bidding" && state.currentTurn !== 0) {
      const timer = window.setTimeout(() => {
        setState((prev) => {
          if (prev.phase !== "contract_bidding" || prev.currentTurn === 0) {
            return prev;
          }
          const bid = chooseContractBid(prev, prev.currentTurn);
          playBidSound(prev.settings.soundEnabled);
          return applyContractBid(prev, prev.currentTurn, bid);
        });
      }, aiDelay);
      return () => window.clearTimeout(timer);
    }

    if (state.phase === "playing" && state.currentTurn !== 0) {
      const timer = window.setTimeout(() => {
        setState((prev) => {
          if (prev.phase !== "playing" || prev.currentTurn === 0) {
            return prev;
          }
          const card = chooseCardToPlay(prev, prev.currentTurn);
          playCardSound(prev.settings.soundEnabled);
          return applyCardPlay(prev, prev.currentTurn, card.id);
        });
      }, aiDelay);
      return () => window.clearTimeout(timer);
    }

    return undefined;
  }, [
    state.phase,
    state.currentTurn,
    state.trickNumber,
    state.currentTrick.length,
    state.auctionHistory.length,
    state.contractStep,
    state.settings.speed,
  ]);

  const lang = state.settings.language;
  const t = TRANSLATIONS[lang];
  const isRtl = lang === "he";

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang;
      document.documentElement.dir = isRtl ? "rtl" : "ltr";
    }
  }, [lang, isRtl]);

  const humanHand = state.hands[0];
  const isHumanPlayTurn = state.phase === "playing" && state.currentTurn === 0;
  const legalCardIds = useMemo(() => {
    if (!isHumanPlayTurn) return new Set<string>();
    return new Set(
      getLegalCards(humanHand, state.currentTrick).map((c) => c.id)
    );
  }, [isHumanPlayTurn, humanHand, state.currentTrick]);

  const handleUpdateSettings = (partial: Partial<GameSettings>) => {
    setState((prev) => updateSettings(prev, partial));
  };

  const handleStartMatch = () => {
    clearGameState();
    setSavedState(null);
    setState((prev) => startNewMatch(prev.settings));
  };

  const handleResumeMatch = () => {
    if (!savedState) return;
    setState(savedState);
    setSavedState(null);
  };

  const handleHumanAuction = (action: AuctionAction) => {
    playBidSound(state.settings.soundEnabled);
    setState((prev) => applyAuctionAction(prev, 0, action));
  };

  const handleHumanContract = (tricks: number) => {
    playBidSound(state.settings.soundEnabled);
    setState((prev) => applyContractBid(prev, 0, tricks));
  };

  const handleHumanPlayCard = (cardId: string) => {
    if (!isHumanPlayTurn || !legalCardIds.has(cardId)) return;
    playCardSound(state.settings.soundEnabled);
    setState((prev) => applyCardPlay(prev, 0, cardId));
  };

  const handleNextRound = () => {
    setState((prev) => advanceFromRoundSummary(prev));
  };

  const handleBackToSetup = () => {
    clearGameState();
    setSavedState(null);
    setState((prev) => createInitialState(prev.settings));
  };

  if (state.phase === "setup") {
    return (
      <SetupScreen
        settings={state.settings}
        hasSavedMatch={savedState !== null}
        onUpdateSettings={handleUpdateSettings}
        onStartMatch={handleStartMatch}
        onResumeMatch={handleResumeMatch}
      />
    );
  }

  const totalBids =
    state.bids.every((b) => b !== null)
      ? (state.bids as number[]).reduce((a, b) => a + b, 0)
      : null;

  const showContractProgress =
    state.phase === "playing" ||
    state.phase === "trick_complete" ||
    state.phase === "round_summary" ||
    state.phase === "match_over";

  const showAuctionBubbles =
    state.phase === "trump_auction" ||
    state.phase === "all_pass_redeal" ||
    state.phase === "contract_bidding";

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      className="min-h-screen felt-table flex flex-col justify-between overflow-x-hidden"
    >
      {/* Top HUD Bar */}
      <header className="w-full px-3 sm:px-6 py-2.5 bg-slate-950/60 border-b border-white/10 backdrop-blur-md">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <span className="text-sm sm:text-base font-extrabold text-white tracking-tight">
              {t.appTitle}
            </span>

            <span className="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-xs font-bold text-emerald-200 tabular-nums">
              {t.roundLabel} {state.roundNumber}
              {state.settings.matchLength > 0
                ? `/${state.settings.matchLength}`
                : ""}
            </span>

            {state.trump && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-xs font-bold text-white">
                <span className="text-slate-300">{t.trumpLabel}:</span>
                <span className="inline-flex items-center justify-center w-4 h-4 rounded bg-white/95">
                  <SuitIcon suit={state.trump} className="w-3 h-3" />
                </span>
                <span>{t.trumpShort[state.trump]}</span>
              </span>
            )}

            {totalBids !== null && (
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold border ${
                  totalBids < 13
                    ? "bg-sky-500/20 text-sky-300 border-sky-400/35"
                    : "bg-rose-500/20 text-rose-300 border-rose-400/35"
                }`}
              >
                {totalBids < 13 ? t.underLabel : t.overLabel} ({totalBids}/13)
              </span>
            )}

            {(state.phase === "playing" || state.phase === "trick_complete") && (
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-400/25 text-xs font-semibold text-emerald-200 tabular-nums">
                {t.trickLabel} {state.trickNumber}/13
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowLastTrick(true)}
              disabled={!state.lastTrick}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 text-xs font-semibold text-white border border-white/10 transition-colors cursor-pointer"
            >
              <History className="w-3.5 h-3.5 text-emerald-300" />
              <span className="hidden sm:inline">{t.hud.lastTrick}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowScoreboard(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white border border-white/10 transition-colors cursor-pointer"
            >
              <Trophy className="w-3.5 h-3.5 text-emerald-300" />
              <span className="hidden sm:inline">{t.hud.scoreboard}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowRules(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white border border-white/10 transition-colors cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-emerald-300" />
              <span className="hidden sm:inline">{t.hud.rules}</span>
            </button>

            <button
              type="button"
              aria-label={t.hud.speedToggle}
              onClick={() =>
                handleUpdateSettings({
                  speed: state.settings.speed === "normal" ? "fast" : "normal",
                })
              }
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                state.settings.speed === "fast"
                  ? "bg-emerald-400/20 border-emerald-400/40 text-emerald-200"
                  : "bg-white/10 hover:bg-white/20 border-white/10 text-slate-200"
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              aria-label={t.hud.soundToggle}
              onClick={() =>
                handleUpdateSettings({
                  soundEnabled: !state.settings.soundEnabled,
                })
              }
              className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 text-white transition-colors cursor-pointer"
            >
              {state.settings.soundEnabled ? (
                <Volume2 className="w-4 h-4 text-emerald-300" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400" />
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                handleUpdateSettings({
                  language: lang === "en" ? "he" : "en",
                })
              }
              className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 text-xs font-bold text-white transition-colors cursor-pointer"
            >
              {t.hud.langToggle}
            </button>

            <button
              type="button"
              aria-label={t.hud.newGame}
              onClick={handleBackToSetup}
              className="p-1.5 rounded-xl bg-white/10 hover:bg-rose-500/30 border border-white/10 text-slate-200 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main 4-Seat Table Arena (Keep spatial geometry LTR) */}
      <main
        dir="ltr"
        className="flex-1 w-full max-w-6xl mx-auto px-2 sm:px-6 py-3 flex flex-col justify-between gap-2"
      >
        {/* North Seat (Seat 2) */}
        <div className="flex flex-col items-center gap-1.5">
          <PlayerBadge
            seat={2}
            language={lang}
            score={state.cumulativeScores[2]}
            bid={state.bids[2]}
            tricksWon={state.tricksWon[2]}
            isCurrentTurn={
              (state.phase === "trump_auction" ||
                state.phase === "contract_bidding" ||
                state.phase === "playing") &&
              state.currentTurn === 2
            }
            isDealer={state.dealer === 2}
            isDeclarer={state.declarer === 2}
            isPassedInAuction={
              state.phase === "trump_auction" && state.passedSeats[2]
            }
            speechBubble={
              showAuctionBubbles ? state.lastActionBySeat[2] : null
            }
            showContractProgress={showContractProgress}
          />
          <div className="hidden sm:flex -space-x-7">
            {state.hands[2].map((c) => (
              <PlayingCard key={c.id} faceDown size="sm" />
            ))}
          </div>
        </div>

        {/* Middle Row: West (Seat 1) | Center Arena | East (Seat 3) */}
        <div className="grid grid-cols-[auto_1fr_auto] items-center gap-2 sm:gap-4 my-auto">
          {/* West Seat */}
          <div className="flex flex-col items-center gap-2">
            <PlayerBadge
              seat={1}
              language={lang}
              score={state.cumulativeScores[1]}
              bid={state.bids[1]}
              tricksWon={state.tricksWon[1]}
              isCurrentTurn={
                (state.phase === "trump_auction" ||
                  state.phase === "contract_bidding" ||
                  state.phase === "playing") &&
                state.currentTurn === 1
              }
              isDealer={state.dealer === 1}
              isDeclarer={state.declarer === 1}
              isPassedInAuction={
                state.phase === "trump_auction" && state.passedSeats[1]
              }
              speechBubble={
                showAuctionBubbles ? state.lastActionBySeat[1] : null
              }
              showContractProgress={showContractProgress}
              compact
            />
          </div>

          {/* Center Dynamic Arena */}
          <div className="flex items-center justify-center min-h-[220px] sm:min-h-[260px]">
            {state.phase === "trump_auction" && (
              <AuctionPanel
                language={lang}
                currentTurn={state.currentTurn}
                highestBid={state.highestBid}
                passedSeats={state.passedSeats}
                onAction={handleHumanAuction}
              />
            )}

            {state.phase === "all_pass_redeal" && (
              <div
                dir={isRtl ? "rtl" : "ltr"}
                className="max-w-sm rounded-2xl bg-slate-950/90 border border-emerald-400/30 p-5 text-center shadow-2xl animate-modal-pop"
              >
                <h2 className="text-base font-extrabold text-emerald-300">
                  {t.phaseRedealTitle}
                </h2>
                <p className="text-xs text-slate-300 mt-1.5">
                  {t.phaseRedealDesc}
                </p>
              </div>
            )}

            {state.phase === "contract_bidding" &&
              state.declarer !== null &&
              state.trump !== null && (
                <ContractPanel
                  language={lang}
                  currentTurn={state.currentTurn}
                  declarer={state.declarer}
                  trump={state.trump}
                  bids={state.bids}
                  onDeclare={handleHumanContract}
                />
              )}

            {(state.phase === "playing" ||
              state.phase === "trick_complete") && (
              <TrickArea
                language={lang}
                currentTrick={state.currentTrick}
                trickWinner={state.trickWinner}
              />
            )}
          </div>

          {/* East Seat */}
          <div className="flex flex-col items-center gap-2">
            <PlayerBadge
              seat={3}
              language={lang}
              score={state.cumulativeScores[3]}
              bid={state.bids[3]}
              tricksWon={state.tricksWon[3]}
              isCurrentTurn={
                (state.phase === "trump_auction" ||
                  state.phase === "contract_bidding" ||
                  state.phase === "playing") &&
                state.currentTurn === 3
              }
              isDealer={state.dealer === 3}
              isDeclarer={state.declarer === 3}
              isPassedInAuction={
                state.phase === "trump_auction" && state.passedSeats[3]
              }
              speechBubble={
                showAuctionBubbles ? state.lastActionBySeat[3] : null
              }
              showContractProgress={showContractProgress}
              compact
            />
          </div>
        </div>

        {/* South Seat (Human - Seat 0) */}
        <div className="flex flex-col items-center gap-2.5 pb-1">
          <div className="flex items-center gap-3">
            <PlayerBadge
              seat={0}
              language={lang}
              score={state.cumulativeScores[0]}
              bid={state.bids[0]}
              tricksWon={state.tricksWon[0]}
              isCurrentTurn={
                (state.phase === "trump_auction" ||
                  state.phase === "contract_bidding" ||
                  state.phase === "playing") &&
                state.currentTurn === 0
              }
              isDealer={state.dealer === 0}
              isDeclarer={state.declarer === 0}
              isPassedInAuction={
                state.phase === "trump_auction" && state.passedSeats[0]
              }
              speechBubble={
                showAuctionBubbles ? state.lastActionBySeat[0] : null
              }
              showContractProgress={showContractProgress}
            />

            {isHumanPlayTurn && (
              <span
                dir={isRtl ? "rtl" : "ltr"}
                className="px-3 py-1 rounded-full bg-emerald-400 text-slate-950 text-xs font-extrabold shadow animate-pulse"
              >
                {t.yourTurn}
              </span>
            )}
          </div>

          {/* Human Hand */}
          <div
            className="flex items-end justify-center flex-wrap sm:flex-nowrap gap-1 sm:-space-x-3 pt-2 max-w-full"
            aria-label="Your hand"
          >
            {humanHand.map((card) => {
              const isLegal = isHumanPlayTurn && legalCardIds.has(card.id);
              const isDisabled = isHumanPlayTurn ? !isLegal : true;
              return (
                <PlayingCard
                  key={card.id}
                  card={card}
                  size="lg"
                  playable={isLegal}
                  disabled={isDisabled}
                  onClick={() => handleHumanPlayCard(card.id)}
                />
              );
            })}
          </div>
        </div>
      </main>

      {/* Modals */}
      {state.phase === "round_summary" && state.lastRoundEntry && (
        <RoundSummaryModal
          language={lang}
          entry={state.lastRoundEntry}
          onNextRound={handleNextRound}
        />
      )}

      {state.phase === "match_over" && (
        <MatchOverModal
          language={lang}
          cumulativeScores={state.cumulativeScores}
          lastRoundEntry={state.lastRoundEntry}
          onPlayAgain={handleStartMatch}
          onBackToSetup={handleBackToSetup}
        />
      )}

      {showScoreboard && (
        <ScoreboardModal
          language={lang}
          history={state.history}
          cumulativeScores={state.cumulativeScores}
          onClose={() => setShowScoreboard(false)}
        />
      )}

      {showRules && (
        <RulesModal language={lang} onClose={() => setShowRules(false)} />
      )}

      {showLastTrick && (
        <LastTrickPopover
          language={lang}
          lastTrick={state.lastTrick}
          onClose={() => setShowLastTrick(false)}
        />
      )}
    </div>
  );
}
