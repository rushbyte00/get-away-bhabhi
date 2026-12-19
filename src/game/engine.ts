import { createDeck, shuffle, sortHand, RANK_VALUES, SUIT_NAME } from "./cards";
import type {
  Card,
  Difficulty,
  GameEvent,
  GameState,
  PlayedCard,
  Player,
  Reaction,
  Suit,
} from "./types";

const AI_NAMES = ["Arjun", "Priya", "Vikram", "Meera", "Kabir", "Ananya", "Ishaan", "Diya"];

let eventSeq = 1;
let reactionSeq = 1;

function evt(text: string, kind: GameEvent["kind"]): GameEvent {
  return { id: eventSeq++, text, kind };
}

type ReactionLine = [emoji: string, text: string];

const REACTION_POOLS: Record<string, ReactionLine[]> = {
  lead: [
    ["🃏", "My lead"],
    ["😼", "Try and beat it"],
    ["🧐", "Watch this"],
    ["😏", "Your turn…"],
  ],
  followLow: [
    ["😌", "Safe"],
    ["😴", "Low one"],
    ["😐", "Just follow"],
    ["🙂", "Easy"],
  ],
  followMid: [
    ["😐", "Hmm…"],
    ["👀", "Watching"],
    ["🙂", "Following"],
    ["🤔", "Okay…"],
  ],
  followHigh: [
    ["😬", "Uh oh"],
    ["😅", "Don't thoku me"],
    ["🥴", "Risky…"],
    ["😰", "Please don't take"],
  ],
  thoku: [
    ["😎", "Thoku!"],
    ["😏", "Catch this!"],
    ["😜", "Dump it!"],
    ["🔥", "Too easy"],
    ["🃏", "Thoku baby"],
  ],
  maafThoku: [
    ["😏", "Thoku maaf!"],
    ["😎", "Free dump"],
    ["😜", "No take, thanks"],
  ],
  humanThoku: [
    ["😮", "Thoku!"],
    ["😏", "Dumped!"],
    ["👀", "Ooh thoku"],
    ["😜", "Maaf?"],
  ],
  humanMaafTease: [
    ["😏", "Maaf!"],
    ["😜", "Free pass"],
    ["🃏", "Thoku maaf"],
    ["👀", "Ooh thoku"],
  ],
  takeSelf: [
    ["😭", "Nooo!"],
    ["🤬", "Argh!"],
    ["💀", "I'm finished"],
    ["😩", "Why me…"],
    ["🥲", "The pile is mine"],
  ],
  bully: [
    ["😂", "LOL take it!"],
    ["🤣", "Bully!"],
    ["😜", "Gotcha!"],
    ["👏", "Enjoy the pile"],
    ["😈", "Hehe"],
    ["😏", "Told you"],
  ],
  getAway: [
    ["🎉", "Get away!"],
    ["😎", "I'm out!"],
    ["👋", "See ya!"],
    ["🥳", "Safe!"],
  ],
};

function pickReaction(pool: ReactionLine[]): Reaction {
  const [emoji, text] = pool[Math.floor(Math.random() * pool.length)];
  return { id: reactionSeq++, emoji, text };
}

export function createInitialState(): GameState {
  return {
    screen: "menu",
    phase: "dealing",
    players: [],
    currentPlayerIndex: 0,
    leadSuit: null,
    currentTrick: [],
    lastTrick: [],
    lastWinnerId: null,
    highlightedWinnerId: null,
    bhabhiId: null,
    trickNumber: 0,
    outCount: 0,
    events: [],
    message: "",
    subMessage: "",
    humanName: "You",
    playerCount: 4,
    soundEnabled: true,
    difficulty: "average",
    aiSpeed: 2,
    firstThokuForgiven: false,
    forgivingFirstThoku: false,
    voidSuits: {},
    discardedCards: [],
    reactions: {},
  };
}

