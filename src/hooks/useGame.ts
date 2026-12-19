import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { buildAIContext, chooseAICard } from "../game/ai";
import {
  createInitialState,
  dealGame,
  getPlayableCards,
  humanTurn,
  playCardOnState,
  resolveTrickOnState,
} from "../game/engine";
import { sound } from "../game/sound";
import { loadPrefs, recordGameResult, savePrefs } from "../game/storage";
import type { Card, Difficulty, GameAction, GameState } from "../game/types";

function reducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "START_GAME": {
      const next = dealGame(action.playerCount, action.playerName, state.difficulty, state.aiSpeed);
      next.soundEnabled = state.soundEnabled;
      return next;
    }
    case "DEAL_DONE": {
      if (state.phase !== "dealing") return state;
      const p = state.players[state.currentPlayerIndex];
      return {
        ...state,
        phase: "awaiting",
        message: p?.isHuman ? "You hold the Ace of Spades" : `${p?.name ?? ""} leads`,
        subMessage: p?.isHuman
          ? "Lead any card from your hand to begin."
          : "Waiting for the opening lead…",
      };
    }
    case "PLAY_CARD":
      return playCardOnState(state, action.card);
    case "RESOLVE_TRICK":
      return resolveTrickOnState(state);
    case "SET_SOUND":
      return { ...state, soundEnabled: action.enabled };
    case "SET_DIFFICULTY":
      return { ...state, difficulty: action.difficulty };
    case "SET_AI_SPEED":
      return { ...state, aiSpeed: action.aiSpeed };
    case "QUIT_TO_MENU":
      return {
        ...createInitialState(),
        soundEnabled: state.soundEnabled,
        humanName: state.humanName,
        playerCount: state.playerCount,
        difficulty: state.difficulty,
        aiSpeed: state.aiSpeed,
      };
    case "PLAY_AGAIN": {
      const next = dealGame(state.playerCount, state.humanName, state.difficulty, state.aiSpeed);
      next.soundEnabled = state.soundEnabled;
      return next;
    }
    default:
      return state;
  }
}

