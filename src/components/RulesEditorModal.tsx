import React, { useState } from "react";
import { ActionOverrideTarget, CardColor, CustomCardEffect, GameRules } from "../types/game";
import { createCardId } from "../engine/deckBuilder";

interface Props {
  isOpen: boolean;
  initialRules: GameRules;
  onClose: () => void;
  onApplyRules: (rules: GameRules) => void;
}

export const RulesEditorModal: React.FC<Props> = ({
  isOpen,
  initialRules,
  onClose,
  onApplyRules
}) => {
  const [draft, setDraft] = useState<GameRules>(initialRules);
  const [cardName, setCardName] = useState("");
  const [cardColor, setCardColor] = useState<CardColor>("wild");
  const [cardEffect, setCardEffect] = useState<CustomCardEffect>("draw3");
  const [cardCopies, setCardCopies] = useState(2);

  React.useEffect(() => {
    if (isOpen) setDraft(initialRules);
  }, [isOpen, initialRules]);

  if (!isOpen) return null;

  const toggleKey = (key: "stackDraw2OnDraw2" | "stackDraw4OnDraw4" | "stackDraw2OnDraw4" | "stackDraw4OnDraw2") => {
    setDraft((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const addCustomCard = () => {
    if (!cardName.trim()) return;
    setDraft((prev) => ({
      ...prev,
      customCards: [
        ...prev.customCards,
        {
          id: createCardId(),
          name: cardName.trim(),
          color: cardColor,
          effect: cardEffect,
          copies: Math.max(1, Math.min(6, cardCopies))
        }
      ]
    }));
    setCardName("");
  };

  const removeCustomCard = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      customCards: prev.customCards.filter((c) => c.id !== id)
    }));
  };

  const rowStyle: React.CSSProperties = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    padding: "10px 12px",
    background: "var(--bg-elevated)",
    borderRadius: "var(--radius-md)",
    fontSize: 13
  };

  const inputStyle: React.CSSProperties = {
    background: "var(--bg-base)",
    color: "var(--text-main)",
    border: "1px solid var(--border-subtle)",
    borderRadius: "var(--radius-sm)",
    padding: "8px 10px",
    fontSize: 13
  };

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
        zIndex: 60
      }}
    >
      <div
        className="halftone-surface"
        style={{
          maxWidth: 640,
          width: "100%",
          maxHeight: "88vh",
          overflowY: "auto",
          padding: 22,
          display: "flex",
          flexDirection: "column",
          gap: 12
        }}
      >
        <h3>Opções & Construtor de Regras Alternativas</h3>

        <div style={rowStyle}>
          <span>Empilhar <strong>+2</strong> sobre <strong>+2</strong></span>
          <input type="checkbox" checked={draft.stackDraw2OnDraw2} onChange={() => toggleKey("stackDraw2OnDraw2")} />
        </div>

        <div style={rowStyle}>
          <span>Empilhar <strong>+4</strong> sobre <strong>+4</strong></span>
          <input type="checkbox" checked={draft.stackDraw4OnDraw4} onChange={() => toggleKey("stackDraw4OnDraw4")} />
        </div>

        <div style={rowStyle}>
          <span>Empilhar <strong>+2</strong> em cima de <strong>+4</strong></span>
          <input type="checkbox" checked={draft.stackDraw2OnDraw4} onChange={() => toggleKey("stackDraw2OnDraw4")} />
        </div>

        <div style={rowStyle}>
          <span>Empilhar <strong>+4</strong> em cima de <strong>+2</strong></span>
          <input type="checkbox" checked={draft.stackDraw4OnDraw2} onChange={() => toggleKey("stackDraw4OnDraw2")} />
        </div>

        <div style={rowStyle}>
          <span>Função alternativa da carta <strong>REV</strong>:</span>
          <select
            style={inputStyle}
            value={draft.reverseOverride}
            onChange={(e) => setDraft({ ...draft, reverseOverride: e.target.value as ActionOverrideTarget })}
          >
            <option value="reverse">Inverter sentido (padrão)</option>
            <option value="draw2">Virar +2</option>
            <option value="skip">Virar Bloquear</option>
          </select>
        </div>

        <h4 style={{ marginTop: 6 }}>Criar Carta Customizada</h4>
        <div style={{ ...rowStyle, flexWrap: "wrap" }}>
          <input
            style={{ ...inputStyle, flex: 1, minWidth: 140 }}
            placeholder="Nome da carta (ex: Caos)"
            value={cardName}
            onChange={(e) => setCardName(e.target.value)}
          />
          <select style={inputStyle} value={cardColor} onChange={(e) => setCardColor(e.target.value as CardColor)}>
            <option value="wild">Coringa</option>
            <option value="red">Vermelho</option>
            <option value="blue">Azul</option>
            <option value="green">Verde</option>
            <option value="yellow">Amarelo</option>
          </select>
          <select style={inputStyle} value={cardEffect} onChange={(e) => setCardEffect(e.target.value as CustomCardEffect)}>
            <option value="draw3">Próximo compra +3</option>
            <option value="all_draw1">Outros compram +1</option>
            <option value="skip_all">Pula todos (joga de novo)</option>
          </select>
          <input
            type="number"
            min={1}
            max={6}
            style={{ ...inputStyle, width: 64 }}
            value={cardCopies}
            onChange={(e) => setCardCopies(Number(e.target.value))}
          />
          <button className="btn" onClick={addCustomCard}>Adicionar</button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {draft.customCards.map((cc) => (
            <div key={cc.id} style={{ ...rowStyle, padding: "8px 12px" }}>
              <span>
                <strong>{cc.name}</strong> ({cc.color}) — {cc.effect} ×{cc.copies}
              </span>
              <button className="btn" style={{ padding: "6px 10px", fontSize: 12 }} onClick={() => removeCustomCard(cc.id)}>
                Remover
              </button>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 8 }}>
          <button className="btn" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary" onClick={() => onApplyRules(draft)}>
            Salvar e Reiniciar
          </button>
        </div>
      </div>
    </div>
  );
};
