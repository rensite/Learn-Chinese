<template>
  <div class="article">
    <!-- ═══ Hero ═══ -->
    <section class="hero">
      <div class="hero__inner">
        <div class="hero__text">
          <div class="hero__label">
            <span class="seal">字</span>
            <span class="hero__label-text">Radicals · 84 glyphs · 5 categories</span>
          </div>
          <div class="hero__cn glyph">部 首</div>
          <h1 class="hero__title">
            {{ user ? `${user.first_name}, master` : 'Master' }} the building blocks
            <em>every character</em> is made of.
          </h1>
          <p class="hero__lead">
            Study with flashcards, test yourself with quizzes — one category at a time.
          </p>
          <button class="hero__method mono" @click="scrollTo('sec-try')">↓ 01 — Try it now</button>
        </div>

        <!-- Stats — stacked vertically on the right -->
        <div class="hero__stats">
          <div class="stat">
            <span class="stat__n">{{ store.knownCount }}<span class="stat__of">/84</span></span>
            <span class="stat__l">Known</span>
          </div>
          <div class="stat">
            <span class="stat__n">{{ store.streak }}</span>
            <span class="stat__l">Day streak</span>
          </div>
          <div class="stat">
            <span class="stat__n">{{ store.dueForReview.length }}</span>
            <span class="stat__l">Due review</span>
          </div>
          <div class="stat">
            <span class="stat__n">{{ store.overallProgress }}<span class="stat__of">%</span></span>
            <span class="stat__l">Mastered</span>
          </div>
        </div>
      </div>
    </section>

    <!-- ═══ 01 · Try it now ═══ -->
    <section id="sec-try" class="sec sec--split">
      <div class="sec-split__text">
        <div class="sec-label">01 — Try it now</div>
        <h2 class="sec-head">One card.<br />The whole method.</h2>
        <p class="sec-lead">
          Recall first, then flip. That single moment of effort — trying before seeing —
          is what makes it stick.
        </p>
      </div>
      <div class="sec-split__aside">
        <TryCard />
      </div>
    </section>

    <!-- ═══ 02 · The map ═══ -->
    <section id="sec-map" class="sec">
      <div class="sec-label">02 — The map</div>
      <h2 class="sec-head">Five families,<br />eighty-four glyphs</h2>
      <p class="sec-lead">
        Radicals are learned as a connected system, not a flat list — pick a family
        and start a session.
      </p>
      <div class="categories">
        <CategoryCard
          v-for="(cat, i) in categories"
          :key="cat.id"
          :cat="cat"
          :index="i + 1"
          :progress="store.categoryProgress(cat.id)"
          :count="countByCategory[cat.id]"
          @study="session.openStudy(cat.id)"
          @quiz="session.openQuiz(cat.id)"
        />
      </div>
    </section>

    <!-- ═══ 03 · Your numbers ═══ -->
    <section id="sec-numbers" class="sec">
      <div class="sec-label">03 — Your numbers</div>
      <h2 class="sec-head">Every glyph,<br />one glance</h2>
      <p class="sec-lead">
        One square per radical. Paper means untouched; red means in progress;
        gold means mastered — earned through quiz answers only.
      </p>
      <MasteryMap />
    </section>

    <!-- ═══ 04 · Full catalog ═══ -->
    <section id="sec-catalog" class="sec">
      <div class="sec-label">04 — Full catalog</div>
      <h2 class="sec-head">Browse all 84</h2>
      <p class="sec-lead">
        Filter by family or mastery — search matches glyphs, meanings, and
        accent-free pinyin (<span class="mono-inline">ren</span> finds <span class="mono-inline">rén</span>).
      </p>
      <CatalogSection />
    </section>

    <!-- ═══ 05 · Why it works ═══ -->
    <section id="sec-why" class="sec">
      <div class="sec-label">05 — Why it works</div>
      <h2 class="sec-head">Built on memory science</h2>
      <p class="sec-lead">
        Five principles from cognitive psychology, each mapped to a mechanic you
        just used. Tap any to read the research.
      </p>
      <div class="method-strip">
        <button
          v-for="m in methodStrip"
          :key="m.n"
          class="method-chip"
          @click="openMethod(m.n)"
        >
          <span class="method-chip__n mono">{{ m.n }}</span>
          <span class="method-chip__t">{{ m.title }}</span>
          <span class="method-chip__cite mono">{{ m.cite }}</span>
        </button>
      </div>
    </section>

    <!-- ═══ Closing quote ═══ -->
    <section class="quote">
      <div class="quote__inner">
        <div class="quote__cn glyph">學如逆水行舟</div>
        <blockquote>
          Learning is like rowing upstream —<br /><em>stop rowing, and you drift back.</em>
        </blockquote>
        <p class="quote__attr mono">Chinese proverb · the case for daily practice</p>
      </div>
    </section>

    <footer class="foot">
      <div class="foot__row">
        <span class="mono">RadicalIQ · 84 radicals · grounded in cognitive science</span>
        <button class="btn btn--danger btn--sm" @click="confirmReset">Reset progress</button>
      </div>
      <div class="foot__legal">
        <p class="mono">© {{ year }} Renat Galin — design, code &amp; original material. All rights reserved.</p>
        <p class="mono foot__joke">
          The 84 glyphs themselves? Property of ~3,000 years of Chinese writing.
          <span class="glyph foot__seal">字</span> No royalties owed. 謝謝.
        </p>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useProgressStore } from '../stores/progress.js'
