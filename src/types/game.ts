export type CardColor = "red" | "blue" | "green" | "yellow" | "wild";

export type ActionOverrideTarget = "reverse" | "skip" | "draw2";

export type CustomCardEffect = "draw3" | "all_draw1" | "skip_all";

export interface CustomCardDefinition {
  id: string;
  name: string;
  color: CardColor;
  effect: CustomCardEffect;
  copies: number;
}

export interface Card {
  id: string;
  color: CardColor;
  kind: "number" | "action" | "wild" | "custom";
  value: string;
  label: string;
}

export interface GameRules {
  stackDraw2OnDraw2: boolean;
  stackDraw4OnDraw4: boolean;
  stackDraw2OnDraw4: boolean;
  stackDraw4OnDraw2: boolean;
  reverseOverride: ActionOverrideTarget;
  customCards: CustomCardDefinition[];
}

export interface Player {
  id: string;
  name: string;
  isBot: boolean;
  hand: Card[];
  saidUno: boolean;
}

export interface GameState {
  roomCode: string;
  players: Player[];
  turnIndex: number;
  direction: 1 | -1;
  deck: Card[];
  discard: Card[];
  activeColor: Exclude<CardColor, "wild">;
  pendingDraw: number;
  pendingDrawSource: "draw2" | "wild_draw4" | null;
  winnerName: string | null;
  logs: string[];
  rules: GameRules;
}
