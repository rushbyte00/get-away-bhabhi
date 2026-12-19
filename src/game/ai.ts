import { RANK_VALUES, suitCount } from "./cards";
import type { Card, Difficulty, GameState, PlayedCard, Rank, Suit } from "./types";

export interface AISeat {
  id: number;
  handCount: number;
  isOut: boolean;
}

export interface AIContext {
  difficulty: Difficulty;
  trickNumber: number;
  maafTurn: boolean;
  currentPlayerId: number;
  seats: AISeat[];
  activeCount: number;
  voidSuits: Record<number, Suit[]>;
  discarded: Card[];
}

export function buildAIContext(state: GameState, playerId: number): AIContext {
  let activeCount = 0;
  const seats: AISeat[] = state.players.map((p) => {
    if (!p.isOut) activeCount += 1;
    return { id: p.id, handCount: p.hand.length, isOut: p.isOut };
  });
  return {
    difficulty: state.difficulty,
    trickNumber: state.trickNumber,
    maafTurn: state.trickNumber === 1 && !state.firstThokuForgiven,
    currentPlayerId: playerId,
    seats,
    activeCount,
    voidSuits: state.voidSuits,
    discarded: state.discardedCards,
  };
}

interface AIProfile {
  risk: number;
  shed: number;
  noise: number;
}

const PROFILES: Record<Difficulty, AIProfile> = {
  cautious: { risk: 640, shed: 0.55, noise: 1.5 },
  average: { risk: 520, shed: 0.6, noise: 4 },
  reckless: { risk: 360, shed: 0.9, noise: 9 },
};

const SUITS: Suit[] = ["spades", "hearts", "diamonds", "clubs"];
const RANKS: Rank[] = ["A", "K", "Q", "J", "10", "9", "8", "7", "6", "5", "4", "3", "2"];

interface UnseenInfo {
  /** Cards that could still be in opponents' hands (not mine, not discarded, not in the current trick). */
  total: number;
  bySuit: Record<Suit, number[]>;
}

function rankOf(card: Card): number {
  return RANK_VALUES[card.rank];
}

function buildUnseen(hand: Card[], trick: PlayedCard[], ctx: AIContext): UnseenInfo {
  const known = new Set<string>();
  for (const c of hand) known.add(c.id);
  for (const c of ctx.discarded) known.add(c.id);
  for (const p of trick) known.add(p.card.id);

  const bySuit: Record<Suit, number[]> = {
    spades: [],
    hearts: [],
    diamonds: [],
    clubs: [],
  };
  let total = 0;
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      if (known.has(`${rank}-${suit}`)) continue;
      bySuit[suit].push(RANK_VALUES[rank]);
      total += 1;
    }
  }
  return { total, bySuit };
}

/** P(none of `setSize` unseen cards sit in a hand of `handSize` from `total` unseen cards). */
function probNone(total: number, setSize: number, handSize: number): number {
  if (handSize <= 0) return 1;
  if (setSize <= 0) return 1;
  if (total <= 0) return 1;
  if (handSize > total - setSize) return 0;
  let p = 1;
  for (let i = 0; i < handSize; i++) {
    p *= (total - setSize - i) / (total - i);
  }
  return p <= 0 ? 0 : p;
}

function isKnownVoid(seatId: number, suit: Suit, ctx: AIContext): boolean {
  return (ctx.voidSuits[seatId] ?? []).includes(suit);
}

/** Probability that `seat` is void in `suit` (0 if they are known to hold it). */
function voidProb(seat: AISeat, suit: Suit, ctx: AIContext, info: UnseenInfo): number {
  if (seat.isOut || seat.handCount <= 0) return 0;
  if (isKnownVoid(seat.id, suit, ctx)) return 1;
  const k = info.bySuit[suit].length;
  if (k === 0) return 1;
  if (k >= info.total) return 0;
  return probNone(info.total, k, seat.handCount);
}

/** Probability that `seat` holds no card of `suit` lower than `rank` (includes being void). */
function noLowerProb(
  seat: AISeat,
  suit: Suit,
  rank: number,
  ctx: AIContext,
  info: UnseenInfo,
): number {
  if (seat.isOut || seat.handCount <= 0) return 1;
  if (isKnownVoid(seat.id, suit, ctx)) return 1;
  const lower = info.bySuit[suit].filter((v) => v < rank).length;
  if (lower === 0) return 1;
  if (lower >= info.total) return 0;
  return probNone(info.total, lower, seat.handCount);
}

