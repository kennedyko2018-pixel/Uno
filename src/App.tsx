import React, { useEffect, useRef, useState } from "react";
import { Card, CardColor, GameRules, GameState } from "./types/game";
import { applyDrawAction, applyPlayCard, createInitialGameState, DEFAULT_RULES } from "./engine/turnResolver";
import { canPlayCard } from "./engine/ruleValidator";
import { STANDARD_COLORS } from "./engine/deckBuilder";
import { RoomClient } from "./network/roomClient";
import { LobbyScreen } from "./components/LobbyScreen";
import { RulesEditorModal } from "./components/RulesEditorModal";
import { TableBoard } from "./components/TableBoard";
import { PlayerHand } from "./components/PlayerHand";
import { ColorPickerModal } from "./components/ColorPickerModal";

export default function App() {
  const [playerName, setPlayerName] = useState("Kennedy");
  const [roomCode, setRoomCode] = useState("KPX-01");
  const [rules, setRules] = useState<GameRules>(DEFAULT_RULES);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [isRulesOpen, setIsRulesOpen] = useState(false);
  const [pendingWildCard, setPendingWildCard] = useState<Card | null>(null);

  const clientRef = useRef<RoomClient | null>(null);

  useEffect(() => {
    if (!gameState) return;
    clientRef.current?.destroy();
    const client = new RoomClient(gameState.roomCode, (incoming) => {
      setGameState(incoming);
    });
    clientRef.current = client;
    client.publishState(gameState);

    return () => {
      client.destroy();
    };
  }, [gameState?.roomCode]);

  const syncAndSet = (next: GameState) => {
    setGameState(next);
    clientRef.current?.publishState(next);
  };

  // Turno automático dos bots
  useEffect(() => {
    if (!gameState || gameState.winnerName) return;
    const current = gameState.players[gameState.turnIndex];
    if (!current || !current.isBot) return;

    const timer = window.setTimeout(() => {
      const playable = current.hand.find((c) => canPlayCard(c, gameState));
      if (playable) {
        const randomColor = STANDARD_COLORS[Math.floor(Math.random() * STANDARD_COLORS.length)];
        syncAndSet(applyPlayCard(gameState, gameState.turnIndex, playable.id, randomColor));
      } else {
        syncAndSet(applyDrawAction(gameState, gameState.turnIndex));
      }
    }, 700);

    return () => window.clearTimeout(timer);
  }, [gameState]);

  const startMatch = (customRules: GameRules = rules) => {
    const cleanCode = roomCode.trim().toUpperCase() || "KPX-01";
    const initial = createInitialGameState(cleanCode, playerName.trim() || "Jogador", customRules);
    setGameState(initial);
  };

  const handleCardClick = (card: Card) => {
    if (!gameState || gameState.turnIndex !== 0 || gameState.winnerName) return;
    if (!canPlayCard(card, gameState)) return;

    if (card.color === "wild") {
      setPendingWildCard(card);
    } else {
      syncAndSet(applyPlayCard(gameState, 0, card.id));
    }
  };

  const handleSelectWildColor = (color: Exclude<CardColor, "wild">) => {
    if (!gameState || !pendingWildCard) return;
    const card = pendingWildCard;
    setPendingWildCard(null);
    syncAndSet(applyPlayCard(gameState, 0, card.id, color));
  };

  const handleSayUno = () => {
    if (!gameState) return;
    const updatedPlayers = gameState.players.map((p, idx) =>
      idx === 0 ? { ...p, saidUno: true } : p
    );
    syncAndSet({
      ...gameState,
      players: updatedPlayers,
      logs: [`${gameState.players[0].name} gritou UNO!`, ...gameState.logs]
    });
  };

  return (
    <div style={{ minHeight: "100vh", padding: 16 }}>
      <header
        style={{
          maxWidth: 1180,
          margin: "0 auto 18px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          flexWrap: "wrap",
          padding: "12px 18px",
          background: "var(--bg-surface)",
          border: "1px solid var(--border-subtle)",
          borderRadius: "var(--radius-lg)"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span
            style={{
              background: "var(--accent)",
              color: "#0d0e12",
              padding: "4px 10px",
              borderRadius: 999,
              fontSize: 12,
              fontWeight: 900
            }}
          >
            K-PIXEL LAB
          </span>
          <strong>UNO CUSTOM</strong>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn" onClick={() => setIsRulesOpen(true)}>
            Opções e Regras
          </button>
          {gameState && (
            <>
              <button className="btn" onClick={() => setGameState(null)}>
                Lobby
              </button>
              <button className="btn btn-primary" onClick={() => startMatch(rules)}>
                Reiniciar
              </button>
            </>
          )}
        </div>
      </header>

      {!gameState ? (
        <LobbyScreen
          playerName={playerName}
          roomCode={roomCode}
          onChangeName={setPlayerName}
          onChangeRoom={setRoomCode}
          onOpenRules={() => setIsRulesOpen(true)}
          onStartMatch={() => startMatch(rules)}
        />
      ) : (
        <main
          style={{
            maxWidth: 1180,
            margin: "0 auto",
            display: "grid",
            gridTemplateColumns: "1fr 290px",
            gap: 16
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <TableBoard
              state={gameState}
              onDraw={() => syncAndSet(applyDrawAction(gameState, 0))}
            />
            <PlayerHand
              state={gameState}
              onPlayCard={handleCardClick}
              onSayUno={handleSayUno}
            />
          </div>

          <aside className="halftone-surface" style={{ padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
            <strong>Log da Partida</strong>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 12, color: "var(--text-muted)", maxHeight: 460, overflowY: "auto" }}>
              {gameState.logs.map((entry, i) => (
                <div key={i}>• {entry}</div>
              ))}
            </div>
          </aside>
        </main>
      )}

      <RulesEditorModal
        isOpen={isRulesOpen}
        initialRules={rules}
        onClose={() => setIsRulesOpen(false)}
        onApplyRules={(newRules) => {
          setRules(newRules);
          setIsRulesOpen(false);
          if (gameState) {
            startMatch(newRules);
          }
        }}
      />

      <ColorPickerModal
        isOpen={!!pendingWildCard}
        onSelectColor={handleSelectWildColor}
      />
    </div>
  );
}
