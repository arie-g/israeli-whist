import { createDeck, dealHands, formatRank, shuffleDeck } from "./deck";
import {
  determineTrickWinner,
  getContractOrder,
  getLegalCards,
  getNextActiveAuctionSeat,
  getValidContractBids,
  isValidTrumpBid,
  nextSeat,
} from "./rules";
import { scoreRound } from "./scoring";
import {
  AuctionAction,
  CARDS_PER_HAND,
  GameSettings,
  GameState,
  RoundHistoryEntry,
  Seat,
  TrumpBid,
  TrumpSuit,
} from "./types";

export const DEFAULT_SETTINGS: GameSettings = {
  matchLength: 8,
  speed: "normal",
  language: "en",
  soundEnabled: true,
};

const TRUMP_SHORT_LABEL: Record<TrumpSuit, string> = {
  clubs: "♣",
  diamonds: "♦",
  hearts: "♥",
  spades: "♠",
  NT: "NT",
};

export function formatTrumpBidToken(tricks: number, trump: TrumpSuit): string {
  return `${tricks}${TRUMP_SHORT_LABEL[trump]}`;
}

export function createInitialState(
  settings: GameSettings = DEFAULT_SETTINGS
): GameState {
  return {
    phase: "setup",
    settings,
    roundNumber: 0,
    redealCount: 0,
    dealer: 3,
    currentTurn: 0,
    hands: [[], [], [], []],
    cumulativeScores: [0, 0, 0, 0],
    highestBid: null,
    passedSeats: [false, false, false, false],
    auctionHistory: [],
    lastActionBySeat: [null, null, null, null],
    declarer: null,
    trump: null,
    bids: [null, null, null, null],
    contractOrder: [],
    contractStep: 0,
    tricksWon: [0, 0, 0, 0],
    currentTrick: [],
    trickNumber: 1,
    lastTrick: null,
    trickWinner: null,
    history: [],
    lastRoundEntry: null,
  };
}

export function startNewMatch(
  settings: GameSettings = DEFAULT_SETTINGS,
  rng: () => number = Math.random
): GameState {
  const base = createInitialState(settings);
  return dealNewRound(base, { isRedeal: false, rng });
}

export function dealNewRound(
  state: GameState,
  options: { isRedeal?: boolean; rng?: () => number } = {}
): GameState {
  const { isRedeal = false, rng = Math.random } = options;
  const deck = shuffleDeck(createDeck(), rng);
  const hands = dealHands(deck);

  const roundNumber = isRedeal ? state.roundNumber : state.roundNumber + 1;
  const redealCount = isRedeal ? state.redealCount + 1 : 0;
  // In Round 1, dealer starts at Seat 3 so Seat 0 (Human) speaks first.
  const dealer: Seat = isRedeal
    ? state.dealer
    : roundNumber === 1
      ? 3
      : nextSeat(state.dealer);
  const firstBidder = nextSeat(dealer);

  return {
    ...state,
    phase: "trump_auction",
    roundNumber,
    redealCount,
    dealer,
    currentTurn: firstBidder,
    hands,
    highestBid: null,
    passedSeats: [false, false, false, false],
    auctionHistory: [],
    lastActionBySeat: [null, null, null, null],
    declarer: null,
    trump: null,
    bids: [null, null, null, null],
    contractOrder: [],
    contractStep: 0,
    tricksWon: [0, 0, 0, 0],
    currentTrick: [],
    trickNumber: 1,
    lastTrick: null,
    trickWinner: null,
    lastRoundEntry: null,
  };
}

function finalizeAuction(
  state: GameState,
  winner: TrumpBid,
  passedSeats: [boolean, boolean, boolean, boolean],
  auctionHistory: Array<{ seat: Seat; action: AuctionAction }>,
  lastActionBySeat: [string | null, string | null, string | null, string | null]
): GameState {
  const contractOrder = getContractOrder(winner.seat);
  const bids: [number | null, number | null, number | null, number | null] = [
    null,
    null,
    null,
    null,
  ];
  bids[winner.seat] = winner.tricks;

  return {
    ...state,
    phase: "contract_bidding",
    highestBid: winner,
    passedSeats,
    auctionHistory,
    lastActionBySeat,
    declarer: winner.seat,
    trump: winner.trump,
    bids,
    contractOrder,
    contractStep: 0,
    currentTurn: contractOrder[0],
  };
}