/** Active players who still have to play in this trick, in play order. */
function playersAfter(ctx: AIContext, trick: PlayedCard[]): AISeat[] {
  const n = ctx.seats.length;
  if (n <= 0) return [];
  const played = new Set(trick.map((p) => p.playerId));
  const left = Math.max(0, ctx.activeCount - trick.length - 1);
  const out: AISeat[] = [];
  for (let step = 1; step < n && out.length < left; step++) {
    const id = (ctx.currentPlayerId + step) % n;
    const seat = ctx.seats.find((s) => s.id === id);
    if (!seat || seat.isOut || played.has(seat.id)) continue;
    out.push(seat);
  }
  return out;
}

function currentWinningRank(trick: PlayedCard[], leadSuit: Suit): number {
  let best = -1;
  for (const play of trick) {
    if (play.card.suit !== leadSuit) continue;
    const r = RANK_VALUES[play.card.rank];
    if (r > best) best = r;
  }
  return best;
}

/**
 * How dangerous a card is to keep: high cards win piles (bad), and a card
 * that is already the boss (no unseen higher card) is far more dangerous,
 * especially in a long suit you will be forced to follow.
 */
function cardDanger(card: Card, hand: Card[], info: UnseenInfo): number {
  const v = rankOf(card);
  const higher = info.bySuit[card.suit].filter((x) => x > v).length;
  const suitLen = suitCount(hand, card.suit);
  let score = v * 6;
  if (higher === 0) score += 42 + (suitLen - 1) * 5;
  else if (higher === 1) score += 16;
  else if (higher === 2) score += 6;
  return score;
}

/**
 * How valuable a card is to get rid of. Shedding the last card of a suit
 * also creates a future void, which unlocks safe Thoku dumps.
 */
function discardScore(card: Card, hand: Card[], info: UnseenInfo): number {
  const suitLen = suitCount(hand, card.suit);
  return cardDanger(card, hand, info) + (suitLen === 1 ? 34 : 0);
}

function maxBy(cards: Card[], score: (c: Card) => number): Card {
  let best = cards[0];
  let bestScore = -Infinity;
  for (const c of cards) {
    const s = score(c);
    if (s > bestScore) {
      bestScore = s;
      best = c;
    }
  }
  return best;
}

function minBy(cards: Card[], score: (c: Card) => number): Card {
  let best = cards[0];
  let bestScore = Infinity;
  for (const c of cards) {
    const s = score(c);
    if (s < bestScore) {
      bestScore = s;
      best = c;
    }
  }
  return best;
}

/** Opening turn (Thoku Maaf): every card is discarded, so shed the most dangerous cards. */
function chooseMaaf(
  hand: Card[],
  leadSuit: Suit | null,
  info: UnseenInfo,
  profile: AIProfile,
): Card {
  const noise = Math.min(profile.noise, 2);
  const score = (c: Card) => discardScore(c, hand, info) + Math.random() * noise;
  if (leadSuit) {
    const ofSuit = hand.filter((c) => c.suit === leadSuit);
    if (ofSuit.length > 0) return maxBy(ofSuit, score);
  }
  return maxBy(hand, score);
}

