import React from "react";

interface Props {
  playerName: string;
  roomCode: string;
  onChangeName: (name: string) => void;
  onChangeRoom: (code: string) => void;
  onOpenRules: () => void;
  onStartMatch: () => void;
}

export const LobbyScreen: React.FC<Props> = ({
  playerName,
  roomCode,
  onChangeName,
  onChangeRoom,
  onOpenRules,
  onStartMatch
}) => {
  return (
    <div
      className="halftone-surface"
      style={{ maxWidth: 520, margin: "40px auto", padding: 28, display: "flex", flexDirection: "column", gap: 18 }}
    >
      <div>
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
        <h1 style={{ marginTop: 10, fontSize: 26 }}>UNO Custom — GitHub Edition</h1>
        <p style={{ color: "var(--text-muted)", fontSize: 14, marginTop: 4 }}>
          Configure regras alternativas, empilhamento de +2/+4 e cartas customizadas antes de jogar.
        </p>
      </div>

      <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13 }}>
        Seu apelido
        <input
          value={playerName}
          onChange={(e) => onChangeName(e.target.value)}
          placeholder="Ex: Kennedy"
          style={{
            background: "var(--bg-elevated)",
            color: "var(--text-main)",
            border: "1px solid var(--border-subtle)",
            borderRadius: "var(--radius-md)",
            padding: "10px 12px"
          }}
        />
      </label>

      <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13 }}>
        Código da sala local
        <input
          value={roomCode}
          onChange={(e) => onChangeRoom(e.target.value.toUpperCase())}
          placeholder="KPX-01"
          style={{
            background: "var(--bg-elevated)",
            color: "var(--text-main)",
            border: "1px solid var(--border-subtle)",
            borderRadius: "var(--radius-md)",
            padding: "10px 12px"
          }}
        />
      </label>

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 6 }}>
        <button className="btn" onClick={onOpenRules} style={{ flex: 1 }}>
          Opções e Regras
        </button>
        <button className="btn btn-primary" onClick={onStartMatch} style={{ flex: 1 }}>
          Iniciar Partida
        </button>
      </div>
    </div>
  );
};
