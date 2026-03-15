<template>
  <div class="cat-card" :class="`cat-card--${cat.id}`" :style="{ '--cat': cat.color }">
    <div class="cat-card__header">
      <span class="cat-card__emoji">{{ cat.emoji }}</span>
      <div class="cat-card__meta">
        <h3 class="cat-card__name">{{ cat.label }}</h3>
        <span class="cat-card__count">{{ count }} radicals</span>
      </div>
      <span class="cat-card__pct">{{ progress }}%</span>
    </div>

    <div class="cat-card__bar">
      <div class="cat-card__bar-fill" :style="{ width: progress + '%' }" />
    </div>

    <div class="cat-card__actions">
      <button class="btn btn--sm cat-card__btn-study" @click="$emit('study')">
        📖 Flashcards
      </button>
      <button class="btn btn--sm cat-card__btn-quiz" @click="$emit('quiz')">
        🎯 Quiz
      </button>
    </div>
  </div>
</template>

<script setup>
defineProps({ cat: Object, progress: Number, count: Number })
defineEmits(['study', 'quiz'])
</script>

<style lang="scss" scoped>
@use '../styles/main.scss' as *;

.cat-card {
  background: $bg-card;
  border: 1px solid $border;
  border-radius: $r-lg;
  padding: $s5;
  @include card-hover;
  cursor: default;

  &__header {
    display: flex;
    align-items: center;
    gap: $s3;
    margin-bottom: $s4;
  }

  &__emoji { font-size: 28px; flex-shrink: 0; }

  &__meta { flex: 1; min-width: 0; }

  &__name {
    font-size: 15px;
    font-weight: 700;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__count { font-size: 12px; color: $text-muted; }

  &__pct {
    font-size: 20px;
    font-weight: 800;
    color: var(--cat);
    flex-shrink: 0;
  }

  &__bar {
    height: 5px;
    background: rgba(255,255,255,0.07);
    border-radius: 100px;
    overflow: hidden;
    margin-bottom: $s4;
  }

  &__bar-fill {
    height: 100%;
    background: var(--cat);
    border-radius: 100px;
    transition: width 0.6s ease;
    box-shadow: 0 0 8px var(--cat);
  }

  &__actions {
    display: flex;
    gap: $s2;
  }

  &__btn-study {
    flex: 1;
    background: rgba(var(--cat-rgb, 255,255,255), 0.1);
    border-color: rgba(255,255,255,0.1);
    color: var(--cat);
    &:hover { background: rgba(255,255,255,0.12); }
  }

  &__btn-quiz {
    flex: 1;
    &:hover { background: $bg-card-hover; }
  }
}
</style>
