import { Card, CardColor, GameRules } from "../types/game";

export const STANDARD_COLORS: Exclude<CardColor, "wild">[] = ["red", "blue", "green", "yellow"];

export function createCardId(): string {
  return `kpx_${Math.random().toString(36).slice(2, 10)}`;
}

export function shuffleCards<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function buildDeck(rules: GameRules): Card[] {
  const deck: Card[] = [];

  for (const color of STANDARD_COLORS) {
    deck.push({ id: createCardId(), color, kind: "number", value: "0", label: "0" });

    for (let n = 1; n <= 9; n++) {
      for (let copy = 0; copy < 2; copy++) {
        deck.push({
          id: createCardId(),
          color,
          kind: "number",
          value: String(n),
          label: String(n)
        });
      }
    }

    const actions: Array<{ value: string; label: string }> = [
      { value: "skip", label: "BLOQ" },
      { value: "reverse", label: "REV" },
      { value: "draw2", label: "+2" }
    ];

    for (const act of actions) {
      for (let copy = 0; copy < 2; copy++) {
        deck.push({
          id: createCardId(),
          color,
          kind: "action",
          value: act.value,
          label: act.label
        });
      }
    }
  }

  for (let i = 0; i < 4; i++) {
    deck.push({ id: createCardId(), color: "wild", kind: "wild", value: "wild", label: "COR" });
    deck.push({ id: createCardId(), color: "wild", kind: "wild", value: "wild_draw4", label: "+4" });
  }

  for (const custom of rules.customCards) {
    const copies = Math.max(1, Math.min(6, custom.copies));
    for (let i = 0; i < copies; i++) {
      deck.push({
        id: createCardId(),
        color: custom.color,
        kind: "custom",
        value: custom.effect,
        label: custom.name
      });
    }
  }

  return shuffleCards(deck);
}
