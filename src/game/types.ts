export type Suit = "spades" | "hearts" | "diamonds" | "clubs";
export type Rank = "A" | "K" | "Q" | "J" | "10" | "9" | "8" | "7" | "6" | "5" | "4" | "3" | "2";

export interface Card {
  id: string;
  suit: Suit;
  rank: Rank;
}

export interface Player {
  id: number;
  name: string;
  isHuman: boolean;
  hand: Card[];
  isOut: boolean;
  outOrder: number | null;
}

export interface PlayedCard {
  playerId: number;
  card: Card;
}

export type Screen = "menu" | "playing" | "gameover";
export type Phase = "dealing" | "awaiting" | "resolving";
export type Difficulty = "cautious" | "average" | "reckless";

export interface GameEvent {
  id: number;
  text: string;
  kind: "play" | "take" | "out" | "lead" | "info" | "start";
}

export interface Reaction {
  id: number;
  emoji: string;
  text: string;
}

export interface GameState {
  screen: Screen;
  phase: Phase;
  players: Player[];
  currentPlayerIndex: number;
  leadSuit: Suit | null;
  currentTrick: PlayedCard[];
  lastTrick: PlayedCard[];
  lastWinnerId: number | null;
  highlightedWinnerId: number | null;
  bhabhiId: number | null;
  trickNumber: number;
  outCount: number;
  events: GameEvent[];
  message: string;
  subMessage: string;
  humanName: string;
  playerCount: number;
  soundEnabled: boolean;
  difficulty: Difficulty;
  aiSpeed: 1 | 2 | 3;
  firstThokuForgiven: boolean;
  forgivingFirstThoku: boolean;
  voidSuits: Record<number, Suit[]>;
  discardedCards: Card[];
  reactions: Record<number, Reaction>;
}

export interface Stats {
  gamesPlayed: number;
  timesBhabhi: number;
  timesFirstOut: number;
  timesEscaped: number;
  lastPlayed: string | null;
}

export interface Prefs {
  playerName: string;
  playerCount: number;
  soundEnabled: boolean;
  difficulty: Difficulty;
  aiSpeed: 1 | 2 | 3;
}

export type GameAction =
  | { type: "START_GAME"; playerCount: number; playerName: string }
  | { type: "DEAL_DONE" }
  | { type: "PLAY_CARD"; card: Card }
  | { type: "RESOLVE_TRICK" }
  | { type: "SET_SOUND"; enabled: boolean }
  | { type: "SET_DIFFICULTY"; difficulty: Difficulty }
  | { type: "SET_AI_SPEED"; aiSpeed: 1 | 2 | 3 }
  | { type: "QUIT_TO_MENU" }
  | { type: "PLAY_AGAIN" };