function pickAiNames(count: number, humanName: string): string[] {
  const used = new Set([humanName.trim().toLowerCase()]);
  const pool = shuffle(AI_NAMES);
  const names: string[] = [];
  for (const n of pool) {
    if (names.length >= count) break;
    if (used.has(n.toLowerCase())) continue;
    used.add(n.toLowerCase());
    names.push(n);
  }
  let i = 1;
  while (names.length < count) {
    names.push(`Player ${i++}`);
  }
  return names;
}

export function dealGame(
  playerCount: number,
  playerName: string,
  difficulty: Difficulty = "average",
  aiSpeed: 1 | 2 | 3 = 2,
): GameState {
  const count = Math.min(8, Math.max(3, playerCount | 0));
  const name = playerName.trim() || "You";
  const aiNames = pickAiNames(count - 1, name);
  const deck = shuffle(createDeck());

  const players: Player[] = [];
  for (let i = 0; i < count; i++) {
    players.push({
      id: i,
      name: i === 0 ? name : aiNames[i - 1],
      isHuman: i === 0,
      hand: [],
      isOut: false,
      outOrder: null,
    });
  }

  for (let i = 0; i < deck.length; i++) {
    players[i % count].hand.push(deck[i]);
  }
  for (const p of players) p.hand = sortHand(p.hand);

  let starter = 0;
  for (const p of players) {
    if (p.hand.some((c) => c.id === "A-spades")) {
      starter = p.id;
      break;
    }
  }

  const starterName = players[starter].name;
  const youStart = starter === 0;

  return {
    screen: "playing",
    phase: "dealing",
    players,
    currentPlayerIndex: starter,
    leadSuit: null,
    currentTrick: [],
    lastTrick: [],
    lastWinnerId: null,
    highlightedWinnerId: null,
    bhabhiId: null,
    trickNumber: 1,
    outCount: 0,
    events: [evt(`${starterName} holds the Ace of Spades and will lead.`, "start")],
    message: youStart ? "You hold the Ace of Spades" : `${starterName} holds the Ace of Spades`,
    subMessage: youStart
      ? "Lead any card from your hand to begin."
      : "Waiting for the opening lead…",
    humanName: name,
    playerCount: count,
    soundEnabled: true,
    difficulty,
    aiSpeed,
    firstThokuForgiven: false,
    forgivingFirstThoku: false,
    voidSuits: {},
    discardedCards: [],
    reactions: {},
  };
}

function cloneVoidSuits(voidSuits: Record<number, Suit[]>): Record<number, Suit[]> {
  const out: Record<number, Suit[]> = {};
  for (const key of Object.keys(voidSuits)) {
    out[Number(key)] = [...voidSuits[Number(key)]];
  }
  return out;
}

export function getActivePlayers(players: Player[]): Player[] {
  const active: Player[] = [];
  for (const p of players) if (!p.isOut) active.push(p);
  return active;
}

export function nextActiveIndex(players: Player[], from: number): number {
  const n = players.length;
  for (let step = 1; step <= n; step++) {
    const idx = (from + step) % n;
    if (!players[idx].isOut) return idx;
  }
  return from;
}

export function getPlayableCards(hand: Card[], leadSuit: Suit | null): Card[] {
  if (!leadSuit) return hand;
  const matching: Card[] = [];
  for (const c of hand) if (c.suit === leadSuit) matching.push(c);
  return matching.length > 0 ? matching : hand;
}

export function isCardPlayable(card: Card, hand: Card[], leadSuit: Suit | null): boolean {
  const playable = getPlayableCards(hand, leadSuit);
  for (const c of playable) if (c.id === card.id) return true;
  return false;
}

function trickHasDump(trick: PlayedCard[], leadSuit: Suit): boolean {
  for (const play of trick) {
    if (play.card.suit !== leadSuit) return true;
  }
  return false;
}

