# RadicalIQ — Learn Chinese Radicals

A mobile-first trainer for the 84 most common Chinese radicals, built as a **Telegram Mini App** (works fine in a regular browser too). Radicals are grouped into 5 thematic categories and learned through flashcards and quizzes, with mastery tracking persisted locally.

## Features

- **84 radicals, 5 categories** — Human & Interaction, Nature & Materials, Structural & Pathing, Tools & Objects, Abstract & Condition. Each radical has its glyph, common variant form (e.g. 人 / 亻), pinyin, meaning, and a memorable "logic" mnemonic.
- **Study mode** — 3D-flip flashcards with `again / hard / easy` self-rating and a lightweight spaced-repetition schedule (due-for-review intervals grow with mastery).
- **Quiz mode** — multiple-choice questions per category; correct/incorrect answers move mastery up and down.
- **Browse** — full catalog with sticky filters, mastery chips, category dropdown, and a floating search bar with accent-insensitive pinyin search (`ren` matches `rén`).
- **Progress tracking** — 0–3 star mastery per radical, per-category and overall progress rings, daily study streak. State persists via Pinia + `pinia-plugin-persistedstate` (localStorage).
- **Telegram integration** — haptic feedback, Back/Main buttons, theme detection via the Telegram Mini App SDK. All calls are safe no-ops outside Telegram.

## Tech stack

- [Vue 3](https://vuejs.org/) (`<script setup>`) + [Vite](https://vite.dev/)
- [Pinia](https://pinia.vuejs.org/) with persisted state
- [Vue Router](https://router.vuejs.org/) (hash history — required for Mini App hosting)
- SCSS design system — editorial "Chinese cinema" style: paper & ink palette with cinnabar-red and gold accents, Fraunces display serif, JetBrains Mono labels, hairline rules
- Zero-dependency Node static server for production ([server.js](server.js))

## Project structure

```
src/
├── components/     # AppNav, CategoryCard, ProgressRing
├── composables/    # useTelegram — Telegram Mini App SDK wrapper
├── data/           # radicals.js — 84 radicals + category definitions
├── router/         # routes: / , /study/:category , /quiz/:category , /browse
├── stores/         # progress.js — mastery, streak, session stats (persisted)
└── views/          # HomeView, StudyView, QuizView, BrowseView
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

- Flashcards: `easy` +1, `hard` keeps, `again` −1.
- Quiz: correct +1, wrong −1.
- Review intervals by mastery level: immediately → 1 min → 5 min → 1 day.

A radical counts as *known* at mastery 3; category/overall progress is earned stars out of the maximum.
