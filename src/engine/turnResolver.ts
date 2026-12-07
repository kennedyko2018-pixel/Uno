import { Card, CardColor, GameRules, GameState, Player } from "../types/game";
import { buildDeck, createCardId, shuffleCards, STANDARD_COLORS } from "./deckBuilder";
import { resolveEffectiveValue } from "./ruleValidator";

export const DEFAULT_RULES: GameRules = {
  stackDraw2OnDraw2: true,
  stackDraw4OnDraw4: true,
  stackDraw2OnDraw4: true,
  stackDraw4OnDraw2: true,
  reverseOverride: "reverse",
  customCards: [
    {
      id: "preset_tsunami",
      name: "Tsunami",
      color: "wild",
      effect: "draw3",
      copies: 2
    }
  ]
};

function drawFromState(state: GameState, count: number): Card[] {
  const drawn: Card[] = [];
  for (let i = 0; i < count; i++) {
    if (state.deck.length === 0) {
      if (state.discard.length <= 1) break;
      const top = state.discard[state.discard.length - 1];
      const rest = state.discard.slice(0, -1);
      state.deck = shuffleCards(rest);
      state.discard = [top];
    }
    const nextCard = state.deck.pop();
    if (nextCard) drawn.push(nextCard);
  }
  return drawn;
}

export function createInitialGameState(
  roomCode: string,
  playerName: string,
  rules: GameRules
): GameState {
  const deck = buildDeck(rules);
  const players: Player[] = [
    { id: "p_human", name: playerName || "Jogador", isBot: false, hand: [], saidUno: false },
    { id: "p_bot_1", name: "Galo Bot", isBot: true, hand: [], saidUno: false },
    { id: "p_bot_2", name: "Pixel Bot", isBot: true, hand: [], saidUno: false }
  ];

  const state: GameState = {
    roomCode,
    players,
    turnIndex: 0,
    direction: 1,
    deck,
    discard: [],
    activeColor: "red",
    pendingDraw: 0,
    pendingDrawSource: null,
    winnerName: null,
    logs: [],
    rules
  };

  for (const p of state.players) {
    p.hand = drawFromState(state, 7);
  }

  let firstCard = drawFromState(state, 1)[0] ?? {
    id: createCardId(),
    color: "red",
    kind: "number",
    value: "0",
    label: "0"
  };

  while (firstCard.color === "wild") {
    state.deck.unshift(firstCard);
    firstCard = drawFromState(state, 1)[0];
  }

  state.discard = [firstCard];
  state.activeColor = firstCard.color === "wild" ? "red" : firstCard.color;
  state.logs = [`Sala ${roomCode} iniciada. Carta inicial: ${firstCard.label}`];
  return state;
}

function getNextIndex(state: GameState, steps: number): number {
  const total = state.players.length;
  return (((state.turnIndex + steps * state.direction) % total) + total) % total;
}

export function applyPlayCard(
  prev: GameState,
  playerIndex: number,
  cardId: string,
  chosenColor?: Exclude<CardColor, "wild">
): GameState {
  if (prev.winnerName) return prev;
  const next: GameState = {
    ...prev,
    players: prev.players.map((p) => ({ ...p, hand: [...p.hand] })),
    deck: [...prev.deck],
    discard: [...prev.discard],
    logs: [...prev.logs]
  };

  const player = next.players[playerIndex];
  const cardIdx = player.hand.findIndex((c) => c.id === cardId);
  if (cardIdx === -1) return prev;

  const [card] = player.hand.splice(cardIdx, 1);
  next.discard.push(card);

  if (player.hand.length !== 1) {
    player.saidUno = false;
  }

  if (player.hand.length === 0) {
    next.winnerName = player.name;
    next.logs.unshift(`${player.name} venceu a partida!`);
    return next;
  }

  const eff = resolveEffectiveValue(card, next.rules);
  next.activeColor =
    card.color === "wild"
      ? chosenColor || STANDARD_COLORS[0]
      : card.color;

  next.logs.unshift(`${player.name} jogou [${card.label}] (${next.activeColor.toUpperCase()})`);

  let steps = 1;

  if (eff === "draw2") {
    next.pendingDraw += 2;
    next.pendingDrawSource = "draw2";
  } else if (eff === "wild_draw4") {
    next.pendingDraw += 4;
    next.pendingDrawSource = "wild_draw4";
  } else if (eff === "skip") {
    steps = 2;
    next.logs.unshift("Próximo jogador foi pulado!");
  } else if (eff === "reverse") {
    if (next.players.length === 2) {
      steps = 2;
    } else {
      next.direction = (next.direction * -1) as 1 | -1;
      next.logs.unshift("Sentido do jogo invertido!");
    }
  } else if (card.kind === "custom") {
    if (card.value === "draw3") {
      const target = next.players[getNextIndex(next, 1)];
      target.hand.push(...drawFromState(next, 3));
      steps = 2;
      next.logs.unshift(`${target.name} comprou +3 cartas por [${card.label}]!`);
    } else if (card.value === "all_draw1") {
      next.players.forEach((p, i) => {
        if (i !== playerIndex) p.hand.push(...drawFromState(next, 1));
      });
      next.logs.unshift(`Outros jogadores compraram +1 por [${card.label}]!`);
    } else if (card.value === "skip_all") {
      steps = 0;
      next.logs.unshift(`${player.name} pulou todos e joga novamente!`);
    }
  }

  next.turnIndex = getNextIndex(next, steps);
  return next;
}

export function applyDrawAction(prev: GameState, playerIndex: number): GameState {
  if (prev.winnerName) return prev;
  const next: GameState = {
    ...prev,
    players: prev.players.map((p) => ({ ...p, hand: [...p.hand] })),
    deck: [...prev.deck],
    discard: [...prev.discard],
    logs: [...prev.logs]
  };

  const player = next.players[playerIndex];

  if (next.pendingDraw > 0) {
    const drawn = drawFromState(next, next.pendingDraw);
    player.hand.push(...drawn);
    next.logs.unshift(`${player.name} comprou +${next.pendingDraw} cartas acumuladas!`);
    next.pendingDraw = 0;
    next.pendingDrawSource = null;
  } else {
    const drawn = drawFromState(next, 1);
    player.hand.push(...drawn);
    next.logs.unshift(`${player.name} comprou 1 carta.`);
  }

  player.saidUno = false;
  next.turnIndex = getNextIndex(next, 1);
  return next;
}
