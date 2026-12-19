import { memo, type CSSProperties } from "react";
import { cardName, isRed, SUIT_SYMBOL } from "../game/cards";
import type { Card } from "../game/types";
import { cn } from "../utils/cn";

type CardSize = "xs" | "sm" | "md" | "lg";

const SIZE: Record<
  CardSize,
  { w: number; h: number; r: number; idx: number; pip: number; corner: number }
> = {
  xs: { w: 30, h: 42, r: 4, idx: 9, pip: 12, corner: 2 },
  sm: { w: 58, h: 82, r: 7, idx: 13, pip: 26, corner: 5 },
  md: { w: 74, h: 104, r: 8, idx: 16, pip: 32, corner: 6 },
  lg: { w: 86, h: 122, r: 10, idx: 18, pip: 38, corner: 7 },
};

interface PlayingCardProps {
  card?: Card;
  faceDown?: boolean;
  size?: CardSize;
  selected?: boolean;
  playable?: boolean;
  dimmed?: boolean;
  hinted?: boolean;
  winning?: boolean;
  shaking?: boolean;
  onClick?: () => void;
  className?: string;
  style?: CSSProperties;
}

function Face({ card, size }: { card: Card; size: CardSize }) {
  const s = SIZE[size];
  const red = isRed(card.suit);
  const color = red ? "#c41e3a" : "#16161a";
  const symbol = SUIT_SYMBOL[card.suit];
  const fancyAce = card.rank === "A" && card.suit === "spades" && size !== "xs";

  return (
    <div className="relative h-full w-full overflow-hidden" style={{ color }}>
      <div
        className="absolute left-0 top-0 flex flex-col items-center font-extrabold leading-none"
        style={{
          left: s.corner,
          top: s.corner - 1,
          fontSize: s.idx,
          letterSpacing: card.rank === "10" ? -1 : 0,
        }}
      >
        <span>{card.rank}</span>
        <span style={{ fontSize: s.idx * 0.92, marginTop: -1 }}>{symbol}</span>
      </div>
      <div
        className="absolute flex flex-col items-center font-extrabold leading-none"
        style={{
          right: s.corner,
          bottom: s.corner - 1,
          fontSize: s.idx,
          transform: "rotate(180deg)",
          letterSpacing: card.rank === "10" ? -1 : 0,
        }}
      >
        <span>{card.rank}</span>
        <span style={{ fontSize: s.idx * 0.92, marginTop: -1 }}>{symbol}</span>
      </div>

      {fancyAce ? (
        <div className="absolute inset-0 flex items-center justify-center">
          <svg width={s.pip * 1.55} height={s.pip * 1.7} viewBox="0 0 64 72" fill="currentColor">
            <path d="M32 4C24 20 8 32 8 46c0 10 7 18 16 20l-4 6h24l-4-6c9-2 16-10 16-20C56 32 40 20 32 4z" />
            <circle cx="32" cy="44" r="5" fill="#d4af37" />
          </svg>
        </div>
      ) : size === "xs" ? null : (
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ fontSize: s.pip, lineHeight: 1 }}
        >
          {["J", "Q", "K"].includes(card.rank) ? (
            <div className="flex flex-col items-center">
              <span className="font-extrabold" style={{ fontSize: s.pip * 0.72 }}>
                {card.rank}
              </span>
              <span style={{ fontSize: s.pip * 0.7, marginTop: -4 }}>{symbol}</span>
            </div>
          ) : (
            <span>{symbol}</span>
          )}
        </div>
      )}
    </div>
  );
}

function Back() {
  return (
    <div className="card-back h-full w-full">
      <div className="card-back-inner">
        <div className="card-back-monogram">G</div>
      </div>
    </div>
  );
}

function PlayingCardInner({
  card,
  faceDown = false,
  size = "md",
  selected = false,
  playable = false,
  dimmed = false,
  hinted = false,
  winning = false,
  shaking = false,
  onClick,
  className,
  style,
}: PlayingCardProps) {
  const s = SIZE[size];
  const clickable = Boolean(onClick);
  const showFace = !faceDown && card;

  return (
    <button
      type="button"
      onClick={onClick}
      tabIndex={clickable ? 0 : -1}
      aria-label={showFace && card ? cardName(card) : "Face-down card"}
      className={cn(
        "playing-card relative shrink-0 select-none",
        clickable && "playing-card-clickable",
        selected && "playing-card-selected",
        playable && "playing-card-playable",
        dimmed && "playing-card-dim",
        hinted && "playing-card-hint",
        winning && "playing-card-win",
        shaking && "animate-shake",
        className,
      )}
      style={{
        width: s.w,
        height: s.h,
        borderRadius: s.r,
        ...style,
      }}
    >
      {showFace && card ? <Face card={card} size={size} /> : <Back />}
    </button>
  );
}

export const PlayingCard = memo(PlayingCardInner);