export function applyAuctionAction(
  state: GameState,
  seat: Seat,
  action: AuctionAction
): GameState {
  if (state.phase !== "trump_auction") {
    throw new Error(`Cannot apply auction action in phase ${state.phase}`);
  }
  if (seat !== state.currentTurn) {
    throw new Error(`Not seat ${seat}'s turn (current: ${state.currentTurn})`);
  }
  if (state.passedSeats[seat]) {
    throw new Error(`Seat ${seat} has already passed in this auction`);
  }

  const nextHistory = [...state.auctionHistory, { seat, action }];
  const nextActions: [
    string | null,
    string | null,
    string | null,
    string | null,
  ] = [...state.lastActionBySeat];
  const passedSeats: [boolean, boolean, boolean, boolean] = [
    ...state.passedSeats,
  ];

  if (action.type === "bid") {
    if (
      !isValidTrumpBid(
        { tricks: action.tricks, trump: action.trump },
        state.highestBid
      )
    ) {
      throw new Error(
        `Invalid trump bid ${action.tricks} ${action.trump} over ${
          state.highestBid
            ? `${state.highestBid.tricks} ${state.highestBid.trump}`
            : "none"
        }`
      );
    }

    const newBid: TrumpBid = {
      seat,
      tricks: action.tricks,
      trump: action.trump,
    };
    nextActions[seat] = formatTrumpBidToken(action.tricks, action.trump);

    // 13 NT is the highest possible bid; nobody can overbid it.
    if (action.tricks === CARDS_PER_HAND && action.trump === "NT") {
      return finalizeAuction(
        state,
        newBid,
        passedSeats,
        nextHistory,
        nextActions
      );
    }

    // If all other seats already passed, this bidder immediately wins.
    const activeCount = passedSeats.filter((p) => !p).length;
    if (activeCount <= 1) {
      return finalizeAuction(
        state,
        newBid,
        passedSeats,
        nextHistory,
        nextActions
      );
    }

    const nextActive = getNextActiveAuctionSeat(seat, passedSeats);
    if (nextActive === null || nextActive === seat) {
      return finalizeAuction(
        state,
        newBid,
        passedSeats,
        nextHistory,
        nextActions
      );
    }

    return {
      ...state,
      highestBid: newBid,
      auctionHistory: nextHistory,
      lastActionBySeat: nextActions,
      currentTurn: nextActive,
    };
  }

  // Handle Pass
  passedSeats[seat] = true;
  nextActions[seat] = "PASS";

  const remainingActive = passedSeats.filter((p) => !p).length;

  // All 4 passed without any bid -> All-Pass Redeal
  if (remainingActive === 0 && !state.highestBid) {
    return {
      ...state,
      phase: "all_pass_redeal",
      passedSeats,
      auctionHistory: nextHistory,
      lastActionBySeat: nextActions,
    };
  }

  // One active seat remains and there is a highest bid -> that bidder wins!
  if (remainingActive === 1 && state.highestBid) {
    const activeSeat = passedSeats.findIndex((p) => !p) as Seat;
    if (activeSeat === state.highestBid.seat) {
      return finalizeAuction(
        state,
        state.highestBid,
        passedSeats,
        nextHistory,
        nextActions
      );
    }
  }

  const nextActive = getNextActiveAuctionSeat(seat, passedSeats);
  if (nextActive === null) {
    if (state.highestBid) {
      return finalizeAuction(
        state,
        state.highestBid,
        passedSeats,
        nextHistory,
        nextActions
      );
    }
    return {
      ...state,
      phase: "all_pass_redeal",
      passedSeats,
      auctionHistory: nextHistory,
      lastActionBySeat: nextActions,
    };
  }

  return {
    ...state,
    passedSeats,
    auctionHistory: nextHistory,
    lastActionBySeat: nextActions,
    currentTurn: nextActive,
  };
}

export function applyContractBid(
  state: GameState,
  seat: Seat,
  bid: number
): GameState {
  if (state.phase !== "contract_bidding") {
    throw new Error(`Cannot apply contract bid in phase ${state.phase}`);
  }
  if (seat !== state.currentTurn) {
    throw new Error(`Not seat ${seat}'s turn (current: ${state.currentTurn})`);
  }
  if (state.declarer === null) {
    throw new Error("Declarer must be set before contract bidding");
  }

  const validBids = getValidContractBids(state.bids);
  if (!validBids.includes(bid)) {
    throw new Error(`Contract bid ${bid} is forbidden or out of range`);
  }

  const nextBids: [
    number | null,
    number | null,
    number | null,
    number | null,
  ] = [...state.bids];
  nextBids[seat] = bid;

  const nextActions: [
    string | null,
    string | null,
    string | null,
    string | null,
  ] = [...state.lastActionBySeat];
  nextActions[seat] = String(bid);

  const nextStep = state.contractStep + 1;
  if (nextStep >= state.contractOrder.length) {
    // All 4 bids placed -> Start trick play led by Declarer
    return {
      ...state,
      phase: "playing",
      bids: nextBids,
      lastActionBySeat: nextActions,
      contractStep: nextStep,
      currentTurn: state.declarer,
      trickNumber: 1,
      currentTrick: [],
      trickWinner: null,
    };
  }

  return {
    ...state,
    bids: nextBids,
    lastActionBySeat: nextActions,
    contractStep: nextStep,
    currentTurn: state.contractOrder[nextStep],
  };
}

