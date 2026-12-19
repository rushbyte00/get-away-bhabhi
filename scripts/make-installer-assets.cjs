const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const root = path.join(__dirname, "..");
const outDir = path.join(root, "installer", "assets");
const logoSrc = path.join(root, "src", "assets", "logo.png");
const iconSrc = path.join(root, "build", "icon.ico");
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf-8"));

fs.mkdirSync(outDir, { recursive: true });
fs.copyFileSync(iconSrc, path.join(outDir, "app.ico"));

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

function suit(x, y, size, path, color, opacity = 1) {
  return `<g transform="translate(${x} ${y}) scale(${size / 100})" opacity="${opacity}">
    <path d="${path}" fill="${color}"/>
  </g>`;
}

function largeSvg(w, h) {
  const s = Math.min(w / 328, h / 630);
  const fit = (v) => (v * s).toFixed(2);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <linearGradient id="felt" x1="0" y1="0" x2="0.4" y2="1">
      <stop offset="0" stop-color="#123024"/>
      <stop offset="0.5" stop-color="#0b1d16"/>
      <stop offset="1" stop-color="#060f0b"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.12" r="0.7">
      <stop offset="0" stop-color="#e8c96a" stop-opacity="0.16"/>
      <stop offset="1" stop-color="#e8c96a" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="goldline" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f0d78a"/>
      <stop offset="0.5" stop-color="#d4af37"/>
      <stop offset="1" stop-color="#a97f16"/>
    </linearGradient>
    <pattern id="weave" width="14" height="14" patternUnits="userSpaceOnUse">
      <path d="M0 14 L14 0" stroke="#ffffff" stroke-opacity="0.025" stroke-width="1"/>
    </pattern>
  </defs>

  <rect width="${w}" height="${h}" fill="url(#felt)"/>
  <rect width="${w}" height="${h}" fill="url(#weave)"/>
  <rect width="${w}" height="${h}" fill="url(#glow)"/>

  ${suit(328 * 0.5 - 46, 630 * 0.08, 92 * 0.5, SPADE, "#ffffff", 0.03)}
  ${suit(328 * 0.5 - 46, 630 * 0.7, 92 * 0.5, CLUB, "#ffffff", 0.025)}

  <rect x="${fit(10)}" y="${fit(10)}" width="${fit(308)}" height="${fit(610)}" rx="${fit(22)}"
        fill="none" stroke="url(#goldline)" stroke-opacity="0.7" stroke-width="${fit(1.6)}"/>
  <rect x="${fit(17)}" y="${fit(17)}" width="${fit(294)}" height="${fit(596)}" rx="${fit(16)}"
        fill="none" stroke="#ffffff" stroke-opacity="0.06" stroke-width="1"/>
  <rect x="${fit(20)}" y="${fit(20)}" width="${fit(288)}" height="${fit(590)}" rx="${fit(13)}"
        fill="none" stroke="${GOLD}" stroke-opacity="0.14" stroke-width="1"/>

  <image href="${LOGO_URI}" x="${fit(164 - 62)}" y="${fit(52)}" width="${fit(124)}" height="${fit(124)}"/>

  <text x="${fit(164)}" y="${fit(238)}" text-anchor="middle"
        font-family="Georgia, 'Times New Roman', serif" font-size="${fit(34)}"
        letter-spacing="${fit(5)}" fill="${IVORY}">GET AWAY</text>
  <text x="${fit(164)}" y="${fit(284)}" text-anchor="middle"
        font-family="Georgia, 'Times New Roman', serif" font-style="italic"
        font-size="${fit(40)}" letter-spacing="${fit(7)}" fill="${GOLD}">BHABHI</text>

  <g stroke="${GOLD_DEEP}" stroke-opacity="0.65">
    <line x1="${fit(74)}" y1="${fit(312)}" x2="${fit(140)}" y2="${fit(312)}" stroke-width="1"/>
    <line x1="${fit(188)}" y1="${fit(312)}" x2="${fit(254)}" y2="${fit(312)}" stroke-width="1"/>
  </g>
  <g transform="translate(${fit(158)} ${fit(306)}) rotate(45)">
    <rect width="${fit(11)}" height="${fit(11)}" fill="${GOLD_DEEP}" fill-opacity="0.8"/>
  </g>

  <text x="${fit(164)}" y="${fit(350)}" text-anchor="middle"
        font-family="Georgia, 'Times New Roman', serif" font-size="${fit(13)}"
        letter-spacing="${fit(2.4)}" fill="${IVORY}" fill-opacity="0.62">DUMP YOUR CARDS</text>
  <text x="${fit(164)}" y="${fit(374)}" text-anchor="middle"
        font-family="Georgia, 'Times New Roman', serif" font-size="${fit(13)}"
        letter-spacing="${fit(2.4)}" fill="${IVORY}" fill-opacity="0.62">DON'T BE THE BHABHI</text>

  ${suit(fit(62), fit(432), fit(30), SPADE, GOLD, 0.9)}
  ${suit(fit(115), fit(432), fit(30), HEART, RED, 0.9)}
  ${suit(fit(168), fit(432), fit(30), DIAMOND, RED, 0.9)}
  ${suit(fit(221), fit(432), fit(30), CLUB, GOLD, 0.9)}

  <text x="${fit(164)}" y="${fit(556)}" text-anchor="middle"
        font-family="Georgia, 'Times New Roman', serif" font-size="${fit(10.5)}"
        letter-spacing="${fit(3)}" fill="${IVORY}" fill-opacity="0.35">A CLASSIC INDIAN CARD GAME</text>
  <text x="${fit(164)}" y="${fit(590)}" text-anchor="middle"
        font-family="Segoe UI, Arial, sans-serif" font-size="${fit(9.5)}"
        letter-spacing="${fit(3.2)}" fill="${GOLD}" fill-opacity="0.6">NOTKNOWNGAMERZ</text>
  <text x="${fit(164)}" y="${fit(608)}" text-anchor="middle"
        font-family="Segoe UI, Arial, sans-serif" font-size="${fit(8)}"
        letter-spacing="${fit(1.4)}" fill="${IVORY}" fill-opacity="0.28">VERSION ${pkg.version}</text>
</svg>`;
}

function smallSvg(w, h) {
  const s = Math.min(w, h) / 55;
  const fit = (v) => (v * s).toFixed(2);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <linearGradient id="sf" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#16402f"/>
      <stop offset="1" stop-color="#08130e"/>
    </linearGradient>
  </defs>
  <rect x="${fit(1)}" y="${fit(1)}" width="${fit(53)}" height="${fit(53)}" rx="${fit(11)}" fill="url(#sf)"/>
  <rect x="${fit(1.6)}" y="${fit(1.6)}" width="${fit(51.8)}" height="${fit(51.8)}" rx="${fit(10.4)}"
        fill="none" stroke="${GOLD_DEEP}" stroke-opacity="0.8" stroke-width="${fit(1.3)}"/>
  <image href="${LOGO_URI}" x="${fit(10)}" y="${fit(10)}" width="${fit(35)}" height="${fit(35)}"/>
</svg>`;
}

