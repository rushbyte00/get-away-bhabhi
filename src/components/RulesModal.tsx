import { SUIT_SYMBOL } from "../game/cards";
import { Logo } from "./Logo";
import { PlayingCard } from "./PlayingCard";
import type { Card, Suit } from "../game/types";

function c(rank: Card["rank"], suit: Suit): Card {
  return { id: `${rank}-${suit}-ex`, rank, suit };
}

interface RulesModalProps {
  onClose: () => void;
}

export function RulesModal({ onClose }: RulesModalProps) {
  return (
    <div className="modal-scrim" onClick={onClose}>
      <div
        className="modal-panel rules-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-labelledby="rules-title"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <Logo variant="mark" size="sm" />
            <div>
              <p className="kicker">How to play</p>
              <h2 id="rules-title" className="font-display text-3xl text-ivory">
                Get Away <span className="text-gold-400">·</span> Bhabhi
              </h2>
            </div>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div className="mt-6 grid gap-5 text-sm leading-relaxed text-ivory/80 md:grid-cols-2">
          <section className="rule-card">
            <h3>Objective</h3>
            <p>
              Dump every card in your hand. Players who empty their hand are{" "}
              <strong className="text-gold-400">safe</strong>. The last player still holding cards
              is the <strong className="text-gold-400">Bhabhi</strong> — the loser.
            </p>
          </section>
          <section className="rule-card">
            <h3>Dealing</h3>
            <p>
              A full 52-card deck is dealt as evenly as possible to <strong>3–8 players</strong>.
              Whoever holds the <strong>Ace of Spades {SUIT_SYMBOL.spades}</strong> leads the first
              round with any card.
            </p>
          </section>
          <section className="rule-card">
            <h3>A round</h3>
            <ol className="ml-4 list-decimal space-y-1">
              <li>
                The leader plays any card. That suit = <strong>led suit</strong>.
              </li>
              <li>Must follow the led suit if you have it.</li>
              <li>
                <strong>THOKU:</strong> If void (no led-suit card), throw ANY card. That is a{" "}
                <strong>Thoku</strong> card — it <strong>cannot win</strong>. From the second turn
                onward, a Thoku stops the trick immediately: only led-suit cards compete and the
                highest led-suit card wins the pile.
              </li>
              <li>
                <strong>First turn — Thoku Maaf:</strong> The opening turn is always Maaf. Every
                active player plays a card and <strong>all cards are discarded</strong>, even if
                Thokus are played. No one takes the pile. Normal Thoku rules apply from the second
                turn.
              </li>
            </ol>
          </section>
          <section className="rule-card">
            <h3>Who takes the cards</h3>
            <p>
              <strong>If a Thoku was played (second turn onward):</strong> Only led-suit cards
              compete. The highest led-suit card wins and takes <strong>every card played</strong>,
              including all Thoku dumps. That player adds them to their hand and leads next.
            </p>
            <p className="mt-2">
              <strong>First turn — Thoku Maaf:</strong> The opening turn is always Maaf — every
              player plays and all cards are discarded, even if Thokus are played. No one takes the
              pile.
            </p>
            <p className="mt-2">
              <strong>If no Thoku (complete suit):</strong> All cards are <strong>discarded</strong>
              . No winner takes anything. The player who played the highest led-suit card leads the
              next round.
            </p>
          </section>
        </div>

        <section className="rule-card mt-5">
          <h3>Thoku Example</h3>
          <p className="mb-3 text-ivory/70">
            A later turn — spades led. P3 has no Spades, so plays ♥K as THOKU. The round stops
            immediately. Only Spades compete.
          </p>
          <div className="flex flex-wrap items-end gap-4">
            <ExamplePile label="P1 leads" card={c("2", "spades")} />
            <ExamplePile label="P2" card={c("4", "spades")} />
            <ExamplePile label="P3 THOKU" card={c("K", "hearts")} />
            <ExamplePile label="P4 wins" card={c("7", "spades")} win />
          </div>
          <p className="mt-3 text-ivory/70">
            {SUIT_SYMBOL.spades}7 is the highest spade, so Player 4 takes all four cards — including
            the ♥K — and leads next.
          </p>
        </section>

        <section className="rule-card mt-5">
          <h3>Key rules</h3>
          <ul className="ml-4 list-disc space-y-1 text-sm text-ivory/80">
            <li>
              No trump suit. A &gt; K &gt; Q &gt; J &gt; 10 &gt; 9 &gt; 8 &gt; 7 &gt; 6 &gt; 5 &gt;
              4 &gt; 3 &gt; 2.
            </li>
            <li>Winning = BAD. You take cards back into your hand. Try to avoid winning.</li>
            <li>
              Endgame high-card rule: if only 2 players remain and one empties their hand in the
              final trick with a higher card than the other player's last card, that emptied player
              is the Bhabhi.
            </li>
          </ul>
        </section>

        <p className="mt-5 text-center text-xs tracking-wide text-ivory/45">
          Rank: A &gt; K &gt; Q &gt; J &gt; 10 &gt; 9 &gt; 8 &gt; 7 &gt; 6 &gt; 5 &gt; 4 &gt; 3 &gt;
          2 · No trump suit · THOKU stops round · First turn is Thoku Maaf · Endgame high-card rule
        </p>
      </div>
    </div>
  );
}

function ExamplePile({ label, card, win = false }: { label: string; card: Card; win?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <PlayingCard card={card} size="sm" winning={win} />
      <span className={win ? "text-gold-400 text-xs font-semibold" : "text-ivory/50 text-xs"}>
        {label}
      </span>
    </div>
  );
}
