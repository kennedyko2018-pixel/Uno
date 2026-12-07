import React from "react";
import { CardColor } from "../types/game";

interface Props {
  isOpen: boolean;
  onSelectColor: (color: Exclude<CardColor, "wild">) => void;
}

const CHOICES: Array<{ color: Exclude<CardColor, "wild">; label: string; bg: string; fg: string }> = [
  { color: "red", label: "Vermelho", bg: "var(--c-red)", fg: "#fff" },
  { color: "blue", label: "Azul", bg: "var(--c-blue)", fg: "#fff" },
  { color: "green", label: "Verde", bg: "var(--c-green)", fg: "#fff" },
  { color: "yellow", label: "Amarelo", bg: "var(--c-yellow)", fg: "#111" }
];

export const ColorPickerModal: React.FC<Props> = ({ isOpen, onSelectColor }) => {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.75)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        zIndex: 70
      }}
    >
      <div className="halftone-surface" style={{ padding: 20, maxWidth: 340, width: "100%" }}>
        <h3 style={{ marginBottom: 14 }}>Escolha a Cor Ativa</h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {CHOICES.map((c) => (
            <button
              key={c.color}
              className="btn"
              style={{ background: c.bg, color: c.fg, border: "none", fontWeight: 800 }}
              onClick={() => onSelectColor(c.color)}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
