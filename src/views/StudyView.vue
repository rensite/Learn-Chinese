<template>
  <div class="page study">
    <!-- Header -->
    <div class="page-header study-header">
      <button class="btn btn--ghost btn--sm" @click="$router.back()">← Back</button>
      <div class="study-header__info">
        <span class="study-header__cat" :style="{ color: cat.color }">{{ cat.emoji }} {{ cat.label }}</span>
        <span class="study-header__progress">{{ idx + 1 }} / {{ deck.length }}</span>
      </div>
    </div>

    <!-- Progress bar -->
    <div class="study-bar">
      <div class="study-bar__fill" :style="{ width: ((idx + 1) / deck.length * 100) + '%', background: cat.color }" />
    </div>

    <!-- Done state -->
    <div v-if="done" class="done-card">
      <div class="done-card__emoji">🎉</div>
      <h2>Session complete!</h2>
      <p>You reviewed <strong>{{ deck.length }}</strong> radicals.</p>
      <div class="done-card__actions">
        <button class="btn btn--primary" @click="restart">Study Again</button>
        <button class="btn" @click="$router.push({ name: 'quiz', params: { category } })">Take Quiz</button>
        <button class="btn btn--ghost" @click="$router.push('/')">Home</button>
      </div>
    </div>

    <!-- Flashcard -->
    <div v-else class="card-area" @click="flip">
      <div class="flashcard" :class="{ flipped }">
        <!-- Front -->
        <div class="flashcard__face flashcard__front" :style="{ '--cat': cat.color }">
          <template v-if="cardReady">
            <div class="fc-glyph glyph">{{ card.glyph }}</div>
            <div v-if="card.alt" class="fc-alt-corner glyph">{{ card.alt }}</div>
            <p class="fc-hint">tap to reveal →</p>
          </template>
        </div>
        <!-- Back -->
        <div class="flashcard__face flashcard__back" :style="{ '--cat': cat.color }">
          <template v-if="cardReady">
            <div class="fc-glyph fc-glyph--sm glyph">{{ card.glyph }}</div>
            <div v-if="card.alt" class="fc-alt-corner glyph">{{ card.alt }}</div>
            <div class="fc-pinyin">{{ card.pinyin }}</div>
            <div class="fc-meaning">{{ card.meaning }}</div>
            <div class="fc-logic">" {{ card.logic }} "</div>
            <div class="stars">
              <span v-for="i in 3" :key="i" class="star" :class="{ filled: store.masteryOf(card.id) >= i }">★</span>
            </div>
          </template>
        </div>
      </div>

      <p class="card-area__tip">{{ flipped ? 'Rate yourself, then move on' : 'Click card to reveal' }}</p>
    </div>

    <!-- Rating buttons -->
    <transition name="fade">
      <div v-if="flipped && !done" class="rating-bar">
        <button class="btn rating-btn rating-btn--again" @click="rate('again')">❌ Again</button>
        <button class="btn rating-btn rating-btn--hard"  @click="rate('hard')">😐 Hard</button>
        <button class="btn rating-btn rating-btn--easy"  @click="rate('easy')">✅ Easy</button>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useProgressStore } from '../stores/progress.js'
import { CATEGORIES, getByCategory } from '../data/radicals.js'

const route    = useRoute()
const store    = useProgressStore()
const category = route.params.category
const cat      = CATEGORIES[category]

const deck  = getByCategory(category)
const idx   = ref(0)
const done  = ref(false)
const flipped = ref(false)

const card = computed(() => deck[idx.value])

const transitioning = ref(false)
const cardReady     = ref(true)

function flip() {
  if (transitioning.value) return
  flipped.value = !flipped.value
}

function rate(rating) {
  store.rate(card.value.id, rating)
  store.updateStreak()
  flipped.value    = false   // start flip-back
  transitioning.value = true
  cardReady.value  = false   // blank the content immediately

  // At midpoint (~275ms) the card is edge-on: safe to swap content
  setTimeout(() => {
    if (idx.value < deck.length - 1) idx.value++
    else { done.value = true; transitioning.value = false; return }
  }, 275)

  // After full flip-back: reveal new card content
  setTimeout(() => {
    cardReady.value     = true
    transitioning.value = false
  }, 560)
}

