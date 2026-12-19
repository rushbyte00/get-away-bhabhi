<p align="center">
  <img src="docs/brand/banner.png" alt="Get Away · Bhabhi" width="100%" />
</p>

<h1 align="center">Get Away · Bhabhi</h1>

<p align="center">
  <em>The classic Indian shedding card game — dump every card, follow suit if you can, and don't be the last one holding them.</em>
</p>

<p align="center">
  <a href="https://github.com/notknowngamerz/get-away-bhabhi/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/notknowngamerz/get-away-bhabhi?style=flat-square&color=d4af37" /></a>
  <a href="https://github.com/notknowngamerz/get-away-bhabhi/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/notknowngamerz/get-away-bhabhi/ci.yml?style=flat-square&label=ci" /></a>
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/github/license/notknowngamerz/get-away-bhabhi?style=flat-square&color=d4af37" /></a>
  <img alt="Platform" src="https://img.shields.io/badge/platform-Windows%2010%2F11-0b1d16?style=flat-square" />
  <img alt="Electron" src="https://img.shields.io/badge/electron-44-0b1d16?style=flat-square" />
</p>

---

**Get Away (Bhabhi)** is a complete desktop card game for Windows, built with Electron, React and TypeScript. Three to eight players, a ruthless-but-fair AI table, animated dealing, synthesized sound design and a polished installer.

![Get Away · Bhabhi — table](docs/screenshots/your-turn.jpg)

---

## Highlights

- **Faithful rules** — led suit, Thoku (void dumps), the opening **Thoku Maaf** turn, winner-takes-the-pile, and the two-player endgame high-card rule.
- **Smart bots** — card counting, void tracking across the whole game, position-aware leading, safe ducking and endgame play. In head-to-head benchmarks the new AI wins ~9 in 10 games against the previous one.
- **3–8 players** — adaptive table layouts, dense trick fan, per-seat turn indicators and "Got away" states.
- **Personality** — bots react with emoji bubbles: smug on Thoku, devastated when they take the pile, and everyone bullies the player who does.
- **Modern audio** — fully synthesized Web Audio mix (compressor + convolution reverb, stereo noise layers) for deals, card flicks, Thoku whips, pile pickups, win/lose jingles and UI ticks. No audio files.
- **Persistence** — stats (games played, first out, times as Bhabhi) and preferences are stored in `%APPDATA%\get-away-bhabhi`.
- **Desktop polish** — frameless-feeling dark table, keyboard/mouse play, hint button powered by the same AI, and a branded Windows installer.

## Screenshots

| Your turn                                    | Full table (8 players)                          |
| -------------------------------------------- | ----------------------------------------------- |
| ![Your turn](docs/screenshots/your-turn.jpg) | ![Eight players](docs/screenshots/table-8p.jpg) |

| Four-player table                       | Rules                                |
| --------------------------------------- | ------------------------------------ |
| ![Table](docs/screenshots/table-4p.jpg) | ![Rules](docs/screenshots/rules.jpg) |

![Game over](docs/screenshots/gameover.jpg)

<p align="center"><img src="docs/brand/logo.png" alt="Get Away Bhabhi logo" width="180"/></p>

## How to play

1. The player holding the **Ace of Spades** leads the first round with any card.
2. That suit becomes the **led suit** — everyone must follow it if they can.
3. **First turn is Thoku Maaf** — every player plays and all cards are discarded, even if people throw off-suit (Thoku).
4. From the second turn, a **Thoku stops the trick immediately**: only led-suit cards compete and the highest led-suit card takes the **entire pile**.
5. If everyone follows suit, all cards are discarded and the highest led-suit card leads next.
6. Empty your hand to get away. The last player holding cards is the **Bhabhi**.
7. Two players left? If someone empties their hand with a higher card than the rival's last card, the endgame rule makes _them_ the Bhabhi.

Full rules also live in the in-game **How to play** panel and in [`RULES.txt`](RULES.txt).

## Install (Windows)

1. Download `GetAway-Bhabhi-Setup-1.0.0.exe` from the [Releases](https://github.com/notknowngamerz/get-away-bhabhi/releases) page.
2. Run it — the installer is per-user by default (no admin prompt), with an optional all-users install.
3. Because the build is not code-signed, SmartScreen may say "unrecognised app": choose **More info → Run anyway**.

Uninstalling removes the game and offers to delete your saved stats separately.

## Development

Requirements: Node.js 20+ and Windows 10/11 (Electron builds are Windows-targeted).

```bash
npm install

npm run dev            # Vite dev server only (http://localhost:5173)
npm run electron:dev   # Vite + Electron with live reload
npm run build          # Production single-file bundle in dist/
npm run preview        # Preview the production bundle
```

### Packaging

```bash
npm run electron:build   # build + unpacked Windows app → release/win-unpacked/
```

### Installer

The Windows installer is built with [Inno Setup 6](https://jrsoftware.org/isinfo.php) using [`installer/bhabhi.iss`](installer/bhabhi.iss).
The script reads the payload from `release/win-unpacked` and writes the setup executable to `release/`.

```bash
npm run electron:build                   # 1. build the unpacked app payload
node scripts/make-installer-assets.cjs   # 2. regenerate logo-embedded wizard bitmaps
ISCC.exe installer\bhabhi.iss            # 3. compile the setup executable
```

The wizard uses a dark modern style with custom logo artwork for every DPI, embeds the app icon in both the setup and the app executable, and registers clean per-user uninstall information.

### Project structure

```text
src/
  game/          cards, rules engine, AI, audio, storage
  components/    Menu, Game table, Game over, Rules, Playing card
  hooks/         useGame — reducer + AI turns + sound wiring
  assets/        logo and embedded icon data
src-electron/    Electron main process, preload bridge, file storage
installer/       Inno Setup script, license and wizard artwork
scripts/         icon and installer-asset generators
docs/            screenshots and brand assets
```

Architecture note: game rules live in a pure reducer (`src/game/engine.ts`) with no React or Electron dependencies, so they can be simulated headlessly — the repository's rule and AI changes were validated with thousands of simulated games. Electron persistence is routed over a narrow IPC bridge (`preload.cjs` → `main.cjs` → `storage.cjs`) with atomic writes and input sanitization.

## Tech

| Layer     | Choice                                    |
| --------- | ----------------------------------------- |
| UI        | React 19, TypeScript 5.9                  |
| Styling   | Tailwind CSS 4 + custom CSS design system |
| Bundler   | Vite 7 (single-file output)               |
| Desktop   | Electron 44                               |
| Installer | Inno Setup 6.7                            |
| Audio     | Web Audio API (synthesized)               |

## License

Released under the [MIT License](LICENSE). The card game itself is traditional and not owned by anyone.

Created by **notknowngamerz**.
