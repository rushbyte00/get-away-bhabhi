import { useMemo, useState } from "react";
import { sound } from "../game/sound";
import { loadStats } from "../game/storage";
import type { Difficulty } from "../game/types";
import type { Card } from "../game/types";
import { Logo } from "./Logo";
import { PlayingCard } from "./PlayingCard";

interface MenuScreenProps {
  playerName: string;
  playerCount: number;
  difficulty: Difficulty;
  aiSpeed: 1 | 2 | 3;
  onStart: (playerCount: number, playerName: string) => void;
  onRules: () => void;
  onSetDifficulty: (difficulty: Difficulty) => void;
  onSetAiSpeed: (speed: 1 | 2 | 3) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

const FAN: Card[] = [
  { id: "m-AS", rank: "A", suit: "spades" },
  { id: "m-KH", rank: "K", suit: "hearts" },
  { id: "m-QD", rank: "Q", suit: "diamonds" },
  { id: "m-JC", rank: "J", suit: "clubs" },
  { id: "m-10S", rank: "10", suit: "spades" },
];

const DIFFICULTIES: { id: Difficulty; label: string; hint: string }[] = [
  { id: "cautious", label: "Cautious", hint: "Counts cards and avoids trouble" },
  { id: "average", label: "Average", hint: "Balanced and unpredictable" },
  { id: "reckless", label: "Reckless", hint: "Dumps high cards and gambles" },
];

const SPEEDS: { id: 1 | 2 | 3; label: string }[] = [
  { id: 1, label: "Slow" },
  { id: 2, label: "Normal" },
  { id: 3, label: "Fast" },
];

export function MenuScreen({
  playerName,
  playerCount,
  difficulty,
  aiSpeed,
  onStart,
  onRules,
  onSetDifficulty,
  onSetAiSpeed,
  soundEnabled,
  onToggleSound,
}: MenuScreenProps) {
  const [name, setName] = useState(playerName);
  const [count, setCount] = useState(playerCount);
  const stats = useMemo(() => loadStats(), []);
  const difficultyHint = DIFFICULTIES.find((d) => d.id === difficulty)?.hint ?? "";

  return (
    <div className="menu-shell">
      <div className="menu-vignette" />
      <div className="menu-ornament" />
      <div className="menu-suit-decor" aria-hidden="true">
        <span>♠</span>
        <span>♥</span>
        <span>♦</span>
        <span>♣</span>
      </div>

      <button
        type="button"
        className="icon-btn menu-sound-btn"
        onClick={onToggleSound}
        aria-label="Sound"
        aria-pressed={soundEnabled}
        title={soundEnabled ? "Mute sound" : "Unmute sound"}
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
          {soundEnabled ? (
            <>
              <path d="M16 9.5a3.5 3.5 0 0 1 0 5" />
              <path d="M18.5 7a7 7 0 0 1 0 10" />
            </>
          ) : (
            <path d="M16 10l5 5M21 10l-5 5" />
          )}
        </svg>
      </button>

      <main className="menu-main">
        <section className="menu-hero">
          <div className="fan-stage">
            {FAN.map((card, i) => {
              const mid = (FAN.length - 1) / 2;
              const rot = (i - mid) * 12;
              const x = (i - mid) * 28;
              const y = Math.abs(i - mid) * 8;
              return (
                <div
                  key={card.id}
                  className="fan-card"
                  style={{
                    transform: `translate(calc(-50% + ${x}px), ${y}px) rotate(${rot}deg)`,
                    zIndex: i,
                    animationDelay: `${i * 70}ms`,
                  }}
                >
                  <PlayingCard card={card} size="md" />
                </div>
              );
            })}
          </div>

          <div className="menu-hero-copy">
            <p className="kicker">Classic Indian Card Game</p>
            <h1 className="menu-title">
              <span>Get Away</span>
              <span className="menu-title-accent">Bhabhi</span>
            </h1>
            <p className="menu-tagline">
              Dump every card. Follow suit if you can. Highest of the led suit takes the whole pile
              — and the last player still holding cards is the Bhabhi.
            </p>
          </div>

          <div className="menu-stats">
            <Stat label="Played" value={stats.gamesPlayed} />
            <span className="menu-stats-divider" aria-hidden="true" />
            <Stat label="First out" value={stats.timesFirstOut} />
            <span className="menu-stats-divider" aria-hidden="true" />
            <Stat label="Bhabhi" value={stats.timesBhabhi} />
          </div>
          <p className="menu-byline">By notknowngamerz</p>
        </section>

        <section className="menu-card menu-setup" aria-label="Game setup">
          <div className="menu-setup-head">
            <Logo variant="mark" size="sm" />
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-2xl leading-none text-ivory">Set the table</h2>
              <p className="mt-1 text-[11px] text-ivory/45">Pick your table, then deal the deck.</p>
            </div>
            <span className="menu-count-badge">{count} players</span>
          </div>

          <div className="menu-field-block">
            <label className="menu-label" htmlFor="player-name">
              Your name
            </label>
            <input
              id="player-name"
              className="field mt-1.5"
              maxLength={16}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="You"
            />
          </div>

          <div className="menu-field-block">
            <div className="menu-label-row">
              <span className="menu-label">Players</span>
              <span className="menu-field-note">~{Math.round(52 / count)} cards each</span>
            </div>
            <div className="menu-seg menu-seg-6 mt-1.5">
              {[3, 4, 5, 6, 7, 8].map((n) => (
                <button
                  key={n}
                  type="button"
                  className={n === count ? "count-btn count-btn-on" : "count-btn"}
                  onClick={() => {
                    setCount(n);
                    sound.select();
                  }}
                  aria-pressed={n === count}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div className="menu-field-block">
            <span className="menu-label">Bot difficulty</span>
            <div className="menu-seg menu-seg-3 mt-1.5">
              {DIFFICULTIES.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  className={d.id === difficulty ? "count-btn count-btn-on" : "count-btn"}
                  onClick={() => onSetDifficulty(d.id)}
                  aria-pressed={d.id === difficulty}
                >
                  {d.label}
                </button>
              ))}
            </div>
            <p className="menu-field-note mt-1.5">{difficultyHint}</p>
          </div>

          <div className="menu-field-block">
            <span className="menu-label">AI speed</span>
            <div className="menu-seg menu-seg-3 mt-1.5">
              {SPEEDS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={s.id === aiSpeed ? "count-btn count-btn-on" : "count-btn"}
                  onClick={() => onSetAiSpeed(s.id)}
                  aria-pressed={s.id === aiSpeed}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="menu-actions">
            <button
              type="button"
              className="btn-gold w-full"
              onClick={() => onStart(count, name.trim() || "You")}
            >
              Deal the cards
            </button>
            <button type="button" className="btn-ghost w-full" onClick={onRules}>
              How to play
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="menu-stat">
      <div className="font-display text-2xl leading-none text-gold-400">{value}</div>
      <div className="mt-1 text-[9px] uppercase tracking-[0.18em] text-ivory/45">{label}</div>
    </div>
  );
}