function leadScore(
  card: Card,
  hand: Card[],
  info: UnseenInfo,
  ctx: AIContext,
  profile: AIProfile,
): number {
  const r = rankOf(card);
  const suit = card.suit;
  const followers = playersAfter(ctx, []);
  const rand = Math.random() * profile.noise;

  // Two players left: the endgame high-card rule decides the outcome.
  if (ctx.activeCount <= 2 && followers.length === 1) {
    const opp = followers[0];
    const v = voidProb(opp, suit, ctx, info);
    const a = noLowerProb(opp, suit, r, ctx, info);
    const forcedAbove = Math.max(0, a - v); // opponent holds the suit but nothing lower
    const hasLower = Math.max(0, 1 - a);

    if (opp.handCount === 1) {
      // Opponent goes out on my lead. I only win if they must overtake me.
      return (
        (1 - forcedAbove) * 600 - forcedAbove * 500 - discardScore(card, hand, info) * 0.15 + rand
      );
    }
    if (hand.length === 1) {
      // I go out on this lead: Bhabhi if opponent can play lower, safe if forced above.
      return (
        hasLower * 900 + v * 420 - forcedAbove * 520 - discardScore(card, hand, info) * 0.2 + rand
      );
    }
  }

  // Model the chance that a Thoku happens before anyone overtakes my card:
  // that is exactly the chance that I end up taking the pile.
  let q = 1;
  let takeProb = 0;
  for (const seat of followers) {
    const v = voidProb(seat, suit, ctx, info);
    takeProb += q * v;
    const a = noLowerProb(seat, suit, r, ctx, info);
    q *= 1 - a;
    if (q <= 1e-9) break;
  }

  return takeProb * profile.risk - discardScore(card, hand, info) * profile.shed + rand;
}

function chooseLead(hand: Card[], info: UnseenInfo, ctx: AIContext, profile: AIProfile): Card {
  return minBy(hand, (c) => leadScore(c, hand, info, ctx, profile));
}

/** Void in the led suit: a Thoku ends the trick immediately and can never win, so dump the worst card. */
function chooseDump(hand: Card[], info: UnseenInfo, profile: AIProfile): Card {
  return maxBy(hand, (c) => discardScore(c, hand, info) + Math.random() * profile.noise * 0.5);
}

function chooseFollow(
  hand: Card[],
  leadSuit: Suit,
  trick: PlayedCard[],
  info: UnseenInfo,
  ctx: AIContext,
  profile: AIProfile,
): Card {
  const ofSuit = hand.filter((c) => c.suit === leadSuit);
  const winRank = currentWinningRank(trick, leadSuit);
  const after = playersAfter(ctx, trick);
  const isLast = after.length === 0;
  const rand = () => Math.random() * profile.noise;

  // Two players left: the endgame high-card rule decides who is Bhabhi.
  if (ctx.activeCount <= 2 && trick.length === 1) {
    const oppSeat = ctx.seats.find((s) => s.id === trick[0].playerId);
    const oppGoingOut = (oppSeat?.handCount ?? 1) === 0;
    if (oppGoingOut) {
      // Opponent emptied their hand with this card. Stay below it so their
      // higher card makes them the Bhabhi; otherwise we are forced to overtake.
      const under = ofSuit.filter((c) => rankOf(c) < winRank);
      if (under.length > 0) return maxBy(under, (c) => cardDanger(c, hand, info));
      return minBy(ofSuit, rankOf);
    }
    if (hand.length === 1) {
      const under = ofSuit.filter((c) => rankOf(c) < winRank);
      return under.length > 0 ? under[0] : ofSuit[0];
    }
  }

  if (isLast) {
    // Nobody can Thoku after me: when everyone follows suit all cards are
    // discarded, so shed the most dangerous led-suit card.
    return maxBy(ofSuit, (c) => cardDanger(c, hand, info) + rand());
  }

  const under = ofSuit.filter((c) => rankOf(c) < winRank);
  if (under.length > 0) {
    // Duck under the current highest card, shedding the most dangerous card
    // that still stays safely below it.
    return maxBy(under, (c) => cardDanger(c, hand, info) + rand());
  }

  // Forced to overtake: play the lowest card so a later follower can beat it.
  return minBy(ofSuit, rankOf);
}

export function chooseAICard(
  hand: Card[],
  leadSuit: Suit | null,
  trick: PlayedCard[],
  ctx: AIContext,
): Card {
  if (hand.length <= 1) return hand[0];

  const profile = PROFILES[ctx.difficulty] ?? PROFILES.average;
  const info = buildUnseen(hand, trick, ctx);

  if (ctx.maafTurn) return chooseMaaf(hand, leadSuit, info, profile);

  if (!leadSuit) return chooseLead(hand, info, ctx, profile);

  const ofSuit = hand.filter((c) => c.suit === leadSuit);
  if (ofSuit.length === 0) return chooseDump(hand, info, profile);

  return chooseFollow(hand, leadSuit, trick, info, ctx, profile);
}