export function useGame() {
  const [state, dispatch] = useReducer(reducer, undefined, () => {
    const prefs = loadPrefs();
    const base = createInitialState();
    return {
      ...base,
      humanName: prefs.playerName,
      playerCount: prefs.playerCount,
      soundEnabled: prefs.soundEnabled,
      difficulty: prefs.difficulty,
      aiSpeed: prefs.aiSpeed,
    };
  });

  const [shakeId, setShakeId] = useState<string | null>(null);
  const [hintId, setHintId] = useState<string | null>(null);
  const shakeTimer = useRef<number | null>(null);
  const [showRules, setShowRules] = useState(false);
  const [showQuit, setShowQuit] = useState(false);
  const recorded = useRef(false);
  const lastSoundEventId = useRef(0);
  const lastReactionIds = useRef<Record<number, number>>({});
  const prevHumanTurn = useRef(false);
  const isHumanTurn = humanTurn(state);

  useEffect(() => {
    sound.setEnabled(state.soundEnabled);
  }, [state.soundEnabled]);

  useEffect(() => {
    savePrefs({
      playerName: state.humanName,
      playerCount: state.playerCount,
      soundEnabled: state.soundEnabled,
      difficulty: state.difficulty,
      aiSpeed: state.aiSpeed,
    });
  }, [state.humanName, state.playerCount, state.soundEnabled, state.difficulty, state.aiSpeed]);

  useEffect(() => {
    if (state.phase !== "dealing" || state.screen !== "playing") return;
    sound.deal();
    const t = window.setTimeout(() => dispatch({ type: "DEAL_DONE" }), 900);
    return () => window.clearTimeout(t);
  }, [state.phase, state.screen, state.trickNumber, state.players.length]);

  useEffect(() => {
    if (state.screen !== "playing" || state.phase !== "awaiting") return;
    const player = state.players[state.currentPlayerIndex];
    if (!player || player.isOut || player.isHuman) return;

    const baseDelay = 420 + Math.min(380, player.hand.length * 8);
    const speedMultiplier = state.aiSpeed === 1 ? 1.8 : state.aiSpeed === 3 ? 0.45 : 1;
    const delay = baseDelay * speedMultiplier + Math.random() * 220;
    const ctx = buildAIContext(state, player.id);

    const t = window.setTimeout(() => {
      const card = chooseAICard(player.hand, state.leadSuit, state.currentTrick, ctx);
      sound.playCard();
      dispatch({ type: "PLAY_CARD", card });
    }, delay);
    return () => window.clearTimeout(t);
  }, [
    state.screen,
    state.phase,
    state.currentPlayerIndex,
    state.currentTrick.length,
    state.trickNumber,
    state.leadSuit,
    state.players,
    state.difficulty,
    state.aiSpeed,
  ]);

  useEffect(() => {
    if (state.phase !== "resolving") return;
    const speedMultiplier = state.aiSpeed === 1 ? 1.25 : state.aiSpeed === 3 ? 0.5 : 1;
    const t = window.setTimeout(() => {
      dispatch({ type: "RESOLVE_TRICK" });
    }, 1150 * speedMultiplier);
    return () => window.clearTimeout(t);
  }, [state.phase, state.currentTrick.length, state.trickNumber, state.aiSpeed]);

  useEffect(() => {
    if (state.events.length === 0) return;
    if (state.events[0].id <= lastSoundEventId.current) return;
    const fresh = state.events.filter((e) => e.id > lastSoundEventId.current).reverse();
    lastSoundEventId.current = state.events[0].id;
    for (const e of fresh) {
      if (e.text.includes("thokued")) sound.thoku();
      else if (e.text.includes("took")) sound.take();
      else if (e.text.includes("got away")) sound.out();
      else if (e.text.includes("discarded")) sound.discard();
    }
  }, [state.events]);

  useEffect(() => {
    const entries = Object.entries(state.reactions);
    if (entries.length === 0) return;
    let freshEmoji: string | undefined;
    let changed = false;
    for (const [key, r] of entries) {
      if (lastReactionIds.current[Number(key)] !== r.id) {
        changed = true;
        if (freshEmoji === undefined) freshEmoji = r.emoji;
      }
    }
    if (!changed) return;
    for (const [key, r] of entries) lastReactionIds.current[Number(key)] = r.id;
    if (freshEmoji !== undefined) sound.emote(freshEmoji);
  }, [state.reactions]);

  useEffect(() => {
    if (isHumanTurn && !prevHumanTurn.current) sound.yourTurn();
    prevHumanTurn.current = isHumanTurn;
  }, [isHumanTurn]);

  useEffect(() => {
    if (!isHumanTurn) setHintId(null);
  }, [isHumanTurn]);

  useEffect(() => {
    if (state.screen !== "gameover" || recorded.current) return;
    recorded.current = true;
    const human = state.players[0];
    const didBhabhi = state.bhabhiId === 0;
    const firstOut = !didBhabhi && human?.outOrder === 1;
    const escaped = Boolean(human?.isOut) && !didBhabhi;
    recordGameResult(didBhabhi, firstOut, escaped);
    if (didBhabhi) sound.lose();
    else sound.win();
  }, [state.screen, state.bhabhiId, state.players]);

  const startGame = useCallback(
    (playerCount: number, playerName: string) => {
      recorded.current = false;
      setHintId(null);
      sound.unlock();
      sound.click();
      savePrefs({
        playerName: playerName.trim() || "You",
        playerCount,
        soundEnabled: state.soundEnabled,
        difficulty: state.difficulty,
        aiSpeed: state.aiSpeed,
      });
      dispatch({ type: "START_GAME", playerCount, playerName });
    },
    [state.soundEnabled, state.difficulty, state.aiSpeed],
  );

  const playCard = useCallback(
    (cardOrId: Card | string) => {
      if (!humanTurn(state)) return;
      const player = state.players[state.currentPlayerIndex];
      const card =
        typeof cardOrId === "string" ? player?.hand.find((c) => c.id === cardOrId) : cardOrId;
      if (!card) return;
      const legal = getPlayableCards(player?.hand ?? [], state.leadSuit);
      const ok = legal.some((c) => c.id === card.id);
      if (!ok) {
        sound.error();
        if (shakeTimer.current) window.clearTimeout(shakeTimer.current);
        setShakeId(card.id);
        shakeTimer.current = window.setTimeout(() => {
          setShakeId(null);
          shakeTimer.current = null;
        }, 420);
        return;
      }
      sound.playCard();
      setHintId(null);
      dispatch({ type: "PLAY_CARD", card });
    },
    [state],
  );

  const hint = useCallback(() => {
    if (!humanTurn(state)) return;
    const player = state.players[state.currentPlayerIndex];
    const ctx = buildAIContext(state, player.id);
    const card = chooseAICard(player.hand, state.leadSuit, state.currentTrick, ctx);
    setHintId(card.id);
    sound.click();
  }, [state]);

  const toggleSound = useCallback(() => {
    const next = !state.soundEnabled;
    sound.setEnabled(next);
    if (next) {
      sound.unlock();
      sound.click();
    }
    dispatch({ type: "SET_SOUND", enabled: next });
  }, [state.soundEnabled]);

  const setDifficulty = useCallback((difficulty: Difficulty) => {
    dispatch({ type: "SET_DIFFICULTY", difficulty });
    sound.select();
  }, []);

  const setAiSpeed = useCallback((speed: 1 | 2 | 3) => {
    dispatch({ type: "SET_AI_SPEED", aiSpeed: speed });
    sound.select();
  }, []);

  const quitToMenu = useCallback(() => {
    setShowQuit(false);
    recorded.current = false;
    dispatch({ type: "QUIT_TO_MENU" });
  }, []);

  const playAgain = useCallback(() => {
    recorded.current = false;
    setHintId(null);
    sound.click();
    dispatch({ type: "PLAY_AGAIN" });
  }, []);

  const playableIds = useMemo(() => {
    if (!humanTurn(state)) return new Set<string>();
    const currentPlayer = state.players[state.currentPlayerIndex];
    const hand = currentPlayer?.hand ?? [];
    return new Set(getPlayableCards(hand, state.leadSuit).map((c) => c.id));
  }, [
    state.screen,
    state.phase,
    state.currentPlayerIndex,
    state.leadSuit,
    state.players[state.currentPlayerIndex]?.hand,
  ]);

  return {
    state,
    playableIds,
    isHumanTurn,
    shakeId,
    hintId,
    showRules,
    setShowRules,
    showQuit,
    setShowQuit,
    startGame,
    playCard,
    hint,
    toggleSound,
    setDifficulty,
    setAiSpeed,
    quitToMenu,
    playAgain,
  };
}
