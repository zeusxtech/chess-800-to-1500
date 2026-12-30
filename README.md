# 1500 Sprint — 800 → 1500 Rapid Chess Trainer & 30-Day PDF Bible

A **100% free, phone-first, offline-capable PWA** hosted on GitHub Pages, paired with **one single master illustrated PDF book** (*"The 30-Day 800→1500 Chess Bible"*), personalized from **`bharatschess`'s real Chess.com Blitz games** (**strictly zero Bullet games analyzed**).

## Live App & PDF
- **Web App (Install to Phone Home Screen)**: https://zeusxtech.github.io/chess-800-to-1500/
- **Master PDF Book**: `public/downloads/the-30-day-800-to-1500-chess-bible.pdf` (also linked directly inside the app's **Book** tab)

## What's Inside
- **Today Hub (Days 1–30)**: Guided 3.5-hour daily sprint blocks with unified SM-2 spaced repetition queue, streak/XP tracking, and **10+0 Rapid clock checkpoints** (`M10 ≥ 9:00`, `M20 ≥ 5:30`, `M30 ≥ 2:30`).
- **Tactics Dojo + Woodpecker + My Blunders**: 250+ Stockfish-verified puzzles across 12 tactical themes, Woodpecker Cycle 1/2/3 timer & accuracy tracker, and real `bharatschess` Blitz blunder puzzles.
- **6 White + 6 Black Opening Trainer**: Learn → Drill (SM-2) → Trap Refutations → Play From Position vs Stockfish, built around `bharatschess`'s winning Blitz DNA (Caro-Kann 67%, Queen's Gambit 62%, Vienna 60%) while fixing his biggest leaks (Queen's Pawn Black 36%, ≤20-move collapses, Modern/Pirc/Scotch detours).
- **Endgame Lab**: 20+ interactive endgame conversion & defense challenges vs in-browser Stockfish.
- **10+0 Rapid Coach Bot**: Calibrated Stockfish (`900–1700` Elo) with an optional **CCT Anti-Blunder Guardrail** that warns before confirming a hanging piece or mate-in-1 blunder.
- **Live Chess.com Analyzer**: Strictly Blitz default (with optional Rapid tracking for your climb; Bullet ignored), in-browser Stockfish WASM evaluation, accuracy %, eval swing chart, clock-spend indicators, and **1-tap "Save to My Blunders"**.
- **Master PDF Bible + Free Resources**: Single Day 1–30 illustrated book with vector SVG chessboards, real Blitz diagnostic chapter, printable 1-page pre-game cheat sheet appendix, and curated free Lichess/YouTube resource links.

## Local Development
```bash
npm install
npm run dev
npm run verify:data
npm run build
```

## Privacy & Cost
Zero servers, zero logins, zero subscriptions, zero ads. All progress lives in `localStorage` with one-tap JSON Export/Import backup.
