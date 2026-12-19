import { cn } from "../utils/cn";
import { Logo } from "./Logo";
import { PlayingCard } from "./PlayingCard";
import type { Player } from "../game/types";

interface GameOverScreenProps {
  players: Player[];
  bhabhiId: number | null;
  onAgain: () => void;
  onMenu: () => void;
}

export function GameOverScreen({ players, bhabhiId, onAgain, onMenu }: GameOverScreenProps) {
  const humanLost = bhabhiId === 0;
  const human = players.find((p) => p.isHuman);
  const bhabhi = players.find((p) => p.id === bhabhiId);
  const bhabhiEmpty = (bhabhi?.hand.length ?? 0) === 0;
  const ranked = [...players].sort((a, b) => {
    if (a.id === bhabhiId) return 1;
    if (b.id === bhabhiId) return -1;
    const ao = a.outOrder ?? 99;
    const bo = b.outOrder ?? 99;
    return ao - bo;
  });

  return (
    <div className="menu-shell">
      <div className="menu-vignette" />
      <div className="menu-ornament" />
      <main className="gameover-main">
        <div
          className={cn("gameover-card", humanLost ? "gameover-card-lose" : "gameover-card-win")}
        >
          <section className="gameover-hero">
            <div className="gameover-crest">
              <Logo variant="crest" size="md" />
              <div className="gameover-cards" aria-hidden="true">
                <div className="-rotate-8">
                  <PlayingCard card={{ id: "go-a", rank: "A", suit: "spades" }} size="sm" />
                </div>
                <div className="-ml-6 rotate-6">
                  <PlayingCard faceDown size="sm" />
                </div>
              </div>
            </div>

            <p className="kicker">
              {humanLost
                ? bhabhiEmpty
                  ? "Caught by the endgame rule"
                  : "Last one holding cards"
                : "You got away"}
            </p>
            <h1 className="gameover-title">
              {humanLost ? "You are the Bhabhi" : `${bhabhi?.name ?? "Someone"} is the Bhabhi`}
            </h1>
            <p className="gameover-text">
              {humanLost
                ? bhabhiEmpty
                  ? "You emptied your hand, but your last card was higher than your rival's — the endgame rule makes you the Bhabhi. Shake it off — deal again."
                  : "Everyone else dumped their hands. The pile stayed with you. Shake it off — deal again."
                : bhabhiEmpty
                  ? "They emptied their hand, but their last card was higher than the final rival's — the endgame rule makes them the Bhabhi."
                  : "The last player still holding cards takes the title. The rest of the table is safe."}
            </p>

            <div className="gameover-result-chip">
              <span className="gameover-result-label">Your result</span>
              <span className="gameover-result-value">
                {humanLost
                  ? "Bhabhi"
                  : human?.outOrder
                    ? `Safe · ${ordinal(human.outOrder)} out`
                    : "Safe"}
              </span>
            </div>
          </section>

          <section className="gameover-board" aria-label="Final standings">
            <div className="gameover-board-head">
              <h2 className="font-display text-xl text-ivory">Final standings</h2>
              <span className="menu-count-badge">{players.length} players</span>
            </div>

            <ol className="gameover-list">
              {ranked.map((p, i) => {
                const isB = p.id === bhabhiId;
                const place = isB ? "Bhabhi" : ordinal(p.outOrder ?? i + 1);
                const initial = p.name.trim().slice(0, 1).toUpperCase() || "?";
                return (
                  <li
                    key={p.id}
                    className={cn(
                      "rank-row",
                      isB && "rank-row-bhabhi",
                      p.isHuman && "rank-row-you",
                    )}
                  >
                    <span className={cn("rank-pos", isB && "rank-pos-bhabhi")}>
                      {isB ? "♛" : i + 1}
                    </span>
                    <span className="rank-avatar">{initial}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium text-ivory">
                        {p.name}
                        {p.isHuman && <span className="rank-you-tag">You</span>}
                      </span>
                      <span className="block text-[10px] uppercase tracking-[0.14em] text-ivory/40">
                        {place}
                      </span>
                    </span>
                    <span className={cn("rank-tag", isB && "rank-tag-bhabhi")}>
                      {isB
                        ? p.hand.length > 0
                          ? `${p.hand.length} ${p.hand.length === 1 ? "card" : "cards"}`
                          : "High card"
                        : "Safe"}
                    </span>
                  </li>
                );
              })}
            </ol>

            <div className="gameover-actions">
              <button type="button" className="btn-gold flex-1" onClick={onAgain}>
                Deal again
              </button>
              <button type="button" className="btn-ghost flex-1" onClick={onMenu}>
                Main menu
              </button>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

function ordinal(n: number): string {
  if (n === 1) return "1st";
  if (n === 2) return "2nd";
  if (n === 3) return "3rd";
  return `${n}th`;
}
