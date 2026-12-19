import { memo, useMemo, type CSSProperties } from "react";
import { SUIT_NAME, SUIT_SYMBOL } from "../game/cards";
import { getActivePlayers } from "../game/engine";
import type { GameState, Player, Reaction } from "../game/types";
import { Logo } from "./Logo";
import { PlayingCard } from "./PlayingCard";
import { cn } from "../utils/cn";

interface GameScreenProps {
  state: GameState;
  playableIds: Set<string>;
  isHumanTurn: boolean;
  shakeId: string | null;
  hintId: string | null;
  onPlay: (id: string) => void;
  onHint: () => void;
  onRules: () => void;
  onSound: () => void;
  onQuit: () => void;
}

export const GameScreen = memo(function GameScreen({
  state,
  playableIds,
  isHumanTurn,
  shakeId,
  hintId,
  onPlay,
  onHint,
  onRules,
  onSound,
  onQuit,
}: GameScreenProps) {
  const human = state.players[0];
  const opponents = state.players.slice(1);
  const active = getActivePlayers(state.players);
  const dealing = state.phase === "dealing";
  const humanCardCount = human?.hand.length ?? 0;
  const leadIsRed = state.leadSuit === "hearts" || state.leadSuit === "diamonds";

  const seats = useMemo(() => layoutOpponents(opponents.length), [opponents.length]);

  const statusText = human?.isOut
    ? "You're safe — sit back and watch"
    : isHumanTurn
      ? "Your turn — play a card"
      : state.message;

  return (
    <div className="game-shell">
      <header className="game-topbar">
        <div className="topbar-brand">
          <Logo variant="mark" size="sm" />
          <div>
            <h1 className="font-display text-lg leading-none text-ivory">Get Away</h1>
            <p className="text-[10px] uppercase tracking-[0.22em] text-gold-400/70">Bhabhi</p>
          </div>
        </div>

        <div className="topbar-stats">
          <Meta label="Round" value={String(state.trickNumber)} />
          <Meta label="In play" value={`${active.length}/${state.players.length}`} />
          {state.leadSuit ? (
            <Meta
              label="Led suit"
              value={`${SUIT_SYMBOL[state.leadSuit]} ${SUIT_NAME[state.leadSuit]}`}
              red={leadIsRed}
            />
          ) : (
            <Meta label="Led suit" value="Waiting for lead" />
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="icon-btn"
            onClick={onSound}
            aria-label="Sound"
            aria-pressed={state.soundEnabled}
            title={state.soundEnabled ? "Mute sound" : "Unmute sound"}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M4 10v4h4l5 4V6l-5 4H4z" />
              {state.soundEnabled ? (
                <>
                  <path d="M16 9.5a3.5 3.5 0 0 1 0 5" />
                  <path d="M18.5 7a7 7 0 0 1 0 10" />
                </>
              ) : (
                <path d="M16 10l5 5M21 10l-5 5" />
              )}
            </svg>
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={onRules}
            aria-label="Rules"
            title="How to play"
          >
            ?
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={onQuit}
            aria-label="Quit"
            title="Leave the table"
          >
            ☰
          </button>
        </div>
      </header>

      <div className="table-wrap">
        <div className="felt-table">
          <div className="felt-sheen" />
          <div className="felt-rail" />
          <div className="table-crest">
            <span>GET AWAY</span>
            <small>Highest of the led suit takes all</small>
          </div>

          {opponents.map((p, i) => (
            <OpponentSeat
              key={p.id}
              player={p}
              style={seats[i]}
              isTurn={state.currentPlayerIndex === p.id && state.phase === "awaiting"}
              isWinner={state.highlightedWinnerId === p.id}
              dealing={dealing}
              reaction={state.reactions[p.id]}
            />
          ))}

          <div className="trick-stage">
            {dealing ? (
              <div className="dealing-stack">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className="dealing-card"
                    style={{
                      transform: `translate(-50%, -50%) rotate(${(i - 2) * 6}deg)`,
                      animationDelay: `${i * 80}ms`,
                    }}
                  >
                    <PlayingCard faceDown size="sm" />
                  </div>
                ))}
                <p className="dealing-label">Shuffling & dealing</p>
              </div>
            ) : state.currentTrick.length === 0 ? (
              <div className="trick-empty">
                <p className="text-ivory/70">{state.message}</p>
                <p className="text-xs text-ivory/40">{state.subMessage}</p>
              </div>
            ) : (
              <div className={cn("trick-fan", state.currentTrick.length > 5 && "trick-fan-dense")}>
                {state.currentTrick.map((play, i) => {
                  const owner = state.players[play.playerId];
                  const win = state.highlightedWinnerId === play.playerId;
                  const n = state.currentTrick.length;
                  const dense = n > 5;
                  const rot = (i - (n - 1) / 2) * (dense ? (n > 6 ? 6 : 8) : 18);
                  return (
                    <div
                      key={`${play.card.id}-${i}`}
                      className="trick-card-wrap"
                      style={{ zIndex: win ? 20 : i }}
                    >
                      <div
                        className="trick-card-tilt"
                        style={{
                          transform: `rotate(${rot}deg) translateY(${Math.abs(rot) * 0.4}px)`,
                        }}
                      >
                        <PlayingCard card={play.card} size={dense ? "sm" : "md"} winning={win} />
                      </div>
                      <span className={cn("trick-owner", win && "trick-owner-win")}>
                        {owner?.isHuman ? "You" : owner?.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {state.phase === "resolving" && <div className="resolve-banner">{state.message}</div>}
        </div>
      </div>

      <footer className={cn("hand-dock", isHumanTurn && "hand-dock-turn")}>
        <div className="hand-meta">
          <div className="hand-player">
            <span className="hand-avatar">{(human?.name ?? "Y").slice(0, 1).toUpperCase()}</span>
            <div className="min-w-0">
              <p className="flex items-center gap-2 text-sm font-semibold text-ivory">
                <span className="truncate">{human?.name ?? "You"}</span>
                <span className="hand-count-chip">
                  {humanCardCount} {humanCardCount === 1 ? "card" : "cards"}
                </span>
              </p>
              <p
                className={cn(
                  "flex items-center gap-1.5 text-xs",
                  human?.isOut
                    ? "text-emerald-300/80"
                    : isHumanTurn
                      ? "text-gold-400"
                      : "text-ivory/50",
                )}
              >
                {isHumanTurn && !human?.isOut && <span className="turn-dot" aria-hidden="true" />}
                {statusText}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {state.leadSuit && !dealing && (
              <div className={cn("suit-chip", leadIsRed && "suit-chip-red")}>
                <span className="suit-chip-dot" aria-hidden="true" />
                Follow {SUIT_SYMBOL[state.leadSuit]} {SUIT_NAME[state.leadSuit]}
              </div>
            )}
            <p className="hidden max-w-xs text-right text-xs leading-snug text-ivory/45 lg:block">
              {state.subMessage}
            </p>
            <button
              type="button"
              className="btn-ghost btn-compact"
              disabled={!isHumanTurn}
              onClick={onHint}
            >
              Hint
            </button>
          </div>
        </div>

        <div
          className="hand-fan-wrap"
          style={{ opacity: dealing ? 0.3 : 1, transition: "opacity 0.35s ease" }}
        >
          <div className="hand-fan">
            {(human?.hand ?? []).map((card, i, arr) => {
              const mid = (arr.length - 1) / 2;
              const spread =
                arr.length > 18 ? 20 : arr.length > 14 ? 26 : arr.length > 10 ? 34 : 46;
              const dx = (i - mid) * spread;
              const rot = (i - mid) * Math.min(3.2, 34 / Math.max(arr.length, 1));
              const playable = playableIds.has(card.id);
              const dimmed = isHumanTurn && !playable;
              return (
                <div
                  key={card.id}
                  className="hand-card"
                  style={{
                    transform: `translateX(${dx}px) rotate(${rot}deg)`,
                    zIndex: hintId === card.id ? 80 : i + 1,
                  }}
                >
                  <PlayingCard
                    card={card}
                    size="lg"
                    playable={isHumanTurn && playable}
                    dimmed={dimmed}
                    hinted={hintId === card.id}
                    shaking={shakeId === card.id}
                    onClick={isHumanTurn ? () => onPlay(card.id) : undefined}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </footer>
    </div>
  );
});

const Meta = memo(function Meta({
  label,
  value,
  red = false,
}: {
  label: string;
  value: string;
  red?: boolean;
}) {
  return (
    <div className="stat-pill">
      <span className="stat-pill-label">{label}</span>
      <span className={cn("stat-pill-value", red && "stat-pill-value-red")}>{value}</span>
    </div>
  );
});

const OpponentSeat = memo(function OpponentSeat({
  player,
  style,
  isTurn,
  isWinner,
  dealing,
  reaction,
}: {
  player: Player;
  style: CSSProperties;
  isTurn: boolean;
  isWinner: boolean;
  dealing: boolean;
  reaction?: Reaction;
}) {
  const shown = player.isOut ? 0 : Math.max(Math.min(player.hand.length, 8), dealing ? 3 : 0);
  const initial = player.name.trim().slice(0, 1).toUpperCase() || "?";
  const count = player.hand.length;

  return (
    <div
      className={cn(
        "opp-seat",
        isTurn && "opp-seat-turn",
        isWinner && "opp-seat-win",
        player.isOut && "opp-seat-out",
      )}
      style={style}
    >
      <div className="opp-backs">
        {player.isOut ? (
          <div className="safe-chip">SAFE</div>
        ) : (
          Array.from({ length: shown }).map((_, i) => {
            const offset = i - (shown - 1) / 2;
            return (
              <div
                key={i}
                className="opp-back"
                style={{
                  transform: `translateX(${offset * 8}px) rotate(${offset * 6}deg)`,
                  zIndex: i,
                }}
              >
                <PlayingCard faceDown size="xs" />
              </div>
            );
          })
        )}
      </div>
      <div className="opp-nameplate">
        <span className="opp-avatar">{initial}</span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold leading-tight text-ivory">{player.name}</p>
          <p
            className={cn(
              "text-[10px] leading-tight",
              isTurn ? "font-semibold text-gold-400" : "text-ivory/50",
            )}
          >
            {player.isOut
              ? "Got away"
              : isTurn
                ? "Playing…"
                : `${count} ${count === 1 ? "card" : "cards"}`}
          </p>
        </div>
        {isTurn && <span className="opp-turn-dot" aria-hidden="true" />}
      </div>
      {reaction && (
        <div key={reaction.id} className="opp-reaction" role="status">
          <span className="opp-reaction-emoji" aria-hidden="true">
            {reaction.emoji}
          </span>
          <span className="opp-reaction-text">{reaction.text}</span>
        </div>
      )}
    </div>
  );
});

const OPPONENT_LAYOUTS: Record<number, CSSProperties[]> = {
  1: [{ left: "50%", top: "10%", transform: "translate(-50%, 0)" }],
  2: [
    { left: "14%", top: "20%" },
    { right: "14%", top: "20%", left: "auto" },
  ],
  3: [
    { left: "6%", top: "38%" },
    { left: "50%", top: "7%", transform: "translate(-50%, 0)" },
    { right: "6%", top: "38%", left: "auto" },
  ],
  4: [
    { left: "5%", top: "46%" },
    { left: "17%", top: "9%" },
    { right: "17%", top: "9%", left: "auto" },
    { right: "5%", top: "46%", left: "auto" },
  ],
  5: [
    { left: "3%", top: "50%" },
    { left: "12%", top: "17%" },
    { left: "50%", top: "5%", transform: "translate(-50%, 0)" },
    { right: "12%", top: "17%", left: "auto" },
    { right: "3%", top: "50%", left: "auto" },
  ],
  6: [
    { left: "2%", top: "52%" },
    { left: "9%", top: "21%" },
    { left: "28%", top: "5%", transform: "translate(-50%, 0)" },
    { right: "28%", top: "5%", left: "auto" },
    { right: "9%", top: "21%", left: "auto" },
    { right: "2%", top: "52%", left: "auto" },
  ],
  7: [
    { left: "2%", top: "54%" },
    { left: "7%", top: "27%" },
    { left: "22%", top: "7%" },
    { left: "50%", top: "3%", transform: "translate(-50%, 0)" },
    { right: "22%", top: "7%", left: "auto" },
    { right: "7%", top: "27%", left: "auto" },
    { right: "2%", top: "54%", left: "auto" },
  ],
  8: [
    { left: "2%", top: "56%" },
    { left: "6%", top: "31%" },
    { left: "16%", top: "9%" },
    { left: "50%", top: "3%", transform: "translate(-50%, 0)" },
    { right: "16%", top: "9%", left: "auto" },
    { right: "6%", top: "31%", left: "auto" },
    { right: "2%", top: "56%", left: "auto" },
  ],
};

function layoutOpponents(count: number): CSSProperties[] {
  if (count <= 0) return [];
  return OPPONENT_LAYOUTS[count] ?? OPPONENT_LAYOUTS[8];
}
