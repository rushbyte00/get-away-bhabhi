# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-19

### Added

- Complete Get Away (Bhabhi) rules: led suit, Thoku dumps, the opening Thoku Maaf turn,
  winner-takes-the-pile, and the two-player endgame high-card rule.
- 3–8 player tables with adaptive seat layout, dense trick fan and per-seat turn indicators.
- Intelligent bots: card counting over the unseen pool, game-wide void tracking, position-aware
  leading, safe ducking, Thoku dumping and endgame play.
- Emoji reaction system — bots celebrate getting away, sulk when they take the pile and bully
  whoever does.
- Fully synthesized Web Audio sound design with a compressor, convolution reverb and layered noise.
- Electron desktop shell with per-user stats and preferences stored as atomic JSON in
  `%APPDATA%\get-away-bhabhi`.
- Branded Inno Setup installer with a dark modern wizard and logo artwork at every DPI.
- CI workflow, Prettier configuration, EditorConfig and contributor/security documentation.

### Fixed

- The storage preload bridge failed to load, so progress silently fell back to memory; persistence
  now works and migrates previously saved local data once.
- The opening turn incorrectly ended on the first Thoku instead of playing out as Thoku Maaf.
- Stale hints, stacked shake timers and Escape closing both modals at once.
- AI memory lost the lead suit after tricks resolved.

[1.0.0]: https://github.com/notknowngamerz/get-away-bhabhi/releases/tag/v1.0.0