import { CATEGORIES, RADICALS } from '../data/radicals.js'
import { useTelegram } from '../composables/useTelegram.js'
import { useMethodPanel } from '../composables/useMethodPanel.js'
import { useSession } from '../composables/useSession.js'
import CategoryCard from '../components/CategoryCard.vue'
import TryCard from '../components/TryCard.vue'
import MasteryMap from '../components/MasteryMap.vue'
import CatalogSection from '../components/CatalogSection.vue'

const store = useProgressStore()
const { user } = useTelegram()
const { open: openMethod } = useMethodPanel()
const session = useSession()

const categories = Object.values(CATEGORIES)
const year = new Date().getFullYear()

const countByCategory = computed(() =>
  Object.fromEntries(
    categories.map(c => [c.id, RADICALS.filter(r => r.category === c.id).length])
  )
)

const methodStrip = [
  { n: '01', title: 'Radicals as building blocks', cite: 'Miller 1956' },
  { n: '02', title: 'Vivid image anchors',         cite: 'Atkinson 1975' },
  { n: '03', title: 'Recall before reveal',        cite: 'Roediger 2006' },
  { n: '04', title: 'Spaced, not crammed',         cite: 'Cepeda 2006' },
  { n: '05', title: 'Shuffled, not sequential',    cite: 'Bjork 1994' },
]

