# RadicalIQ — Learn Chinese Radicals

A one-page **interactive article** that teaches the 84 most common Chinese radicals — built as a **Telegram Mini App** (works fine in a regular browser too). The page reads top-to-bottom like an editorial long-read: try a live flashcard, pick a category, watch your mastery heatmap fill in, browse the full catalog, and read the science behind the method. Study and quiz sessions open as full-screen overlays; progress persists locally.

## Features

- **84 radicals, 5 categories** — Human & Interaction, Nature & Materials, Structural & Pathing, Tools & Objects, Abstract & Condition. Each radical has its glyph, common variant form (e.g. 人 / 亻), pinyin, meaning, an emoji image anchor (人 → 🧑, 水 → 💧), and a systems-style "logic" mnemonic (心 = "the CPU").
- **One-page article layout** — hero with live stats → 01 *Try it now* (an instant flashcard, no setup) → 02 category map → 03 mastery heatmap of all 84 glyphs → 04 inline catalog → 05 method strip → closing quote (學如逆水行舟).
- **Study sessions** — full-screen overlay flashcards with a 3D flip. Decks are **shuffled every session** (interleaving — you learn the characters, not the sequence). Review-only: no self-rating.
- **Quiz sessions** — multiple-choice (1 correct + 3 distractors). The quiz is the **only** thing that moves mastery up or down — an objective signal instead of "felt easy".
- **Catalog** — sticky filters, mastery chips (dropdown on mobile), inline accent-insensitive pinyin search (`ren` matches `rén`), detail modal.
- **Why it works** — a right slide-over article: 5 principles (chunking, image anchors, retrieval practice, spacing, interleaving), each with "In the app" / "The science" and citations. Deep-linked from why-chips throughout the app.
- **Progress tracking** — 0–3 star mastery per radical, per-category progress, daily study streak, due-for-review scheduling. Persists via Pinia + `pinia-plugin-persistedstate` (localStorage).
- **Telegram integration** — haptics, Back button, theme detection via the Mini App SDK. All calls are safe no-ops outside Telegram.

## Tech stack

- [Vue 3](https://vuejs.org/) (`<script setup>`) + [Vite](https://vite.dev/)
- [Pinia](https://pinia.vuejs.org/) with persisted state
- No router — a single page with anchor scrolling; sessions and the method panel are teleported overlays
- SCSS design system — editorial "Chinese cinema" style: paper & ink palette with cinnabar-red and gold accents, Fraunces display serif, JetBrains Mono labels, hairline rules
- Zero-dependency Node static server for production ([server.js](server.js))

## Project structure

```
src/
├── components/
│   ├── AppNav.vue           # sticky nav — anchor links + live stats
│   ├── TryCard.vue          # sec 01: instant flashcard on the page
│   ├── CategoryCard.vue     # sec 02: category row → Study / Quiz
│   ├── MasteryMap.vue       # sec 03: 84-cell mastery heatmap
│   ├── CatalogSection.vue   # sec 04: filterable catalog + detail modal
│   ├── MethodPanel.vue      # sec 05: right slide-over science article
│   ├── SessionOverlay.vue   # full-screen host for study/quiz sessions
│   ├── StudySession.vue     # shuffled flashcard deck (review-only)
│   └── QuizSession.vue      # multiple-choice quiz (drives mastery)
├── composables/
│   ├── useTelegram.js       # Telegram Mini App SDK wrapper
│   ├── useSession.js        # shared state: which session/category is open
│   └── useMethodPanel.js    # shared state: method panel open + target section
├── data/                    # radicals.js — 84 radicals + category definitions
├── stores/                  # progress.js — mastery, streak, session stats (persisted)
└── views/                   # ArticleView.vue — the single page
```

## Getting started

```bash
npm install
npm run dev        # dev server at http://localhost:5173
```

## Production

```bash
npm run build      # outputs to dist/
npm start          # serves dist/ via server.js
```

`server.js` is a dependency-free static server with SPA fallback, immutable caching for hashed assets, and optional HTTPS (enabled automatically if `../ssl/cert.pem` + `key.pem` exist).

| Env var          | Default | Purpose            |
|------------------|---------|--------------------|
| `APP_PORT`       | 58326   | HTTP port          |
| `APP_HTTPS_PORT` | 48326   | HTTPS port         |

## Mastery model

Each radical holds `mastery` (0–3), `lastSeen`, and `seenCount`:

- **Quiz only** moves mastery: correct +1, wrong −1. Flashcards just record the review (`lastSeen`, `seenCount`) — no self-rating, so mastery reflects demonstrated recall, not confidence.
- Review intervals by mastery level: immediately → 1 min → 5 min → 1 day.
- Decks and quiz questions are reshuffled every session (Fisher–Yates) to prevent order-based memorisation.

A radical counts as *known* at mastery 3; category/overall progress is earned stars out of the maximum.
