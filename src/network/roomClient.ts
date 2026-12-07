import { GameState } from "../types/game";

/**
 * Camada de sincronização local sem banco/servidor externo (GitHub Pages puro).
 * Sincroniza entre abas do mesmo navegador via BroadcastChannel + fallback localStorage.
 */
export class RoomClient {
  private channel: BroadcastChannel | null = null;
  private roomCode: string;
  private onState: (state: GameState) => void;

  constructor(roomCode: string, onState: (state: GameState) => void) {
    this.roomCode = roomCode;
    this.onState = onState;

    if (typeof BroadcastChannel !== "undefined") {
      this.channel = new BroadcastChannel(`kpixel_uno_${roomCode}`);
      this.channel.onmessage = (event) => {
        if (event.data?.type === "STATE_SYNC" && event.data.payload) {
          this.onState(event.data.payload as GameState);
        }
      };
    }

    window.addEventListener("storage", this.handleStorage);
  }

  private handleStorage = (event: StorageEvent) => {
    if (event.key === `kpixel_uno_state_${this.roomCode}` && event.newValue) {
      try {
        this.onState(JSON.parse(event.newValue) as GameState);
      } catch {
        // Ignora payloads inválidos
      }
    }
  };

  publishState(state: GameState) {
    try {
      localStorage.setItem(`kpixel_uno_state_${this.roomCode}`, JSON.stringify(state));
    } catch {
      // Ignora erro de quota
    }
    this.channel?.postMessage({ type: "STATE_SYNC", payload: state });
  }

  loadSavedState(): GameState | null {
    try {
      const raw = localStorage.getItem(`kpixel_uno_state_${this.roomCode}`);
      return raw ? (JSON.parse(raw) as GameState) : null;
    } catch {
      return null;
    }
  }

  destroy() {
    window.removeEventListener("storage", this.handleStorage);
    this.channel?.close();
  }
}
