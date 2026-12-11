<template>
  <div class="mmap">
    <div class="mmap__grid">
      <div
        v-for="r in RADICALS"
        :key="r.id"
        class="mmap__cell glyph"
        :class="`mmap__cell--m${store.masteryOf(r.id)}`"
        :title="`${r.glyph} · ${r.pinyin} — ${r.meaning}`"
      >
        {{ r.glyph }}
      </div>
    </div>

    <div class="mmap__legend">
      <span v-for="l in legend" :key="l.m" class="mmap__key mono">
        <i class="mmap__swatch" :class="`mmap__cell--m${l.m}`" />{{ l.label }}
      </span>
    </div>
  </div>
</template>

<script setup>
import { RADICALS } from '../data/radicals.js'
import { useProgressStore } from '../stores/progress.js'

const store = useProgressStore()

const legend = [
  { m: 0, label: 'New' },
  { m: 1, label: 'Seen' },
  { m: 2, label: 'Learning' },
  { m: 3, label: 'Mastered' },
]
</script>

<style lang="scss" scoped>
@use '../styles/main.scss' as *;

.mmap {
  display: flex;
  flex-direction: column;
  gap: $s4;
}

.mmap__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(38px, 1fr));
  gap: 3px;
}

.mmap__cell {
  aspect-ratio: 1;
  display: grid;
  place-items: center;
  font-size: 16px;
  border-radius: $r-sm;
  transition: background 0.3s, color 0.3s;
  cursor: default;

  // 0 — untouched paper
  &--m0 {
    background: transparent;
    border: 1px solid $rule;
    color: rgba($ink-mute, 0.55);
  }
  // 1 — first contact
  &--m1 {
    background: rgba($red, 0.12);
    color: $red;
  }
  // 2 — warming up
  &--m2 {
    background: $red;
    color: $gold-soft;
  }
  // 3 — mastered: gold
  &--m3 {
    background: $gold;
    color: $red-deep;
  }
}

.mmap__legend {
  display: flex;
  flex-wrap: wrap;
  gap: $s4;
}

.mmap__key {
  display: inline-flex;
  align-items: center;
  gap: $s2;
  font-size: 10px;
  color: $ink-soft;
}

.mmap__swatch {
  width: 14px;
  height: 14px;
  border-radius: 2px;
  display: inline-block;
}
</style>