export function getTrickWinner(trick: PlayedCard[], leadSuit: Suit): number {
  let bestId = -1;
  let bestRank = -1;
  for (const play of trick) {
    if (play.card.suit !== leadSuit) continue;
    const r = RANK_VALUES[play.card.rank];
    if (r > bestRank) {
      bestRank = r;
      bestId = play.playerId;
    }
  }
  // Defensive fallback: if no cards matched lead suit (shouldn't happen),
  // return the leader (first card) since they must have led.
  if (bestId === -1 && trick.length > 0) bestId = trick[0].playerId;
  return bestId;
}

function mustFollow(hand: Card[], leadSuit: Suit | null): boolean {
  if (!leadSuit) return false;
  for (const c of hand) if (c.suit === leadSuit) return true;
  return false;
}

export function playCardOnState(state: GameState, card: Card): GameState {
  if (state.screen !== "playing" || state.phase !== "awaiting") return state;

  const player = state.players[state.currentPlayerIndex];
  if (!player || player.isOut) return state;

  const inHand = player.hand.some((c) => c.id === card.id);
  if (!inHand) return state;
  if (!isCardPlayable(card, player.hand, state.leadSuit)) return state;

  const newPlayers = state.players.map((p) => {
    if (p.id !== player.id) return p;
    return { ...p, hand: p.hand.filter((c) => c.id !== card.id) };
  });

  const isLead = state.currentTrick.length === 0;
  const leadSuit = isLead ? card.suit : state.leadSuit;
  const isThoku = !isLead && card.suit !== leadSuit;
  // The opening turn is Thoku Maaf: every active player plays and all cards
  // are discarded, even when Thokus are played. From the second turn on, a
  // Thoku stops the trick immediately and the highest led-suit card takes all.
  const maafTurn = state.trickNumber === 1 && !state.firstThokuForgiven;
  const currentTrick = [...state.currentTrick, { playerId: player.id, card }];

  const activeCount = getActivePlayers(newPlayers).length;
  const trickComplete = currentTrick.length >= activeCount || (isThoku && !maafTurn);

  // Public knowledge: a player who cannot follow the led suit is marked void
  // in it; playing a suit clears any stale void mark for that suit.
  const voidSuits = cloneVoidSuits(state.voidSuits);
  const ownVoids = voidSuits[player.id] ?? [];
  if (isThoku) {
    const led = leadSuit as Suit;
    if (!ownVoids.includes(led)) voidSuits[player.id] = [...ownVoids, led];
  } else if (ownVoids.includes(card.suit)) {
    voidSuits[player.id] = ownVoids.filter((s) => s !== card.suit);
  }

  // Emote bubbles: every bot reacts to its own play; bots tease a human Thoku.
  const reactions: Record<number, Reaction> = { ...state.reactions };
  if (!player.isHuman) {
    if (isThoku) {
      reactions[player.id] = pickReaction(
        maafTurn ? REACTION_POOLS.maafThoku : REACTION_POOLS.thoku,
      );
    } else if (isLead) {
      reactions[player.id] = pickReaction(REACTION_POOLS.lead);
    } else {
      const rankValue = RANK_VALUES[card.rank];
      reactions[player.id] = pickReaction(
        rankValue <= 6
          ? REACTION_POOLS.followLow
          : rankValue >= 11
            ? REACTION_POOLS.followHigh
            : REACTION_POOLS.followMid,
      );
    }
  } else if (isThoku) {
    for (const p of state.players) {
      if (p.isHuman || p.isOut) continue;
      reactions[p.id] = pickReaction(
        maafTurn ? REACTION_POOLS.humanMaafTease : REACTION_POOLS.humanThoku,
      );
    }
  }

  const who = player.isHuman ? "You" : player.name;
  const playText = isLead
    ? `${who} led ${card.rank}${suitGlyph(card.suit)} — follow ${SUIT_NAME[card.suit]}`
    : `${who} played ${card.rank}${suitGlyph(card.suit)}`;
  const thokuText = isThoku
    ? maafTurn
      ? ` ${who} thokued — Thoku Maaf, round plays out`
      : ` ${who} thokued.`
    : "";

  const events = [evt(playText + thokuText, isLead ? "lead" : "play"), ...state.events].slice(
    0,
    24,
  );

  if (trickComplete) {
    const hasDump = trickHasDump(currentTrick, leadSuit as Suit);

    if (maafTurn) {
      return {
        ...state,
        players: newPlayers,
        currentTrick,
        leadSuit,
        voidSuits,
        reactions,
        phase: "resolving",
        highlightedWinnerId: null,
        firstThokuForgiven: true,
        forgivingFirstThoku: hasDump,
        events,
        message: hasDump
          ? "Thoku Maaf — all cards discarded."
          : "All followed suit — cards discarded.",
        subMessage: hasDump
          ? "First turn is Maaf — no one takes the pile. Next player leads."
          : "No one takes the pile. Next player leads.",
      };
    }

    if (!hasDump) {
      return {
        ...state,
        players: newPlayers,
        currentTrick,
        leadSuit,
        voidSuits,
        reactions,
        phase: "resolving",
        highlightedWinnerId: null,
        firstThokuForgiven: true,
        forgivingFirstThoku: false,
        events,
        message: "All followed suit — cards discarded.",
        subMessage: "No one takes the pile. Next player leads.",
      };
    }

    const winnerId = getTrickWinner(currentTrick, leadSuit as Suit);
    const winner = newPlayers[winnerId];
    const winnerLabel = winner.isHuman ? "You" : winner.name;
    return {
      ...state,
      players: newPlayers,
      currentTrick,
      leadSuit,
      voidSuits,
      reactions,
      phase: "resolving",
      highlightedWinnerId: winnerId,
      firstThokuForgiven: state.firstThokuForgiven,
      forgivingFirstThoku: false,
      events,
      message: `${winnerLabel} played the highest ${SUIT_NAME[leadSuit as Suit]}`,
      subMessage: `${winnerLabel} take${winner.isHuman ? "" : "s"} every card in this round.`,
    };
  }

  const nextIdx = nextActiveIndex(newPlayers, state.currentPlayerIndex);
  const next = newPlayers[nextIdx];
  const followHint = mustFollow(next.hand, leadSuit)
    ? `Must follow ${SUIT_NAME[leadSuit as Suit]}`
    : `No ${SUIT_NAME[leadSuit as Suit]} — dump any card`;

  return {
    ...state,
    players: newPlayers,
    currentTrick,
    leadSuit,
    voidSuits,
    reactions,
    currentPlayerIndex: nextIdx,
    events,
    message: next.isHuman ? "Your turn" : `${next.name} is thinking…`,
    subMessage: next.isHuman
      ? followHint
      : `${SUIT_NAME[leadSuit as Suit]} led · ${currentTrick.length}/${activeCount} cards in`,
  };
}

