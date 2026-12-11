<template>
  <div class="catalog">
    <!-- Sticky filter toolbar -->
    <div class="browse-filters">
      <!-- Category dropdown -->
      <div class="filter-select-wrap">
        <select v-model="selectedCat" class="filter-select">
          <option v-for="opt in catFilters" :key="opt.id" :value="opt.id">
            {{ opt.label }}
          </option>
        </select>
      </div>

      <!-- Mastery: dropdown on mobile, chips on desktop -->
      <div class="filter-select-wrap filter-mastery-dd">
        <select v-model="selectedMastery" class="filter-select">
          <option v-for="m in masteryFilters" :key="m.id" :value="m.id">
            {{ m.label }}
          </option>
        </select>
      </div>

      <div class="filter-sep filter-mastery-chips" />

      <button
        v-for="m in masteryFilters"
        :key="m.id"
        class="filter-chip filter-mastery-chips"
        :class="{ 'filter-chip--active': selectedMastery === m.id }"
        @click="selectedMastery = m.id"
      >
        {{ m.label }}
      </button>

      <!-- Inline search -->
      <div class="filter-search">
        <input
          v-model="search"
          class="filter-search__input"
          placeholder="人 · rén · ren"
          autocomplete="off"
          spellcheck="false"
        />
        <button v-if="search" class="filter-search__clear" @click="search = ''">✕</button>
      </div>

      <span class="browse-count mono">{{ filtered.length }}</span>
    </div>

    <!-- Grid -->
    <div class="radical-grid">
      <div
        v-for="r in filtered"
        :key="r.id"
        class="radical-tile"
        @click="selected = r"
      >
        <div v-if="r.alt" class="radical-tile__alt glyph">{{ r.alt }}</div>
        <div class="radical-tile__glyph glyph">{{ r.glyph }}</div>
        <div class="radical-tile__pinyin mono">{{ r.pinyin }}</div>
        <div class="radical-tile__meaning">{{ r.meaning }}</div>
      </div>
    </div>

    <p v-if="!filtered.length" class="browse-empty">No radicals match your filters.</p>

    <!-- Detail modal -->
    <transition name="fade">
      <div v-if="selected" class="modal-overlay" @click.self="selected = null">
        <div class="modal">
          <button class="modal__close btn btn--icon btn--ghost" @click="selected = null">✕</button>
          <div class="modal__glyph glyph">{{ selected.glyph }}</div>
          <div v-if="selected.alt" class="modal__alt mono">alt · <span class="glyph">{{ selected.alt }}</span></div>
          <div class="modal__image">{{ selected.image }}</div>
          <div class="modal__pinyin">{{ selected.pinyin }}</div>
          <div class="modal__meaning">{{ selected.meaning }}</div>
          <p class="modal__logic">{{ selected.logic }}</p>
          <span class="badge modal__cat">{{ CATEGORIES[selected.category].label }}</span>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useProgressStore } from '../stores/progress.js'
import { CATEGORIES, RADICALS } from '../data/radicals.js'

const store = useProgressStore()

const catFilters = [
  { id: 'all', label: 'All categories' },
  ...Object.values(CATEGORIES),
]
const masteryFilters = [
  { id: 'all',      label: 'All' },
  { id: 'unlearned',label: 'New' },
  { id: 'learning', label: 'Learning' },
  { id: 'mastered', label: 'Mastered' },
]

const selectedCat     = ref('all')
const selectedMastery = ref('all')
const search          = ref('')
const selected        = ref(null)

// Strip Unicode tone diacritics so plain ASCII matches toned pinyin
// e.g. "ren" matches "rén", "shi" matches "shǐ"
function normalizePinyin(str) {
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

const filtered = computed(() => {
  return RADICALS.filter(r => {
    if (selectedCat.value !== 'all' && r.category !== selectedCat.value) return false
    const m = store.masteryOf(r.id)
    if (selectedMastery.value === 'unlearned' && m !== 0) return false
    if (selectedMastery.value === 'learning'  && (m === 0 || m === 3)) return false
    if (selectedMastery.value === 'mastered'  && m < 3) return false
    if (search.value) {
      const q = normalizePinyin(search.value)
      return (
        r.glyph.includes(search.value) ||
        normalizePinyin(r.pinyin).includes(q) ||
        r.meaning.toLowerCase().includes(q)
      )
    }
    return true
  })
})
</script>

<style lang="scss" scoped>
@use '../styles/main.scss' as *;

.catalog {
  display: flex;
  flex-direction: column;
  gap: $s5;
}

.browse-filters {
  display: flex;
  flex-wrap: wrap;
  gap: $s2;
  align-items: center;
  position: sticky;
  top: 60px; // height of AppNav
  z-index: 50;
  background: rgba($bg, 0.92);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  padding: $s3 0;
  border-bottom: 1px solid $rule;

  // Mastery dropdown only visible on mobile
  .filter-mastery-dd { display: none; }

  @media (max-width: 600px) {
    // Hide chips + separator, show dropdown instead
    .filter-mastery-chips { display: none; }
    .filter-mastery-dd    { display: inline-flex; }
  }
}

.filter-select-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;

  &::after {
    content: '▾';
    position: absolute;
    right: $s3;
    pointer-events: none;
    color: $ink-mute;
    font-size: 11px;
  }
}