function restart() {
  idx.value = 0; done.value = false
  flipped.value = false; transitioning.value = false; cardReady.value = true
}
</script>

<style lang="scss" scoped>
@use '../styles/main.scss' as *;

.study {
  align-items: center;
  gap: $s5;
}

.study-header {
  display: flex;
  align-items: center;
  gap: $s4;
  width: 100%;
  margin-bottom: 0;

  &__info { flex: 1; display: flex; justify-content: space-between; align-items: center; }
  &__cat { font-weight: 700; font-size: 15px; }
  &__progress { font-size: 13px; color: $text-muted; }
}

.study-bar {
  width: 100%;
  height: 4px;
  background: rgba(255,255,255,0.07);
  border-radius: 100px;
  overflow: hidden;
  &__fill { height: 100%; border-radius: 100px; transition: width 0.4s ease; }
}

// ── Flashcard 3-D flip ─────────────────────────────────────────
.card-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $s4;
  perspective: 1000px;
  cursor: pointer;
  flex: 1;
  justify-content: center;
  width: 100%;

  &__tip { font-size: 12px; color: $text-muted; letter-spacing: 0.05em; }
}

.flashcard {
  width: min(480px, 100%);
  height: 300px;
  position: relative;
  transform-style: preserve-3d;
  transition: transform 0.55s cubic-bezier(0.4,0,0.2,1);

  &.flipped { transform: rotateY(180deg); }

  &__face {
    position: absolute;
    inset: 0;
    backface-visibility: hidden;
    -webkit-backface-visibility: hidden;
    border-radius: $r-xl;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: $s3;
    border: 1px solid rgba(255,255,255,0.1);
  }

  &__front {
    background: linear-gradient(145deg, $bg-card, $bg-surface);
    box-shadow: 0 0 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.06);
  }

  &__back {
    transform: rotateY(180deg);
    background: linear-gradient(145deg, rgba(var(--cat-rgb, 91, 141, 238), 0.12), $bg-card);
    border-color: rgba(255,255,255,0.12);
    box-shadow: 0 0 60px rgba(0,0,0,0.5);
    padding: $s6;
  }
}

.fc-glyph {
  font-size: 112px;
  line-height: 1;
  color: $text-primary;
  &--sm { font-size: 60px; opacity: 0.6; }
}

.fc-alt-corner {
  position: absolute;
  top: $s4;
  right: $s5;
  font-size: 40px;
  color: $text-muted;
  line-height: 1;
  opacity: 0.85;
}

.fc-hint { font-size: 12px; color: $text-muted; letter-spacing: 0.05em; }

.fc-pinyin  { font-size: 38px; font-weight: 800; color: var(--cat); letter-spacing: 0.05em; }
.fc-meaning { font-size: 26px; font-weight: 700; }
.fc-logic   { font-size: 15px; color: $text-secondary; text-align: center; font-style: italic; max-width: 320px; line-height: 1.5; }

// ── Done ──────────────────────────────────────────────────────
.done-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $s5;
  text-align: center;
  padding: $s8;

  &__emoji { font-size: 64px; }
  h2 { font-size: 28px; font-weight: 800; }
  p  { color: $text-secondary; }

  &__actions { display: flex; gap: $s3; flex-wrap: wrap; justify-content: center; }
}

// ── Rating bar ────────────────────────────────────────────────
.rating-bar {
  display: flex;
  gap: $s3;
  width: 100%;
  max-width: 480px;
}

.rating-btn {
  flex: 1;
  font-size: 15px;
  padding: $s4;
  border-radius: $r-md;

  &--again {
    background: rgba($error, 0.15);
    color: $error;
    border-color: rgba($error, 0.3);
    &:hover { background: rgba($error, 0.25); }
  }
  &--hard {
    background: rgba($warn, 0.12);
    color: $warn;
    border-color: rgba($warn, 0.25);
    &:hover { background: rgba($warn, 0.22); }
  }
  &--easy {
    background: rgba($success, 0.12);
    color: $success;
    border-color: rgba($success, 0.25);
    &:hover { background: rgba($success, 0.22); }
  }
}
</style>