function resolveTwoPlayerEndgame(
  trick: PlayedCard[],
  playersBefore: Player[],
  playersAfter: Player[],
): number | null {
  const activeBefore = getActivePlayers(playersBefore);
  if (activeBefore.length !== 2) return null;
  if (trick.length !== 2) return null;

  const [playA, playB] = trick;
  if (!playA || !playB) return null;

  const playerA = playersAfter.find((p) => p.id === playA.playerId);
  const playerB = playersAfter.find((p) => p.id === playB.playerId);
  if (!playerA || !playerB) return null;

  const aWasOut = playersBefore.find((p) => p.id === playerA.id)?.isOut ?? playerA.isOut;
  const bWasOut = playersBefore.find((p) => p.id === playerB.id)?.isOut ?? playerB.isOut;

  const aJustOut = playerA.hand.length === 0 && !aWasOut;
  const bJustOut = playerB.hand.length === 0 && !bWasOut;

  if (!aJustOut && !bJustOut) return null;
  if (aJustOut && bJustOut) return null;

  const aRank = RANK_VALUES[playA.card.rank];
  const bRank = RANK_VALUES[playB.card.rank];
  // A Thoku card can never win a trick, so the high-card rule only applies
  // when both players contested the led suit.
  const sameSuit = playA.card.suit === playB.card.suit;

  if (aJustOut && sameSuit && aRank > bRank) return playA.playerId;
  if (bJustOut && sameSuit && bRank > aRank) return playB.playerId;

  return null;
}

