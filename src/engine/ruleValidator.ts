import { Card, GameRules, GameState } from "../types/game";

export function resolveEffectiveValue(card: Card, rules: GameRules): string {
  if (card.value === "reverse") {
    return rules.reverseOverride;
  }
  return card.value;
}

export function canPlayCard(card: Card, state: GameState): boolean {
  if (state.winnerName) return false;
  const topCard = state.discard[state.discard.length - 1];
  if (!topCard) return true;

  const { rules, pendingDraw, pendingDrawSource, activeColor } = state;
  const cardEff = resolveEffectiveValue(card, rules);
  const topEff = resolveEffectiveValue(topCard, rules);

  // Acúmulo de compra (+2 em cima de +4, +4 em cima de +2, etc.)
  if (pendingDraw > 0) {
    if (pendingDrawSource === "draw2") {
      if (cardEff === "draw2" && rules.stackDraw2OnDraw2) return true;
      if (cardEff === "wild_draw4" && rules.stackDraw4On2) return true;
      return false;
    }
    if (pendingDrawSource === "wild_draw4") {
      if (cardEff === "wild_draw4" && rules.stackDraw4On4) return true;
      if (cardEff === "draw2" && rules.stackDraw2OnDraw4) return true;
      return false;
    }
  }

  if (card.color === "wild") return true;
  if (card.color === activeColor) return true;
  if (card.kind !== "custom" && cardEff === topEff) return true;
  if (card.kind === "custom" && card.label === topCard.label) return true;

  return false;
}
