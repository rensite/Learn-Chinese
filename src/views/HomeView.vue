<template>
  <div class="page home">
    <!-- Hero -->
    <section class="hero">
      <div class="hero__text">
        <h1>Master Chinese <span class="hero__accent">Radicals</span></h1>
        <p>84 radicals across 5 categories. Study with flashcards, test yourself with quizzes.</p>
      </div>
      <div class="hero__ring">
        <ProgressRing :percent="store.overallProgress" :size="120" :stroke="10" />
        <div class="hero__ring-label">
          <span class="hero__ring-pct">{{ store.overallProgress }}%</span>
          <span class="hero__ring-sub">mastered</span>
        </div>
      </div>
    </section>

    <!-- Quick stats -->
    <div class="stats-row">
      <div class="stat-chip">
        <span class="stat-chip__icon">📚</span>
        <span class="stat-chip__val">{{ store.knownCount }}</span>
        <span class="stat-chip__label">/ 84 known</span>
      </div>
      <div class="stat-chip">
        <span class="stat-chip__icon">🔥</span>
        <span class="stat-chip__val">{{ store.streak }}</span>
        <span class="stat-chip__label">day streak</span>
      </div>
      <div class="stat-chip">
        <span class="stat-chip__icon">🎯</span>
        <span class="stat-chip__val">{{ store.dueForReview.length }}</span>
        <span class="stat-chip__label">due review</span>
      </div>
    </div>

    <!-- Categories -->
    <h2 class="section-title">Categories</h2>
    <div class="categories">
      <CategoryCard
        v-for="cat in categories"
        :key="cat.id"
        :cat="cat"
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
import CategoryCard from '../components/CategoryCard.vue'
import ProgressRing from '../components/ProgressRing.vue'

const store = useProgressStore()
const router = useRouter()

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

// Hero
.hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $s6;
  background: linear-gradient(135deg, rgba($structural, 0.12), rgba($abstract, 0.08));
  border: 1px solid $border;
  border-radius: $r-xl;
  padding: $s7 $s8;

  @media (max-width: 600px) { flex-direction: column; padding: $s6; text-align: center; }

  h1 { font-size: clamp(26px, 5vw, 40px); font-weight: 900; letter-spacing: -0.04em; line-height: 1.1; }

  &__accent {
    background: linear-gradient(90deg, $structural, $abstract);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  p { margin-top: $s3; color: $text-secondary; font-size: 15px; max-width: 420px; line-height: 1.6; }

  &__ring { position: relative; flex-shrink: 0; }

  &__ring-label {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }

  &__ring-pct { font-size: 22px; font-weight: 800; }
  &__ring-sub { font-size: 11px; color: $text-secondary; font-weight: 500; }
}

// Stats row
.stats-row {
  display: flex;
  gap: $s3;
  flex-wrap: wrap;
}

.stat-chip {
  display: flex;
  align-items: center;
  gap: $s2;
  background: $bg-card;
  border: 1px solid $border;
  border-radius: 100px;
  padding: $s2 $s4;
  font-size: 14px;

  &__icon { font-size: 16px; }
  &__val  { font-weight: 700; }
  &__label { color: $text-secondary; }
}

// Section
.section-title {
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: $text-muted;
}

// Categories grid
.categories {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: $s4;
}

.danger-zone {
  margin-top: auto;
  padding-top: $s6;
  display: flex;
  justify-content: flex-end;
}
</style>
