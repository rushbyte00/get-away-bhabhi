# Contributing to Get Away · Bhabhi

Thanks for wanting to help! This is a small hobby project, so keep changes focused and easy to review.

## Getting started

```bash
npm install
npm run electron:dev     # Vite + Electron with live reload
```

Requirements: Node.js 20+ on Windows 10/11.

## Before opening a pull request

Run the same checks as CI:

```bash
npm run check            # typecheck + formatting check
npm run build            # production bundle must succeed
```

- Keep game rules inside `src/game/engine.ts`. It is a pure reducer with no React or Electron imports so it can be simulated headlessly; UI changes belong in `src/components`.
- Format with `npm run format`. Files under `docs/`, `build/`, `installer/assets/` and `dist/` are generated or binary and are ignored by Prettier.
- Do not commit API keys, signing certificates, or generated binaries. Installers belong on the Releases page, not in git.
- Describe rule changes with a short before/after explanation; rules are easy to get subtly wrong.

## Commit messages

Use short imperative subjects, optionally prefixed by area, for example:

- `ai: avoid leading suits the next player is void in`
- `ui: fix dense trick fan for eight players`
- `installer: embed logo in uninstaller`

## Reporting bugs

Open an issue with the player count, difficulty, what you expected, and what happened. Screenshots help. If the issue involves a specific trick, mention the cards and who was void.