.filter-select {
  appearance: none;
  -webkit-appearance: none;
  background: transparent;
  border: 1px solid $rule-strong;
  border-radius: $r-md;
  color: $ink;
  @include mono-label;
  font-size: 11px;
  padding: $s2 $s7 $s2 $s3;
  cursor: pointer;
  outline: none;
  transition: border-color 0.15s;

  &:hover  { border-color: $ink; }
  &:focus  { border-color: $ink; }

  option { background: $bg; color: $ink; }
}

.filter-chip {
  @include btn-base;
  font-size: 11px;
  padding: $s1 $s3;
  border-radius: $r-md;
  color: $ink-mute;

  &:hover { color: $ink; background: $bg-deep; }
  &--active { color: $red; border-color: $red; }
}

.filter-sep {
  width: 1px;
  height: 20px;
  background: $rule-strong;
  margin: 0 $s1;
}

.filter-search {
  display: flex;
  align-items: center;
  gap: $s1;
  flex: 1;
  min-width: 140px;
  border: 1px solid $rule-strong;
  border-radius: $r-md;
  padding: $s2 $s3;
  margin-left: $s2;

  &:focus-within { border-color: $ink; }

  &__input {
    flex: 1;
    min-width: 0;
    background: transparent;
    border: none;
    outline: none;
    font-family: $font-ui;
    font-size: 14px;
    color: $ink;
    caret-color: $red;
    &::placeholder { color: $ink-mute; }
  }

  &__clear {
    background: none;
    border: none;
    color: $ink-mute;
    font-size: 12px;
    cursor: pointer;
    padding: 0 2px;
    transition: color 0.15s;
    &:hover { color: $ink; }
  }
}

.browse-count {
  font-size: 11px;
  color: $red;
  min-width: 24px;
  text-align: right;
}

.radical-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 0;
  border-top: 1px solid $rule;
  border-left: 1px solid $rule;
}

.radical-tile {
  border-right: 1px solid $rule;
  border-bottom: 1px solid $rule;
  padding: $s5 $s4;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $s1;
  cursor: pointer;
  transition: background 0.2s;
  position: relative;
  min-height: 170px;
  justify-content: center;

  &:hover { background: $bg-deep; }

  &__glyph  { font-size: 56px; color: $ink; line-height: 1; }

  // Alt form sits in the top-right corner — never affects layout
  &__alt {
    position: absolute;
    top: $s2;
    right: $s3;
    font-size: 20px;
    color: $ink-mute;
    line-height: 1;
  }

  &__pinyin { margin-top: $s2; color: $red; font-size: 11px; text-transform: none; letter-spacing: 0.04em; }
  &__meaning {
    font-family: $font-serif;
    font-size: 15px;
    color: $ink-soft;
    text-align: center;
  }
}

.browse-empty {
  text-align: center;
  color: $ink-mute;
  padding: $s8;
}

// ── Modal ─────────────────────────────────────────────────────
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba($bg-dark, 0.55);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
  padding: $s4;
}

.modal {
  background: $bg;
  border: 1px solid $rule-strong;
  border-radius: $r-xl;
  padding: $s8;
  max-width: 400px;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $s3;
  position: relative;
  box-shadow: 0 32px 80px rgba($bg-dark, 0.35);

  // hairline inner frame, like the flashcard
  &::after { @include inner-frame(10px, $rule); }

  &__close {
    position: absolute;
    top: $s4;
    right: $s4;
    z-index: 1;
  }

  &__glyph  { font-size: 96px; color: $ink; }
  &__alt    { color: $ink-mute; .glyph { font-size: 18px; } }
  &__image  { position: absolute; top: $s5; left: $s5; font-size: 28px; line-height: 1; opacity: 0.9; transform: rotate(-9deg); }
  &__pinyin {
    font-family: $font-serif;
    font-style: italic;
    font-size: 30px;
    color: $red;
    margin-top: $s2;
  }
  &__meaning { font-family: $font-serif; font-size: 24px; color: $ink; }
  &__logic  { font-size: 14px; color: $ink-soft; font-style: italic; text-align: center; line-height: 1.6; max-width: 300px; }
  &__cat    { margin-top: $s3; color: $ink-soft; }
}
</style>
