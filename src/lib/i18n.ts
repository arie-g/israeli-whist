import { Language, Seat, TrumpSuit } from "@/engine/types";

export interface Translations {
  appTitle: string;
  appSubtitle: string;
  players: [string, string, string, string];
  dealerChip: string;
  declarerTitle: string;
  trumpLabel: string;
  roundLabel: string;
  trickLabel: string;
  totalBidsLabel: string;
  underLabel: string;
  overLabel: string;
  passLabel: string;
  bidLabel: string;
  yourTurn: string;
  waitingFor: (name: string) => string;
  phaseAuctionTitle: string;
  phaseAuctionDesc: string;
  phaseRedealTitle: string;
  phaseRedealDesc: string;
  phaseContractTitle: string;
  phaseContractDesc: string;
  phasePlayingTitle: string;
  lastBidderWarning: (forbidden: number) => string;
  trumpNames: Record<TrumpSuit, string>;
  trumpShort: Record<TrumpSuit, string>;
  highestBidLabel: string;
  noBidYet: string;
  selectTricks: string;
  selectTrump: string;
  placeBid: string;
  declareContract: string;
  declaredSummary: string;
  lockedDeclarer: string;
  trickWinnerBanner: (name: string) => string;
  ledSuitLabel: string;
  setup: {
    tagline: string;
    matchLength: string;
    roundsCount: (n: number) => string;
    endless: string;
    speed: string;
    speedNormal: string;
    speedFast: string;
    language: string;
    sound: string;
    soundOn: string;
    soundOff: string;
    startGame: string;
    resumeGame: string;
    rulesSummaryTitle: string;
    rulesBullets: string[];
  };
  hud: {
    scoreboard: string;
    lastTrick: string;
    rules: string;
    newGame: string;
    soundToggle: string;
    langToggle: string;
    speedToggle: string;
  };
  modals: {
    close: string;
    roundSummaryTitle: (round: number) => string;
    matchOverTitle: string;
    winnerBanner: (name: string, score: number) => string;
    nextRound: string;
    playAgain: string;
    backToSetup: string;
    playerCol: string;
    bidCol: string;
    wonCol: string;
    deltaCol: string;
    totalCol: string;
    resultCol: string;
    exactMade: string;
    zeroMadeUnder: string;
    zeroMadeOver: string;
    zeroFailed: (tricks: number) => string;
    missedBy: (diff: number) => string;
    scoreboardTitle: string;
    noRoundsYet: string;
    lastTrickTitle: string;
    noLastTrick: string;
    rulesTitle: string;
    rulesSections: Array<{ title: string; body: string[] }>;
    scoringExamplesTitle: string;
    scoringExamples: Array<{ scenario: string; points: string }>;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appTitle: "Israeli Whist",
    appSubtitle: "Exact-Bidding Card Game",
    players: ["You", "Noa", "Omer", "Maya"],
    dealerChip: "D",
    declarerTitle: "Declarer",
    trumpLabel: "Trump",
    roundLabel: "Round",
    trickLabel: "Trick",
    totalBidsLabel: "Total Bids",
    underLabel: "UNDER",
    overLabel: "OVER",
    passLabel: "Pass",
    bidLabel: "Bid",
    yourTurn: "Your turn",
    waitingFor: (name) => `${name} is thinking…`,
    phaseAuctionTitle: "Phase 1: Trump Auction",
    phaseAuctionDesc: "Bid at least 6 tricks + trump suit (or Pass)",
    phaseRedealTitle: "All Players Passed",
    phaseRedealDesc: "Nobody bid 6+ tricks — shuffling and dealing a fresh hand…",
    phaseContractTitle: "Phase 2: Contract Declarations",
    phaseContractDesc: "Declare how many exact tricks (0–13) you will take",
    phasePlayingTitle: "Trick Play",
    lastBidderWarning: (forbidden) =>
      `Last bidder rule: ${forbidden} is locked because total bids cannot equal 13.`,
    trumpNames: {
      clubs: "Clubs ♣",
      diamonds: "Diamonds ♦",
      hearts: "Hearts ♥",
      spades: "Spades ♠",
      NT: "No Trump",
    },
    trumpShort: {
      clubs: "♣",
      diamonds: "♦",
      hearts: "♥",
      spades: "♠",
      NT: "NT",
    },
    highestBidLabel: "Highest Bid",
    noBidYet: "Opening bid (min 6)",
    selectTricks: "Tricks",
    selectTrump: "Trump Suit",
    placeBid: "Place Bid",
    declareContract: "Declare Tricks",
    declaredSummary: "Declared",
    lockedDeclarer: "Declarer (locked)",
    trickWinnerBanner: (name) => `${name} wins the trick`,
    ledSuitLabel: "Led",
    setup: {
      tagline:
        "Four players, 13 cards each. Win the trump auction at 6+, predict your exact trick count, and master Under & Over rounds.",
      matchLength: "Match Length",
      roundsCount: (n) => `${n} Rounds`,
      endless: "Endless",
      speed: "Game Speed",
      speedNormal: "Normal",
      speedFast: "Fast",
      language: "Language",
      sound: "Sound",
      soundOn: "On",
      soundOff: "Off",
      startGame: "Deal & Start Match",
      resumeGame: "Resume Saved Match",
      rulesSummaryTitle: "Quick Rules",
      rulesBullets: [
        "52-card deck dealt evenly (13 cards each). Phase 1 starts with a minimum bid of 6 tricks.",
        "Trump order (low to high): ♣ Clubs < ♦ Diamonds < ♥ Hearts < ♠ Spades < No Trump.",
        "Phase 2: Remaining players declare 0–13 tricks. The last bidder cannot make the total sum equal 13.",
        "Exact bid ≥ 1 scores bid² + 10 (e.g. 3 → +19, 6 → +46). Missing loses 10 pts per trick difference.",
        "Zero bid (0): +50 in Under rounds, +25 in Over rounds; failing costs -50 + 10 per extra trick.",
      ],
    },
    hud: {
      scoreboard: "Scoreboard",
      lastTrick: "Last Trick",
      rules: "Rules",
      newGame: "New Match",
      soundToggle: "Toggle Sound",
      langToggle: "עברית",
      speedToggle: "Speed",
    },
    modals: {
      close: "Close",
      roundSummaryTitle: (round) => `Round ${round} Summary`,
      matchOverTitle: "Match Complete",
      winnerBanner: (name, score) => `${name} wins the match with ${score} pts!`,
      nextRound: "Deal Next Round",
      playAgain: "Play New Match",
      backToSetup: "Match Settings",
      playerCol: "Player",
      bidCol: "Bid",
      wonCol: "Won",
      deltaCol: "Round",
      totalCol: "Total",
      resultCol: "Outcome",
      exactMade: "Exact!",
      zeroMadeUnder: "Zero (Under)",
      zeroMadeOver: "Zero (Over)",
      zeroFailed: (tricks) => `Zero busted (${tricks})`,
      missedBy: (diff) => `Missed by ${diff}`,
      scoreboardTitle: "Match Ledger",
      noRoundsYet: "Complete a round to view round-by-round scores.",
      lastTrickTitle: "Previous Trick",
      noLastTrick: "No completed tricks yet in this round.",
      rulesTitle: "Israeli Whist — Rules & Scoring",
      rulesSections: [
        {
          title: "1. Deal & Phase 1 (Trump Auction)",
          body: [
            "4 players each receive 13 cards (Ace high). Starting left of the dealer, players bid a trick count (6–13) and a trump suit (♣ < ♦ < ♥ < ♠ < No Trump), or Pass.",
            "To overbid, choose either more tricks or the same tricks in a higher trump rank. Once you pass, you are out of Phase 1. If all 4 pass, the cards are redealt.",
          ],
        },
        {
          title: "2. Phase 2 (Exact Declarations & 13-Sum Rule)",
          body: [
            "The auction winner becomes the Declarer with their winning trick count locked in. Moving clockwise, the other 3 players each declare 0–13 tricks.",
            "The last player to declare is forbidden from choosing the number that would bring all 4 bids to 13. Thus every round is either Under (< 13) or Over (> 13).",
          ],
        },
        {
          title: "3. Trick Play",
          body: [
            "The Declarer leads Trick 1. Players must follow the led suit if holding one; otherwise they may play any card (including trump). Highest trump wins, or highest card of the led suit.",
          ],
        },
        {
          title: "4. Scoring Formula",
          body: [
            "Normal bid (1+): Exact hit = bid² + 10. Miss = -10 × |actual − bid|.",
            "Zero bid (0): Exact 0 = +50 in Under rounds, +25 in Over rounds. If you take 1+ tricks, you lose -50 for the 1st trick and recover +10 for each additional trick (-50 + 10 × (tricks − 1)).",
          ],
        },
      ],
      scoringExamplesTitle: "Scoring Examples",
      scoringExamples: [
        { scenario: "Bid 3, take 3", points: "+19 pts (3² + 10)" },
        { scenario: "Bid 6, take 6", points: "+46 pts (6² + 10)" },
        { scenario: "Bid 3, take 4 or 2", points: "-10 pts (-10 × 1)" },
        { scenario: "Bid 0, take 0 (Under)", points: "+50 pts" },
        { scenario: "Bid 0, take 0 (Over)", points: "+25 pts" },
        { scenario: "Bid 0, take 2", points: "-40 pts (-50 + 10)" },
      ],
    },
  },
  he: {
    appTitle: "ויסט ישראלי",
    appSubtitle: "משחק קלפים והכרזות מדויקות",
    players: ["את/ה", "נועה", "עומר", "מאיה"],
    dealerChip: "ח",
    declarerTitle: "כרוז",
    trumpLabel: "שליט",
    roundLabel: "סיבוב",
    trickLabel: "לקיחה",
    totalBidsLabel: "סה״כ הכרזות",
    underLabel: "אנדר",
    overLabel: "אובר",
    passLabel: "פאס",
    bidLabel: "הכרז",
    yourTurn: "תורך",
    waitingFor: (name) => `${name} חושב/ת…`,
    phaseAuctionTitle: "שלב 1: מכרז השליט",
    phaseAuctionDesc: "הכריזו לפחות 6 לקיחות + צבע שליט (או פאס)",
    phaseRedealTitle: "כולם הכריזו פאס",
    phaseRedealDesc: "אף שחקן לא הכריז 6+ — מערבבים ומחלקים מחדש…",
    phaseContractTitle: "שלב 2: הצהרת לקיחות",
    phaseContractDesc: "הצהירו בדיוק כמה לקיחות (0–13) תיקחו בסיבוב",
    phasePlayingTitle: "מהלך הלקיחות",
    lastBidderWarning: (forbidden) =>
      `חוק המכריז האחרון: המספר ${forbidden} חסום כי סכום ההכרזות אינו יכול להיות 13.`,
    trumpNames: {
      clubs: "תלתן ♣",
      diamonds: "יהלום ♦",
      hearts: "לב ♥",
      spades: "עלה ♠",
      NT: "ללא שליט (NT)",
    },
    trumpShort: {
      clubs: "♣",
      diamonds: "♦",
      hearts: "♥",
      spades: "♠",
      NT: "NT",
    },
    highestBidLabel: "הכרזה מובילה",
    noBidYet: "פתיחה (מינימום 6)",
    selectTricks: "מספר לקיחות",
    selectTrump: "צבע שליט",
    placeBid: "אשר הכרזה",
    declareContract: "הצהר לקיחות",
    declaredSummary: "הצהרות",
    lockedDeclarer: "כרוז (נעול)",
    trickWinnerBanner: (name) => `${name} זוכה בלקיחה`,
    ledSuitLabel: "סדרה מובילה",
    setup: {
      tagline:
        "ארבעה שחקנים, 13 קלפים לכל אחד. זכו במכרז השליט מ-6 ומעלה, חזו במדויק את הלקיחות שלכם ושלטו בסיבובי אנדר ואובר.",
      matchLength: "אורך משחק",
      roundsCount: (n) => `${n} סיבובים`,
      endless: "ללא הגבלה",
      speed: "מהירות משחק",
      speedNormal: "רגילה",
      speedFast: "מהירה",
      language: "שפה",
      sound: "צלילים",
      soundOn: "פעיל",
      soundOff: "כבוי",
      startGame: "חלק קלפים והתחל",
      resumeGame: "המשך משחק שמור",
      rulesSummaryTitle: "עיקרי החוקים",
      rulesBullets: [
        "חפיסה של 52 קלפים מחולקת במלואה (13 קלפים לשחקן). מכרז השליט מתחיל ממינימום 6 לקיחות.",
        "דירוג השליטים (מהנמוך לגבוה): ♣ תלתן < ♦ יהלום < ♥ לב < ♠ עלה < ללא שליט (NT).",
        "שלב 2: שאר השחקנים מצהירים 0–13 לקיחות. האחרון אינו יכול להשלים את הסכום ל-13.",
        "פגיעה בהכרזה רגילה (1+): הכרזה² + 10 (למשל 3 ← 19+, 6 ← 46+). סטייה: 10- נק׳ לכל לקיחת פער.",
        "הכרזת אפס (0): 50+ באנדר, 25+ באובר; נפילה: 50- על הראשונה וקיזוז 10+ על כל לקיחה נוספת.",
      ],
    },
    hud: {
      scoreboard: "לוח ניקוד",
      lastTrick: "לקיחה קודמת",
      rules: "חוקים",
      newGame: "משחק חדש",
      soundToggle: "השתק/הפעל צליל",
      langToggle: "English",
      speedToggle: "מהירות",
    },
    modals: {
      close: "סגור",
      roundSummaryTitle: (round) => `סיכום סיבוב ${round}`,
      matchOverTitle: "המשחק הסתיים",
      winnerBanner: (name, score) => `${name} מנצח/ת עם ${score} נקודות!`,
      nextRound: "חלק סיבוב הבא",
      playAgain: "שחק שוב",
      backToSetup: "הגדרות משחק",
      playerCol: "שחקן",
      bidCol: "הכרזה",
      wonCol: "לקח",
      deltaCol: "ניקוד סיבוב",
      totalCol: "מצטבר",
      resultCol: "תוצאה",
      exactMade: "בול!",
      zeroMadeUnder: "אפס (אנדר)",
      zeroMadeOver: "אפס (אובר)",
      zeroFailed: (tricks) => `נפילה באפס (${tricks})`,
      missedBy: (diff) => `סטייה של ${diff}`,
      scoreboardTitle: "טבלת ניקוד מצטברת",
      noRoundsYet: "השלימו סיבוב ראשון כדי לצפות בפירוט הניקוד.",
      lastTrickTitle: "הלקיחה הקודמת",
      noLastTrick: "עדיין לא הושלמה לקיחה בסיבוב זה.",
      rulesTitle: "ויסט ישראלי — חוקים וניקוד",
      rulesSections: [
        {
          title: "1. חלוקה ושלב 1 (מכרז השליט)",
          body: [
            "4 שחקנים מקבלים 13 קלפים כל אחד (אס הגבוה ביותר). משמאל למחלק מכריזים מספר לקיחות (6–13) וצבע שליט (♣ < ♦ < ♥ < ♠ < NT), או פאס.",
            "כדי לעלות על הכרזה קודמת יש להכריז יותר לקיחות, או אותו מספר לקיחות בשליט גבוה יותר. מי שהכריז פאס יוצא מהמכרז. אם כולם אמרו פאס — מחלקים מחדש.",
          ],
        },
        {
          title: "2. שלב 2 (הצהרות מדויקות וחוק ה-13)",
          body: [
            "זוכה המכרז הופך לכרוז והכרזתו ננעלת. בכיוון השעון, שלושת השחקנים האחרים מצהירים 0–13 לקיחות.",
            "למצהיר האחרון אסור לבחור מספר שישלים את סך ההצהרות ל-13. לכן כל סיבוב הוא אנדר (< 13) או אובר (> 13).",
          ],
        },
        {
          title: "3. מהלך המשחק",
          body: [
            "הכרוז מוביל את הלקיחה הראשונה. חובה לעקוב אחרי הצבע המוביל אם יש כזה ביד; אחרת ניתן לשחק כל קלף (כולל שליט). השליט הגבוה מנצח, או הקלף הגבוה בצבע המוביל.",
          ],
        },
        {
          title: "4. שיטת הניקוד",
          body: [
            "הכרזה רגילה (1+): עמידה מדויקת = הכרזה² + 10. סטייה = 10- × |בפועל − הכרזה|.",
            "הכרזת אפס (0): הצלחה (0 לקיחות) = 50+ באנדר, 25+ באובר. לקיחת 1+ לקיחות גוררת קנס 50- על הראשונה והחזר 10+ על כל לקיחה נוספת.",
          ],
        },
      ],
      scoringExamplesTitle: "דוגמאות ניקוד",
      scoringExamples: [
        { scenario: "הכריז 3, לקח 3", points: "19+ נק׳ (3² + 10)" },
        { scenario: "הכריז 6, לקח 6", points: "46+ נק׳ (6² + 10)" },
        { scenario: "הכריז 3, לקח 4 או 2", points: "10- נק׳ (10- × 1)" },
        { scenario: "הכריז 0, לקח 0 (אנדר)", points: "50+ נק׳" },
        { scenario: "הכריז 0, לקח 0 (אובר)", points: "25+ נק׳" },
        { scenario: "הכריז 0, לקח 2", points: "40- נק׳ (50- + 10)" },
      ],
    },
  },
};

export function getPlayerName(seat: Seat, lang: Language): string {
  return TRANSLATIONS[lang].players[seat];
}