function bhabhiSubMessage(players: Player[], bhabhiId: number): string {
  const bhabhi = players.find((p) => p.id === bhabhiId);
  if (bhabhi && bhabhi.hand.length === 0) {
    return "Endgame rule — emptied their hand with a higher card than the last rival.";
  }
  return "Last player still holding cards.";
}

export function resolveTrickOnState(state: GameState): GameState {
  if (state.phase !== "resolving" || state.currentTrick.length === 0) return state;

  const leadSuit = state.leadSuit;
  if (!leadSuit) return state;

  const hasDump = trickHasDump(state.currentTrick, leadSuit);

  if (!hasDump || state.forgivingFirstThoku) {
    const highestId = getTrickWinner(state.currentTrick, leadSuit);
    let outCount = state.outCount;
    const newlyOut: Player[] = [];
    let players = state.players.map((p) => {
      if (p.isOut) return p;
      if (p.hand.length > 0) return p;
      outCount += 1;
      const updated = { ...p, isOut: true, outOrder: outCount };
      newlyOut.push(updated);
      return updated;
    });

    let nextLeaderId = highestId;
    if (players[nextLeaderId]?.isOut) {
      nextLeaderId = nextActiveIndex(players, nextLeaderId);
    }

    const events = [...state.events];
    if (state.forgivingFirstThoku) {
      events.unshift(evt("Thoku Maaf — all cards discarded.", "info"));
    } else {
      events.unshift(evt("All followed suit — cards discarded.", "info"));
    }
    for (const p of newlyOut) {
      const label = p.isHuman ? "You" : p.name;
      events.unshift(evt(`${label} got away and is safe!`, "out"));
    }

    const stillIn = getActivePlayers(players);
    const discardedCards = [...state.discardedCards, ...state.currentTrick.map((p) => p.card)];
    const reactions: Record<number, Reaction> = { ...state.reactions };
    for (const p of newlyOut) {
      if (!p.isHuman) reactions[p.id] = pickReaction(REACTION_POOLS.getAway);
    }

    if (stillIn.length <= 1) {
      const endgameBhabhi = resolveTwoPlayerEndgame(state.currentTrick, state.players, players);
      const bhabhiId = endgameBhabhi ?? stillIn[0]?.id ?? nextLeaderId;
      return {
        ...state,
        screen: "gameover",
        phase: "awaiting",
        players,
        currentTrick: [],
        lastTrick: state.currentTrick,
        discardedCards,
        reactions,
        lastWinnerId: highestId,
        highlightedWinnerId: null,
        bhabhiId: bhabhiId,
        outCount,
        firstThokuForgiven: true,
        forgivingFirstThoku: false,
        events: events.slice(0, 24),
        message: `${(players[bhabhiId]?.isHuman ?? false) ? "You are" : (players[bhabhiId]?.name ?? "") + " is"} the Bhabhi`,
        subMessage: bhabhiSubMessage(players, bhabhiId),
      };
    }

    const next = players[nextLeaderId];
    return {
      ...state,
      phase: "awaiting",
      players,
      currentPlayerIndex: nextLeaderId,
      leadSuit: null,
      currentTrick: [],
      lastTrick: state.currentTrick,
      discardedCards,
      reactions,
      lastWinnerId: highestId,
      highlightedWinnerId: null,
      trickNumber: state.trickNumber + 1,
      outCount,
      firstThokuForgiven: true,
      forgivingFirstThoku: false,
      events: events.slice(0, 24),
      message: next.isHuman ? "Your lead" : `${next.name} leads`,
      subMessage: next.isHuman
        ? "Play any card to start the next round."
        : "Waiting for the next lead…",
    };
  }

  const winnerId = getTrickWinner(state.currentTrick, leadSuit);
  const taken = state.currentTrick.map((p) => p.card);

  let players = state.players.map((p) => {
    if (p.id !== winnerId) return p;
    return { ...p, hand: sortHand([...p.hand, ...taken]) };
  });

  let outCount = state.outCount;
  const newlyOut: Player[] = [];
  players = players.map((p) => {
    if (p.isOut) return p;
    if (p.hand.length > 0) return p;
    outCount += 1;
    const updated = { ...p, isOut: true, outOrder: outCount };
    newlyOut.push(updated);
    return updated;
  });

  const events = [...state.events];
  const winner = players[winnerId];
  const winnerLabel = winner.isHuman ? "You" : winner.name;
  events.unshift(
    evt(`${winnerLabel} took ${taken.length} card${taken.length === 1 ? "" : "s"}.`, "take"),
  );

  for (const p of newlyOut) {
    const label = p.isHuman ? "You" : p.name;
    events.unshift(evt(`${label} got away and is safe!`, "out"));
  }

  const stillIn = getActivePlayers(players);
  // Taking cards can end a void: clear any void mark for suits the winner now holds.
  const voidSuits = cloneVoidSuits(state.voidSuits);
  if (voidSuits[winnerId]?.length) {
    const heldSuits = new Set(winner.hand.map((c) => c.suit));
    voidSuits[winnerId] = voidSuits[winnerId].filter((s) => !heldSuits.has(s));
  }

  // The pile taker sulks; everyone else bullies them. Players who got away celebrate.
  const reactions: Record<number, Reaction> = { ...state.reactions };
  if (winner.isHuman) {
    for (const p of players) {
      if (!p.isHuman && !p.isOut) reactions[p.id] = pickReaction(REACTION_POOLS.bully);
    }
  } else {
    reactions[winner.id] = pickReaction(REACTION_POOLS.takeSelf);
    for (const p of players) {
      if (p.isHuman || p.id === winnerId || p.isOut) continue;
      reactions[p.id] = pickReaction(REACTION_POOLS.bully);
    }
  }
  for (const p of newlyOut) {
    if (!p.isHuman) reactions[p.id] = pickReaction(REACTION_POOLS.getAway);
  }

  if (stillIn.length <= 1) {
    const endgameBhabhi = resolveTwoPlayerEndgame(state.currentTrick, state.players, players);
    const bhabhiId = endgameBhabhi ?? stillIn[0]?.id ?? winnerId;
    return {
      ...state,
      screen: "gameover",
      phase: "awaiting",
      players,
      currentTrick: [],
      lastTrick: state.currentTrick,
      voidSuits,
      reactions,
      lastWinnerId: winnerId,
      highlightedWinnerId: null,
      bhabhiId: bhabhiId,
      outCount,
      events: events.slice(0, 24),
      message: `${(players[bhabhiId]?.isHuman ?? false) ? "You are" : (players[bhabhiId]?.name ?? "") + " is"} the Bhabhi`,
      subMessage: bhabhiSubMessage(players, bhabhiId),
    };
  }

  const next = players[winnerId];
  const youLead = next.isHuman;

  return {
    ...state,
    phase: "awaiting",
    players,
    currentPlayerIndex: winnerId,
    leadSuit: null,
    currentTrick: [],
    lastTrick: state.currentTrick,
    voidSuits,
    reactions,
    lastWinnerId: winnerId,
    highlightedWinnerId: null,
    trickNumber: state.trickNumber + 1,
    outCount,
    events: events.slice(0, 24),
    message: youLead ? "Your lead" : `${next.name} leads`,
    subMessage: youLead ? "Play any card to start the next round." : "Waiting for the next lead…",
  };
}

function suitGlyph(suit: Suit): string {
  if (suit === "spades") return "♠";
  if (suit === "hearts") return "♥";
  if (suit === "diamonds") return "♦";
  return "♣";
}

export function humanTurn(state: GameState): boolean {
  if (state.screen !== "playing" || state.phase !== "awaiting") return false;
  const p = state.players[state.currentPlayerIndex];
  return Boolean(p && p.isHuman && !p.isOut);
}