export function applyCardPlay(
  state: GameState,
  seat: Seat,
  cardId: string
): GameState {
  if (state.phase !== "playing") {
    throw new Error(`Cannot play card in phase ${state.phase}`);
  }
  if (seat !== state.currentTurn) {
    throw new Error(`Not seat ${seat}'s turn (current: ${state.currentTurn})`);
  }

  const hand = state.hands[seat];
  const card = hand.find((c) => c.id === cardId);
  if (!card) {
    throw new Error(`Card ${cardId} not found in seat ${seat}'s hand`);
  }

  const legal = getLegalCards(hand, state.currentTrick);
  if (!legal.some((c) => c.id === cardId)) {
    throw new Error(
      `Illegal card ${formatRank(card.rank)} ${card.suit}: must follow led suit`
    );
  }

  const nextHands: [
    typeof state.hands[0],
    typeof state.hands[1],
    typeof state.hands[2],
    typeof state.hands[3],
  ] = [state.hands[0], state.hands[1], state.hands[2], state.hands[3]];
  nextHands[seat] = hand.filter((c) => c.id !== cardId);

  const nextTrick = [...state.currentTrick, { seat, card }];

  if (nextTrick.length < 4) {
    return {
      ...state,
      hands: nextHands,
      currentTrick: nextTrick,
      currentTurn: nextSeat(seat),
    };
  }

  if (state.trump === null) {
    throw new Error("Trump suit must be defined during trick play");
  }

  const winner = determineTrickWinner(nextTrick, state.trump);
  return {
    ...state,
    phase: "trick_complete",
    hands: nextHands,
    currentTrick: nextTrick,
    trickWinner: winner,
  };
}

export function resolveCompletedTrick(state: GameState): GameState {
  if (state.phase !== "trick_complete" || state.trickWinner === null) {
    throw new Error("No completed trick to resolve");
  }
  if (state.currentTrick.length !== 4) {
    throw new Error("Trick must contain 4 cards before resolution");
  }

  const winner = state.trickWinner;
  const nextTricksWon: [number, number, number, number] = [...state.tricksWon];
  nextTricksWon[winner] += 1;

  const completedTrick = {
    plays: state.currentTrick,
    ledSuit: state.currentTrick[0].card.suit,
    winner,
  };

  if (state.trickNumber < CARDS_PER_HAND) {
    return {
      ...state,
      phase: "playing",
      tricksWon: nextTricksWon,
      lastTrick: completedTrick,
      currentTrick: [],
      trickWinner: null,
      trickNumber: state.trickNumber + 1,
      currentTurn: winner,
    };
  }

  // Round finished (13th trick resolved) -> Calculate scores
  if (state.declarer === null || state.trump === null) {
    throw new Error("Round ended without declarer or trump");
  }
  const finalBids: [number, number, number, number] = [
    state.bids[0] ?? 0,
    state.bids[1] ?? 0,
    state.bids[2] ?? 0,
    state.bids[3] ?? 0,
  ];
  const { totalBids, contractType, scores } = scoreRound(
    finalBids,
    nextTricksWon
  );

  const nextCumulative: [number, number, number, number] = [
    state.cumulativeScores[0] + scores[0],
    state.cumulativeScores[1] + scores[1],
    state.cumulativeScores[2] + scores[2],
    state.cumulativeScores[3] + scores[3],
  ];

  const entry: RoundHistoryEntry = {
    roundNumber: state.roundNumber,
    dealer: state.dealer,
    declarer: state.declarer,
    trump: state.trump,
    declarerBidTricks: state.highestBid?.tricks ?? finalBids[state.declarer],
    bids: finalBids,
    tricksWon: nextTricksWon,
    totalBids,
    contractType,
    roundScores: scores,
    cumulativeScores: nextCumulative,
  };

  const isMatchOver =
    state.settings.matchLength > 0 &&
    state.roundNumber >= state.settings.matchLength;

  return {
    ...state,
    phase: isMatchOver ? "match_over" : "round_summary",
    tricksWon: nextTricksWon,
    lastTrick: completedTrick,
    currentTrick: [],
    trickWinner: null,
    cumulativeScores: nextCumulative,
    history: [...state.history, entry],
    lastRoundEntry: entry,
  };
}

export function advanceFromRoundSummary(
  state: GameState,
  rng: () => number = Math.random
): GameState {
  if (state.phase !== "round_summary") {
    throw new Error(`Cannot advance round from phase ${state.phase}`);
  }
  return dealNewRound(state, { isRedeal: false, rng });
}

export function updateSettings(
  state: GameState,
  partial: Partial<GameSettings>
): GameState {
  return {
    ...state,
    settings: {
      ...state.settings,
      ...partial,
    },
  };
}
