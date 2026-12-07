import React from "react";
import { GameState } from "../types/game";

interface Props {
  state: GameState;
  onDraw: () => void;
}

const COLOR_MAP: Record<string, string> = {
  red: "var(--c-red)",
  blue: "var(--c-blue)",
  green: "var(--c-green)",
  yellow: "var(--c-yellow)",
  wild: "var(--c-wild)"
};

export const TableBoard: React.FC<Props> = ({ state, onDraw }) => {
  const topCard = state.discard[state.discard.length - 1];
  const currentPlayer = state.players[state.turnIndex];
  const isHumanTurn = state.turnIndex === 0 && !state.winnerName;

  return (
    <div className="halftone-surface" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        {state.players.slice(1).map((p, idx) => {
          const realIdx = idx + 1;
          const active = state.turnIndex === realIdx && !state.winnerName;
          return (
            <div
              key={p.id}
              className={active ? "anim-turn-active" : ""}
              style={{
                background: "var(--bg-elevated)",
                border: "1px solid var(--border-subtle)",
                borderRadius: "var(--radius-md)",
                padding: "10px 14px",
                display: "flex",
                alignItems: "center",
                gap: 8,
                fontSize: 13
              }}
            >
              <strong>{p.name}</strong>
              <span style={{ color: "var(--text-muted)" }}>{p.hand.length} cartas</span>
              {p.hand.length === 1 && (
                <span
                  className="anim-uno-badge"
                  style={{
                    background: "var(--accent)",
                    color: "#0d0e12",
                    padding: "2px 8px",
                    borderRadius: 999,
                    fontSize: 11,
                    fontWeight: 900
                  }}
                >
                  UNO!
                </span>
              )}
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 24, flexWrap: "wrap", padding: "12px 0" }}>
        <button className="btn btn-primary" disabled={!isHumanTurn} onClick={onDraw}>
          {state.pendingDraw > 0 ? `Comprar +${state.pendingDraw}` : "Comprar Carta"}
        </button>

        {topCard && (
          <div
            className="anim-card-in"
            style={{
              width: 88,
              height: 128,
              borderRadius: 16,
              border: "3px solid rgba(255,255,255,0.85)",
              background: COLOR_MAP[state.activeColor],
              color: state.activeColor === "yellow" ? "#111" : "#fff",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 900,
              fontSize: 20,
              textAlign: "center",
              padding: 6
            }}
          >
            {topCard.label}
          </div>
        )}

        <div
          style={{
            background: "var(--bg-elevated)",
            border: "1px solid var(--border-subtle)",
            borderRadius: "var(--radius-md)",
            padding: "14px 18px",
            minWidth: 200,
            fontSize: 14
          }}
        >
          <div>
            Turno: <strong>{state.winnerName ? `Vencedor: ${state.winnerName}` : currentPlayer?.name}</strong>
          </div>
          <div style={{ marginTop: 6 }}>
            Cor ativa: <strong style={{ textTransform: "uppercase", color: "var(--accent)" }}>{state.activeColor}</strong>
          </div>
          {state.pendingDraw > 0 && (
            <div style={{ marginTop: 8, color: "var(--accent)", fontWeight: 800 }}>
              Acúmulo ativo: +{state.pendingDraw}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
