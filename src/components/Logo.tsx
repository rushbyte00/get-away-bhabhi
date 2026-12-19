import { memo, type CSSProperties } from "react";
import { LOGO_256, LOGO_64 } from "../assets/logo-data";

export type LogoVariant = "crest" | "mark" | "wordmark";

interface LogoProps {
  variant?: LogoVariant;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
  style?: CSSProperties;
  "aria-label"?: string;
}

const SIZES: Record<LogoProps["size"] & string, number> = {
  xs: 20,
  sm: 28,
  md: 36,
  lg: 48,
  xl: 64,
};

/** The Get Away logo, rendered from the supplied PNG asset. */
export const Logo = memo(function Logo({
  variant = "crest",
  size = "md",
  className,
  style,
  "aria-label": label = "Get Away — Bhabhi",
}: LogoProps) {
  const px = SIZES[size];
  const src = variant === "mark" ? LOGO_64 : LOGO_256;

  return (
    <img
      src={src}
      alt={label}
      className={className}
      style={{ width: px, height: px, display: "block", ...style }}
      width={px}
      height={px}
      loading="eager"
      decoding="async"
    />
  );
});

export default Logo;
