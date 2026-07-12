<template>
  <div class="cat-row">
    <span class="cat-row__num mono">{{ String(index).padStart(2, '0') }}</span>

    <span class="cat-row__glyph glyph">{{ glyphFor(cat.id) }}</span>

    <div class="cat-row__meta">
      <h3 class="cat-row__name">{{ cat.label }}</h3>
      <span class="cat-row__count mono">{{ count }} radicals · {{ progress }}%</span>
      <div class="cat-row__bar">
        <div class="cat-row__bar-fill" :style="{ width: progress + '%' }" />
      </div>
    </div>

    <div class="cat-row__actions">
      <button class="cat-row__link" @click="$emit('study')">Study →</button>
      <button class="cat-row__link" @click="$emit('quiz')">Quiz →</button>
    </div>
  </div>
</template>

<script setup>
defineProps({ cat: Object, progress: Number, count: Number, index: Number })
defineEmits(['study', 'quiz'])

const GLYPHS = {
  human:      '人',
  nature:     '水',
  structural: '宀',
  tools:      '刀',
  abstract:   '心',
}
function glyphFor(id) { return GLYPHS[id] ?? '字' }
</script>

<style lang="scss" scoped>
@use '../styles/main.scss' as *;

.cat-row {
  display: grid;
  grid-template-columns: 34px 56px 1fr auto;
  align-items: center;
  gap: $s4;
  padding: $s5 $s2;
  border-bottom: 1px solid $rule;
  transition: background 0.25s;

  &:hover { background: $bg-deep; }

  @media (max-width: 600px) {
    grid-template-columns: 28px 44px 1fr;
    row-gap: $s3;
  }

  &__num { color: $ink-mute; }

  &__glyph {
    font-size: 40px;
    color: $ink;

    @media (max-width: 600px) { font-size: 32px; }
  }

  &__meta { min-width: 0; }

  &__name {
    font-family: $font-serif;
    font-weight: 400;
    font-size: 20px;
    letter-spacing: -0.02em;
    color: $ink;
  }

  &__count {
    display: block;
    margin-top: 3px;
    color: $ink-mute;
    font-size: 11px;
  }

  &__bar {
    margin-top: $s2;
    height: 2px;
    background: $rule;
    overflow: hidden;
    max-width: 320px;
  }

  &__bar-fill {
    height: 100%;
    background: $red;
    transition: width 0.6s ease;
  }

  &__actions {
    display: flex;
    gap: $s4;

    @media (max-width: 600px) {
      grid-column: 2 / -1;
    }
  }

  &__link {
    @include mono-label;
    background: none;
    border: none;
    cursor: pointer;
    color: $red;
    padding: $s2 0;
    transition: color 0.15s;

    &:hover { color: $red-deep; text-decoration: underline; text-underline-offset: 3px; }
  }
}
</style>