function scrollTo(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function confirmReset() {
  if (window.confirm('Reset all progress? This cannot be undone.')) store.resetAll()
}
</script>

<style lang="scss" scoped>
@use '../styles/main.scss' as *;

.article {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: $s8;
  padding: $s8 $s6 $s6;
  max-width: 960px;
  margin: 0 auto;
  width: 100%;

  @media (max-width: 600px) { padding: $s6 $s4 $s4; }
}

// ── Sections ──────────────────────────────────────────────────
.sec {
  scroll-margin-top: 76px; // clear the sticky nav
  display: flex;
  flex-direction: column;
  gap: $s5;
  border-top: 1px solid $rule;
  padding-top: $s7;
}

// Text-left / card-right split (section 01). Stacks on narrow screens.
.sec--split {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  align-items: center;
  gap: $s7;

  @media (max-width: 720px) {
    grid-template-columns: 1fr;
    gap: $s5;
  }

  .sec-split__text {
    display: flex;
    flex-direction: column;
    gap: $s5;
  }

  .sec-split__aside {
    display: flex;
    justify-content: center;
  }
}

.sec-head {
  @include serif-display;
  font-size: clamp(30px, 5.5vw, 46px);
  color: $ink;
}

.sec-lead {
  font-size: 15px;
  line-height: 1.6;
  color: $ink-soft;
  max-width: 54ch;
}

.mono-inline {
  font-family: $font-mono;
  font-size: 0.9em;
  color: $red;
}

// ── Hero ──────────────────────────────────────────────────────
.hero {
  @include red-panel;
  border-radius: $r-xl;
  padding: $s8 $s7;

  // Giant watermark glyph bleeding off the corner
  &::before {
    content: '首';
    position: absolute;
    right: -0.18em;
    bottom: -0.35em;
    font-family: $font-brush;
    font-size: clamp(200px, 40vw, 340px);
    line-height: 0.7;
    color: rgba(255, 255, 255, 0.06);
    pointer-events: none;
    z-index: 0;
  }

  // Thin gold inner frame
  &::after { @include inner-frame(12px); }

  @media (max-width: 600px) { padding: $s7 $s5; }

  &__inner {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: stretch;
    gap: $s8;

    @media (max-width: 720px) {
      flex-direction: column;
      gap: $s7;
    }
  }

  &__text { flex: 1; min-width: 0; }

  &__label {
    display: flex;
    align-items: center;
    gap: $s3;
    margin-bottom: $s6;
  }

  &__label-text {
    @include mono-label;
    color: rgba($gold-soft, 0.67);
  }

  &__cn {
    font-family: $font-brush;
    font-size: clamp(48px, 9vw, 80px);
    color: $gold;
    letter-spacing: 0.1em;
    margin-bottom: $s5;
  }

  &__title {
    @include serif-display;
    font-size: clamp(24px, 4.5vw, 38px);
    line-height: 1.18;
    max-width: 22ch;
    text-wrap: balance;
    color: $gold-soft;

    em { color: $gold; font-style: italic; }
  }

  &__lead {
    margin-top: $s5;
    color: rgba($gold-soft, 0.8);
    font-size: 15px;
    max-width: 46ch;
    line-height: 1.6;
  }

  &__method {
    @include mono-label;
    margin-top: $s5;
    background: none;
    border: none;
    padding: 0;
    cursor: pointer;
    color: $gold;
    border-bottom: 1px solid rgba($gold, 0.4);
    padding-bottom: 2px;
    transition: border-color 0.15s;

    &:hover { border-bottom-color: $gold; }
  }
}

// ── Stats — vertical stack inside the hero, right side ────────
.hero__stats {
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  width: 180px;
  border-left: 1px solid rgba($gold-soft, 0.2);
  padding-left: $s7;

  @media (max-width: 720px) {
    width: 100%;
    flex-direction: row;
    flex-wrap: wrap;
    border-left: none;
    border-top: 1px solid rgba($gold-soft, 0.2);
    padding-left: 0;
    padding-top: $s6;
    gap: $s6 $s8;
  }
}

.stat {
  display: flex;
  flex-direction: column;
  gap: $s1;
  padding: $s4 0;
  border-bottom: 1px solid rgba($gold-soft, 0.14);

  &:last-child { border-bottom: none; }

  @media (max-width: 720px) {
    padding: 0;
    border-bottom: none;
    min-width: 100px;
  }

  &__n {
    @include serif-display;
    font-size: clamp(34px, 5vw, 46px);
    color: $gold;
  }

  &__of {
    font-size: 0.45em;
    color: rgba($gold-soft, 0.5);
    margin-left: 2px;
  }

  &__l {
    @include mono-label;
    color: rgba($gold-soft, 0.67);
  }
}

// ── Categories ────────────────────────────────────────────────
.categories {
  display: flex;
  flex-direction: column;
  border-top: 1px solid $rule;
}

// ── Method strip ──────────────────────────────────────────────
.method-strip {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  border-top: 1px solid $rule;
  border-left: 1px solid $rule;
}

.method-chip {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: $s2;
  padding: $s5 $s4;
  background: transparent;
  border: none;
  border-right: 1px solid $rule;
  border-bottom: 1px solid $rule;
  cursor: pointer;
  text-align: left;
  transition: background 0.2s;
  font-family: $font-ui;

  &:hover { background: $bg-deep; }

  &__n { color: $red; font-size: 11px; }

  &__t {
    font-family: $font-serif;
    font-size: 17px;
    line-height: 1.2;
    color: $ink;
    letter-spacing: -0.01em;
  }

  &__cite {
    font-size: 9px;
    color: $ink-mute;
    margin-top: auto;
  }
}

// ── Closing quote ─────────────────────────────────────────────
.quote {
  @include red-panel;
  border-radius: $r-xl;
  padding: $s8 $s7;
  text-align: center;

  &::before {
    content: '學';
    position: absolute;
    left: -0.15em;
    bottom: -0.3em;
    font-family: $font-brush;
    font-size: clamp(160px, 30vw, 260px);
    line-height: 0.7;
    color: rgba(255, 255, 255, 0.05);
    pointer-events: none;
  }
  &::after { @include inner-frame(12px); }

  &__inner {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: $s5;
  }

  &__cn {
    font-family: $font-brush;
    font-size: clamp(34px, 6vw, 56px);
    color: $gold;
    letter-spacing: 0.12em;
  }

  blockquote {
    @include serif-display;
    font-style: italic;
    font-size: clamp(20px, 3.4vw, 30px);
    line-height: 1.3;
    color: $gold-soft;

    em { color: $gold; }
  }

  &__attr {
    color: rgba($gold-soft, 0.6);
    font-size: 10px;
  }
}

// ── Footer ────────────────────────────────────────────────────
.foot {
  display: flex;
  flex-direction: column;
  gap: $s5;
  border-top: 1px solid $rule;
  padding-top: $s5;

  .mono { font-size: 10px; }

  &__row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: $s4;
    flex-wrap: wrap;
  }

  &__legal {
    display: flex;
    flex-direction: column;
    gap: $s2;
    padding-top: $s4;
    border-top: 1px solid $rule;

    p { color: $ink-mute; line-height: 1.7; }
  }

  &__joke {
    color: $ink-soft !important;

    .foot__seal {
      font-size: 13px;
      color: $red;
      margin: 0 2px;
      transform: rotate(-9deg);
      display: inline-block;
    }
  }
}
</style>
