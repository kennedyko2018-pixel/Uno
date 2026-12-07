import React from "react";
import { Card, GameState } from "../types/game";
import { canPlayCard } from "../engine/ruleValidator";

interface Props {
  state: GameState;
  onPlayCard: (card: Card) => void;
  onSayUno: () => void;
}

const CARD_BG: Record<string, string> = {
  red: "var(--c-red)",
  blue: "var(--c-blue)",
  green: "var(--c-green)",
  yellow: "var(--c-yellow)",
  wild: "linear-gradient(135deg, #1b1e29, #363c52)"
};

export const PlayerHand: React.FC<Props> = ({ state, onPlayCard, onSayUno }) => {
  const me = state.players[0];
  const isHumanTurn = state.turnIndex === 0 && !state.winnerName;

  return (
    <div className="halftone-surface" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <strong>{me.name}</strong> — <span>{me.hand.length} cartas</span>
        </div>
        <button className="btn btn-primary" onClick={onSayUno}>
          UNO! {me.saidUno ? "✓" : ""}
        </button>
      </div>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        {me.hand.map((card) => {
          const playable = isHumanTurn && canPlayCard(card, state);
          return (
            <button
              key={card.id}
              className="anim-card-in"
              disabled={!playable}
              onClick={() => onPlayCard(card)}
              style={{
                width: 82,
                height: 120,
                borderRadius: 16,
                border: playable ? "3px solid var(--accent)" : "2px solid rgba(255,255,255,0.65)",
                background: CARD_BG[card.color],
                color: card.color === "yellow" ? "#111" : "#fff",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                padding: 8,
                fontWeight: 900,
                cursor: playable ? "pointer" : "not-allowed",
                opacity: playable ? 1 : 0.42
              }}
            >
              <span style={{ fontSize: 10, opacity: 0.85 }}>{card.color.toUpperCase()}</span>
              <span style={{ fontSize: 17, textAlign: "center" }}>{card.label}</span>
              <span style={{ fontSize: 9, opacity: 0.85 }}>{card.kind === "custom" ? "CUSTOM" : "UNO"}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
