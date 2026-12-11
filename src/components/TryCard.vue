<template>
  <div class="try-area">
    <div class="try-card" :class="{ flipped }" @click="flip">
      <div class="try-card__face try-card__front">
        <template v-if="ready">
          <div class="try-glyph glyph">{{ card.glyph }}</div>
          <p class="try-hint mono">Tap — what does it mean?</p>
        </template>
      </div>
      <div class="try-card__face try-card__back">
        <template v-if="ready">
          <div class="try-image">{{ card.image }}</div>
          <div class="try-glyph try-glyph--sm glyph">{{ card.glyph }}</div>
          <div class="try-pinyin">{{ card.pinyin }}</div>
          <div class="try-meaning">{{ card.meaning }}</div>
        </template>
      </div>
    </div>

    <button class="btn btn--sm try-next" @click.stop="next">Another →</button>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { RADICALS } from '../data/radicals.js'
import { useProgressStore } from '../stores/progress.js'
import { useTelegram } from '../composables/useTelegram.js'

const store = useProgressStore()
const { haptic } = useTelegram()

const flipped = ref(false)
const ready   = ref(true)
const card    = ref(pick())

function pick(current = null) {
  let r = current
  while (!r || r === current) r = RADICALS[Math.floor(Math.random() * RADICALS.length)]
  return r
}

function flip() {
  haptic.tap()
  if (!flipped.value) store.markReviewed(card.value.id)
  flipped.value = !flipped.value
}

function next() {
  haptic.tap()
  flipped.value = false
  ready.value = false
  setTimeout(() => {
    card.value = pick(card.value)
    ready.value = true
  }, 275)
}
</script>

<style lang="scss" scoped>
@use '../styles/main.scss' as *;

.try-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $s4;
  perspective: 1000px;
}

.try-card {
  width: min(420px, 100%);
  height: 250px;
  position: relative;
  transform-style: preserve-3d;
  transition: transform 0.55s cubic-bezier(0.4,0,0.2,1);
  cursor: pointer;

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
    gap: $s2;
  }

  // Front reads as part of the page — no card chrome, just the glyph on paper
  &__front {
    background: transparent;
  }

  &__back {
    transform: rotateY(180deg);
    @include red-panel;
    &::after { @include inner-frame(8px); }
  }
}

.try-glyph {
  font-size: 96px;
  color: $ink;
  &--sm { font-size: 40px; color: rgba($gold-soft, 0.55); }
}

.try-image {
  position: absolute;
  top: $s3;
  left: $s4;
  font-size: 24px;
  line-height: 1;
  opacity: 0.9;
  transform: rotate(-9deg);
}

.try-hint { font-size: 11px; color: $ink-mute; }

.try-pinyin {
  font-family: $font-serif;
  font-style: italic;
  font-size: 32px;
  color: $gold;
}

.try-meaning {
  font-family: $font-serif;
  font-size: 22px;
  color: $gold-soft;
}

.try-next { margin-top: $s2; }
</style>
