<template>
  <div class="session study">
    <!-- Header -->
    <div class="study-header">
      <button class="btn btn--ghost btn--sm" @click="close()">✕ Close</button>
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
        <button class="btn" @click="switchTo('quiz')">Take Quiz</button>
        <button class="btn btn--ghost" @click="close()">Back to page</button>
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
            <div class="fc-image">{{ card.image }}</div>
            <div class="fc-pinyin">{{ card.pinyin }}</div>
            <div class="fc-meaning">{{ card.meaning }}</div>
            <div class="fc-logic">{{ card.logic }}</div>
          </template>
        </div>
      </div>

      <p class="card-area__tip mono">{{ flipped ? 'Take a moment, then move on' : 'Click card to reveal' }}</p>
    </div>

    <!-- Advance -->
    <transition name="fade">
      <div v-if="flipped && !done" class="next-bar">
        <button class="btn btn--primary next-btn" @click="advance">
          {{ idx < deck.length - 1 ? 'Next card →' : 'Finish' }}
        </button>
      </div>
    </transition>

    <button class="why-chip mono" @click="openMethod('03')">Why recall first? · 03 →</button>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useProgressStore } from '../stores/progress.js'
import { CATEGORIES, getByCategory } from '../data/radicals.js'
import { useTelegram } from '../composables/useTelegram.js'
import { useMethodPanel } from '../composables/useMethodPanel.js'
import { useSession } from '../composables/useSession.js'

const props = defineProps({ category: { type: String, required: true } })

const store = useProgressStore()
const { haptic, backButton } = useTelegram()
const { open: openMethod } = useMethodPanel()
const { close, switchTo } = useSession()

const cat = CATEGORIES[props.category]

// Interleaving: shuffle the deck so cards aren't learned in a fixed order.
// Fixed order lets each card cue the next, building a fragile serial chain;
// shuffling forces independent retrieval (a desirable difficulty).
function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const deck  = ref(shuffle(getByCategory(props.category)))
const idx   = ref(0)
const done  = ref(false)
const flipped = ref(false)

const card = computed(() => deck.value[idx.value])

const transitioning = ref(false)
const cardReady     = ref(true)

onMounted(() => {
  backButton.show()
  backButton.onClick(close)
})
onUnmounted(() => backButton.hide())

function flip() {
  if (transitioning.value) return
  haptic.tap()
  flipped.value = !flipped.value
}

function advance() {
  store.markReviewed(card.value.id)
  store.updateStreak()
  haptic.tap()

  flipped.value    = false
  transitioning.value = true
  cardReady.value  = false

  setTimeout(() => {
    if (idx.value < deck.value.length - 1) idx.value++
    else { done.value = true; transitioning.value = false; haptic.heavy(); return }
  }, 275)

  setTimeout(() => {
    cardReady.value     = true
    transitioning.value = false
  }, 560)
}

function restart() {
  deck.value = shuffle(deck.value)   // reshuffle so the reorder isn't memorised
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
  &--sm { font-size: 44px; color: rgba($gold-soft, 0.55); }
}

// The vivid image anchor — a corner accent at the reveal moment, not body text
.fc-image {
  position: absolute;
  top: $s4;
  left: $s5;
  font-size: 26px;
  line-height: 1;
  opacity: 0.9;
  transform: rotate(-9deg);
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

// ── Advance ───────────────────────────────────────────────────
.next-bar {
  display: flex;
  justify-content: center;
  width: 100%;
  max-width: 480px;
}

.next-btn {
  min-width: 200px;
  padding: $s4 $s7;
}

.why-chip {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 10px;
  color: $ink-mute;
  padding: $s2 0;
  transition: color 0.15s;

  &:hover { color: $red; }
}
</style>
