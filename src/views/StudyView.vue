<template>
  <div class="page study">
    <!-- Header -->
    <div class="study-header">
      <button class="btn btn--ghost btn--sm" @click="$router.back()">← Back</button>
      <div class="study-header__info">
        <span class="study-header__cat mono">{{ cat.label }}</span>
        <span class="study-header__progress mono">{{ String(idx + 1).padStart(2, '0') }} / {{ deck.length }}</span>
      </div>
    </div>

    <!-- Progress bar -->
    <div class="study-bar">
      <div class="study-bar__fill" :style="{ width: ((idx + 1) / deck.length * 100) + '%' }" />
    </div>

    <!-- Done state -->
    <div v-if="done" class="done-card">
      <div class="done-card__seal seal">完</div>
      <h2>Session complete</h2>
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
        <!-- Front — paper -->
        <div class="flashcard__face flashcard__front">
          <template v-if="cardReady">
            <div class="fc-glyph glyph">{{ card.glyph }}</div>
            <div v-if="card.alt" class="fc-alt-corner glyph">{{ card.alt }}</div>
            <p class="fc-hint mono">Tap to reveal →</p>
          </template>
        </div>
        <!-- Back — red panel -->
        <div class="flashcard__face flashcard__back">
          <template v-if="cardReady">
            <div class="fc-glyph fc-glyph--sm glyph">{{ card.glyph }}</div>
            <div v-if="card.alt" class="fc-alt-corner fc-alt-corner--gold glyph">{{ card.alt }}</div>
            <div class="fc-pinyin">{{ card.pinyin }}</div>
            <div class="fc-meaning">{{ card.meaning }}</div>
            <div class="fc-logic">{{ card.logic }}</div>
            <div class="stars stars--gold">
              <span v-for="i in 3" :key="i" class="star" :class="{ filled: store.masteryOf(card.id) >= i }">★</span>
            </div>
          </template>
        </div>
      </div>

      <p class="card-area__tip mono">{{ flipped ? 'Rate yourself, then move on' : 'Click card to reveal' }}</p>
    </div>

    <!-- Rating buttons -->
    <transition name="fade">
      <div v-if="flipped && !done" class="rating-bar">
        <button class="btn rating-btn rating-btn--again" @click="rate('again')">Again</button>
        <button class="btn rating-btn rating-btn--hard"  @click="rate('hard')">Hard</button>
        <button class="btn rating-btn rating-btn--easy"  @click="rate('easy')">Easy</button>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useProgressStore } from '../stores/progress.js'
import { CATEGORIES, getByCategory } from '../data/radicals.js'
import { useTelegram } from '../composables/useTelegram.js'

const route    = useRoute()
const router   = useRouter()
const store    = useProgressStore()
const { haptic, backButton } = useTelegram()
const category = route.params.category
const cat      = CATEGORIES[category]

const deck  = getByCategory(category)
const idx   = ref(0)
const done  = ref(false)
const flipped = ref(false)

const card = computed(() => deck[idx.value])

const transitioning = ref(false)
const cardReady     = ref(true)

onMounted(() => {
  backButton.show()
  backButton.onClick(() => router.back())
})
onUnmounted(() => backButton.hide())

function flip() {
  if (transitioning.value) return
  haptic.tap()
  flipped.value = !flipped.value
}

function rate(rating) {
  store.rate(card.value.id, rating)
  store.updateStreak()

  if (rating === 'easy')  haptic.success()
  else if (rating === 'again') haptic.error()
  else haptic.warning()

  flipped.value    = false
  transitioning.value = true
  cardReady.value  = false

  setTimeout(() => {
    if (idx.value < deck.length - 1) idx.value++
    else { done.value = true; transitioning.value = false; haptic.heavy(); return }
  }, 275)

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

  &__info { flex: 1; display: flex; justify-content: space-between; align-items: center; }
  &__cat { color: $red; }
  &__progress { color: $ink-mute; }
}

.study-bar {
  width: 100%;
  height: 2px;
  background: $rule;
  overflow: hidden;
  &__fill { height: 100%; background: $red; transition: width 0.4s ease; }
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

  &__tip { font-size: 11px; color: $ink-mute; }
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
  }

  // Front — paper with a hairline double frame
  &__front {
    background: $cream;
    border: 1px solid $rule-strong;

    &::after { @include inner-frame(10px, $rule); }
  }

  // Back — red panel with gold frame
  &__back {
    transform: rotateY(180deg);
    @include red-panel;
    padding: $s6;

    &::after { @include inner-frame(10px); }
  }
}

.fc-glyph {
  font-size: 120px;
  color: $ink;
  &--sm { font-size: 56px; color: rgba($gold-soft, 0.55); }
}

.fc-alt-corner {
  position: absolute;
  top: $s4;
  right: $s5;
  font-size: 36px;
  color: $ink-mute;
  line-height: 1;

  &--gold { color: rgba($gold-soft, 0.5); }
}

.fc-hint { font-size: 11px; color: $ink-mute; }

.fc-pinyin {
  font-family: $font-serif;
  font-style: italic;
  font-size: 40px;
  color: $gold;
  letter-spacing: 0.02em;
}

.fc-meaning {
  font-family: $font-serif;
  font-size: 26px;
  color: $gold-soft;
}

.fc-logic {
  font-size: 14px;
  color: rgba($gold-soft, 0.75);
  text-align: center;
  font-style: italic;
  max-width: 340px;
  line-height: 1.55;
}

.stars--gold .star {
  color: rgba($gold-soft, 0.3);
  &.filled { color: $gold; }
}

// ── Done ──────────────────────────────────────────────────────
.done-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $s5;
  text-align: center;
  padding: $s8;

  &__seal { width: 64px; height: 64px; font-size: 30px; }
  h2 { @include serif-display; font-size: 34px; }
  p  { color: $ink-soft; }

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
  padding: $s4;

  &--again {
    color: $error;
    border-color: rgba($error, 0.4);
    &:hover { background: rgba($error, 0.07); border-color: $error; }
  }
  &--hard {
    color: $warn;
    border-color: rgba($warn, 0.4);
    &:hover { background: rgba($warn, 0.08); border-color: $warn; }
  }
  &--easy {
    color: $success;
    border-color: rgba($success, 0.4);
    &:hover { background: rgba($success, 0.08); border-color: $success; }
  }
}
</style>
