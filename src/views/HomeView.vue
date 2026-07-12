<template>
  <div class="page home">
    <!-- Hero — red panel with gold text and watermark glyph -->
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

    <!-- Categories -->
    <div class="sec-label">01 — Categories</div>
    <div class="categories">
      <CategoryCard
        v-for="(cat, i) in categories"
        :key="cat.id"
        :cat="cat"
        :index="i + 1"
        :progress="store.categoryProgress(cat.id)"
        :count="countByCategory[cat.id]"
        @study="goStudy(cat.id)"
        @quiz="goQuiz(cat.id)"
      />
    </div>

    <!-- Reset -->
    <div class="danger-zone">
      <button class="btn btn--danger btn--sm" @click="confirmReset">Reset all progress</button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useProgressStore } from '../stores/progress.js'
import { CATEGORIES, RADICALS } from '../data/radicals.js'
import { useTelegram } from '../composables/useTelegram.js'
import CategoryCard from '../components/CategoryCard.vue'

const store  = useProgressStore()
const router = useRouter()
const { user } = useTelegram()

const categories = Object.values(CATEGORIES)

const countByCategory = computed(() =>
  Object.fromEntries(
    categories.map(c => [c.id, RADICALS.filter(r => r.category === c.id).length])
  )
)

function goStudy(catId) { router.push({ name: 'study', params: { category: catId } }) }
function goQuiz(catId)  { router.push({ name: 'quiz',  params: { category: catId } }) }

function confirmReset() {
  if (window.confirm('Reset all progress? This cannot be undone.')) store.resetAll()
}
</script>

<style lang="scss" scoped>
@use '../styles/main.scss' as *;

.home { gap: $s7; }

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

.danger-zone {
  margin-top: auto;
  padding-top: $s6;
  display: flex;
  justify-content: flex-end;
}
</style>
