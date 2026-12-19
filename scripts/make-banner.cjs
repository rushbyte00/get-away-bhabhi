const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const root = path.join(__dirname, "..");
const outDir = path.join(root, "docs", "brand");
const logoSrc = path.join(root, "src", "assets", "logo.png");

fs.mkdirSync(outDir, { recursive: true });

const logoB64 = fs.readFileSync(logoSrc).toString("base64");
const LOGO_URI = `data:image/png;base64,${logoB64}`;

const GOLD = "#e8c96a";
const GOLD_DEEP = "#d4af37";
const IVORY = "#f3ecdc";
const RED = "#d8495c";

const SPADE =
  "M50 4 C40 26 10 42 10 62 C10 79 24 90 40 85 L31 100 H69 L60 85 C76 90 90 79 90 62 C90 42 60 26 50 4 Z";
const HEART =
  "M50 100 C18 74 0 52 0 29 C0 12 13 0 29 0 C39 0 47 6 50 13 C53 6 61 0 71 0 C87 0 100 12 100 29 C100 52 82 74 50 100 Z";
const DIAMOND = "M50 0 L88 50 L50 100 L12 50 Z";
const CLUB =
  "M50 14 A20 20 0 0 1 67 45 A20 20 0 1 1 61 79 L61 92 L39 92 L39 79 A20 20 0 1 1 33 45 A20 20 0 0 1 50 14 Z";

function suit(x, y, size, d, color, opacity = 1) {
  return `<g transform="translate(${x} ${y}) scale(${size / 100})" opacity="${opacity}">
    <path d="${d}" fill="${color}"/>
  </g>`;
}

function bannerSvg(w, h) {
  const s = h / 640;
  const f = (v) => +(v * s).toFixed(2);
  const cx = w / 2;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <linearGradient id="felt" x1="0" y1="0" x2="0.35" y2="1">
      <stop offset="0" stop-color="#143529"/>
      <stop offset="0.55" stop-color="#0b1d16"/>
      <stop offset="1" stop-color="#050d09"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.05" r="0.85">
      <stop offset="0" stop-color="#e8c96a" stop-opacity="0.18"/>
      <stop offset="0.55" stop-color="#e8c96a" stop-opacity="0.04"/>
      <stop offset="1" stop-color="#e8c96a" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="vignette" cx="0.5" cy="0.5" r="0.75">
      <stop offset="0.55" stop-color="#000000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000000" stop-opacity="0.45"/>
    </radialGradient>
    <linearGradient id="goldline" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#a97f16" stop-opacity="0"/>
      <stop offset="0.2" stop-color="#d4af37"/>
      <stop offset="0.5" stop-color="#f6e2a0"/>
      <stop offset="0.8" stop-color="#d4af37"/>
      <stop offset="1" stop-color="#a97f16" stop-opacity="0"/>
    </linearGradient>
    <pattern id="weave" width="16" height="16" patternUnits="userSpaceOnUse">
      <path d="M0 16 L16 0" stroke="#ffffff" stroke-opacity="0.022" stroke-width="1"/>
    </pattern>
  </defs>

  <rect width="${w}" height="${h}" fill="url(#felt)"/>
  <rect width="${w}" height="${h}" fill="url(#weave)"/>
  <rect width="${w}" height="${h}" fill="url(#glow)"/>
  <rect width="${w}" height="${h}" fill="url(#vignette)"/>

  ${suit(f(-40), f(300), f(360), SPADE, "#ffffff", 0.028)}
  ${suit(f(w - 260), f(-60), f(330), HEART, RED, 0.045)}
  ${suit(f(w - 210), f(400), f(260), CLUB, "#ffffff", 0.03)}
  ${suit(f(60), f(-70), f(220), DIAMOND, RED, 0.04)}

  <rect x="${f(0.5)}" y="${f(0.5)}" width="${w - 1}" height="${h - 1}" fill="none"
        stroke="#d4af37" stroke-opacity="0.22" stroke-width="1"/>
  <rect x="${f(18)}" y="${f(18)}" width="${w - f(36)}" height="${h - f(36)}" rx="${f(14)}"
        fill="none" stroke="url(#goldline)" stroke-opacity="0.75" stroke-width="1.4"/>
  <rect x="${f(26)}" y="${f(26)}" width="${w - f(52)}" height="${h - f(52)}" rx="${f(10)}"
        fill="none" stroke="${GOLD}" stroke-opacity="0.1" stroke-width="1"/>

  <circle cx="${f(232)}" cy="${f(300)}" r="${f(112)}" fill="#000000" fill-opacity="0.25"/>
  <circle cx="${f(232)}" cy="${f(300)}" r="${f(112)}" fill="none" stroke="url(#goldline)"
          stroke-opacity="0.55" stroke-width="${f(1.6)}"/>
  <image href="${LOGO_URI}" x="${f(232 - 88)}" y="${f(300 - 88)}" width="${f(176)}" height="${f(176)}"/>

  <line x1="${f(430)}" y1="${f(214)}" x2="${f(430)}" y2="${f(386)}"
        stroke="url(#goldline)" stroke-width="${f(1.4)}"/>

  <text x="${f(486)}" y="${f(268)}" font-family="Georgia, 'Times New Roman', serif"
        font-size="${f(58)}" letter-spacing="${f(7)}" fill="${IVORY}">GET AWAY</text>
  <text x="${f(486)}" y="${f(338)}" font-family="Georgia, 'Times New Roman', serif"
        font-style="italic" font-size="${f(64)}" letter-spacing="${f(9)}" fill="${GOLD}">BHABHI</text>

  <text x="${f(490)}" y="${f(382)}" font-family="Segoe UI, Arial, sans-serif"
        font-size="${f(15)}" letter-spacing="${f(2.6)}" fill="${IVORY}" fill-opacity="0.55"
        >DUMP YOUR CARDS · DON'T BE THE BHABHI</text>

  ${suit(f(490), f(408), f(26), SPADE, GOLD, 0.85)}
  ${suit(f(532), f(408), f(26), HEART, RED, 0.85)}
  ${suit(f(574), f(408), f(26), DIAMOND, RED, 0.85)}
  ${suit(f(616), f(408), f(26), CLUB, GOLD, 0.85)}

  <text x="${f(486)}" y="${f(486)}" font-family="Segoe UI, Arial, sans-serif"
        font-size="${f(12)}" letter-spacing="${f(3.4)}" fill="${GOLD}" fill-opacity="0.7">NOTKNOWNGAMERZ</text>
  <text x="${f(486)}" y="${f(510)}" font-family="Segoe UI, Arial, sans-serif"
        font-size="${f(11)}" letter-spacing="${f(1.8)}" fill="${IVORY}" fill-opacity="0.35"
        >ELECTRON · REACT · TYPESCRIPT</text>
</svg>`;
}

async function render(w, h, file) {
  const buf = Buffer.from(bannerSvg(w, h));
  await sharp(buf).png({ compressionLevel: 9 }).toFile(path.join(outDir, file));
  const st = fs.statSync(path.join(outDir, file));
  console.log(file, `${w}x${h}`, Math.round(st.size / 1024) + "KB");
}

(async () => {
  await render(1600, 640, "banner.png");
  await render(1280, 640, "social-preview.png");
  await render(1280, 320, "banner-compact.png");

  // GitHub social preview wants 1280x640 and under 1 MB; the PNG is already fine.
  const social = path.join(outDir, "social-preview.png");
  console.log("social preview:", Math.round(fs.statSync(social).size / 1024) + "KB");
})();