async function renderBmp(svg, w, h, file) {
  const { data } = await sharp(Buffer.from(svg))
    .resize(w, h)
    .flatten({ background: "#0b1712" })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const channels = 3;
  const rowSize = Math.ceil((w * channels) / 4) * 4;
  const pixelBytes = rowSize * h;
  const header = Buffer.alloc(54);
  header.write("BM", 0);
  header.writeUInt32LE(54 + pixelBytes, 2);
  header.writeUInt32LE(54, 10);
  header.writeUInt32LE(40, 14);
  header.writeInt32LE(w, 18);
  header.writeInt32LE(h, 22);
  header.writeUInt16LE(1, 26);
  header.writeUInt16LE(24, 28);
  header.writeUInt32LE(0, 30);
  header.writeUInt32LE(pixelBytes, 34);
  header.writeInt32LE(2835, 38);
  header.writeInt32LE(2835, 42);
  header.writeUInt32LE(0, 46);
  header.writeUInt32LE(0, 50);

  const pixels = Buffer.alloc(pixelBytes);
  for (let y = 0; y < h; y++) {
    const srcRow = (h - 1 - y) * w * channels;
    const dstRow = y * rowSize;
    for (let x = 0; x < w; x++) {
      const si = srcRow + x * channels;
      const di = dstRow + x * 3;
      pixels[di] = data[si + 2];
      pixels[di + 1] = data[si + 1];
      pixels[di + 2] = data[si];
    }
  }
  fs.writeFileSync(file, Buffer.concat([header, pixels]));
}

(async () => {
  const large = [
    [164, 314, "wizard-large-100.bmp"],
    [205, 393, "wizard-large-125.bmp"],
    [246, 472, "wizard-large-150.bmp"],
    [287, 551, "wizard-large-175.bmp"],
    [328, 630, "wizard-large-200.bmp"],
  ];
  const small = [
    [55, 55, "wizard-small-100.bmp"],
    [69, 69, "wizard-small-125.bmp"],
    [83, 83, "wizard-small-150.bmp"],
    [96, 96, "wizard-small-175.bmp"],
    [110, 110, "wizard-small-200.bmp"],
  ];

  for (const [w, h, name] of large) {
    await renderBmp(largeSvg(w, h), w, h, path.join(outDir, name));
  }
  for (const [w, h, name] of small) {
    await renderBmp(smallSvg(w, h), w, h, path.join(outDir, name));
  }

  // For the modern finish page / uninstaller icon
  await sharp(Buffer.from(largeSvg(328, 630)))
    .resize(256, 256, { fit: "cover" })
    .png()
    .toFile(path.join(outDir, "installer-art-256.png"));
  await sharp(Buffer.from(smallSvg(220, 220)))
    .resize(256, 256)
    .png()
    .toFile(path.join(outDir, "icon-art-256.png"));

  for (const f of fs.readdirSync(outDir)) {
    const st = fs.statSync(path.join(outDir, f));
    console.log(f, st.size);
  }
})();
