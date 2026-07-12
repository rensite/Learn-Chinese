<template>
  <div class="page browse">
    <div class="page-header">
      <div class="sec-label" style="margin-bottom: 12px">02 — Full catalog</div>
      <h1>Browse Radicals</h1>
      <p>All 84 radicals — filter by category or mastery level.</p>
    </div>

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

      <span class="browse-count mono">{{ filtered.length }} radicals</span>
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
        <div class="stars radical-tile__stars">
          <span v-for="i in 3" :key="i" class="star" :class="{ filled: store.masteryOf(r.id) >= i }">★</span>
        </div>
      </div>
    </div>

    <p v-if="!filtered.length" class="browse-empty">No radicals match your filters.</p>

    <!-- Floating search bar -->
    <teleport to="body">
      <div class="float-search">
        <span class="float-search__count">{{ filtered.length }}</span>
        <input
          v-model="search"
          class="float-search__input"
          placeholder="人 · rén · ren"
          autocomplete="off"
          spellcheck="false"
        />
        <button v-if="search" class="float-search__clear" @click="search = ''">✕</button>
      </div>
    </teleport>

    <!-- Detail modal -->
    <transition name="fade">
      <div v-if="selected" class="modal-overlay" @click.self="selected = null">
        <div class="modal">
          <button class="modal__close btn btn--icon btn--ghost" @click="selected = null">✕</button>
          <div class="modal__glyph glyph">{{ selected.glyph }}</div>
          <div v-if="selected.alt" class="modal__alt mono">alt · <span class="glyph">{{ selected.alt }}</span></div>
          <div class="modal__pinyin">{{ selected.pinyin }}</div>
          <div class="modal__meaning">{{ selected.meaning }}</div>
          <p class="modal__logic">{{ selected.logic }}</p>
          <div class="stars modal__stars">
            <span v-for="i in 3" :key="i" class="star" :class="{ filled: store.masteryOf(selected.id) >= i }">★</span>
          </div>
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

.browse {
  gap: $s5;
  padding-bottom: 100px; // space for floating search bar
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
  margin: 0 (-$s6); // bleed to page edges
  padding-left: $s6;
  padding-right: $s6;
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

.browse-count {
  margin-left: auto;
  font-size: 11px;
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
  &__stars  { margin-top: $s2; }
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

<!-- Global: float-search is teleported to <body> so it can't be scoped -->
<style lang="scss">
@use '../styles/main.scss' as *;

.float-search {
  position: fixed;
  bottom: $s5;
  left: 50%;
  transform: translateX(-50%);
  z-index: 300;
  display: flex;
  align-items: center;
  gap: $s3;
  width: min(560px, calc(100vw - 32px));
  background: rgba($bg, 0.88);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid $rule-strong;
  border-radius: $r-md;
  padding: $s3 $s4;
  box-shadow: 0 12px 40px rgba($bg-dark, 0.18);

  &__count {
    flex-shrink: 0;
    font-family: $font-mono;
    font-size: 11px;
    font-weight: 500;
    color: $red;
    border: 1px solid $rule-strong;
    border-radius: $r-sm;
    padding: 2px 10px;
    min-width: 32px;
    text-align: center;
  }

  &__input {
    flex: 1;
    background: transparent;
    border: none;
    outline: none;
    font-family: $font-ui;
    font-size: 16px;
    color: $ink;
    caret-color: $red;
    &::placeholder { color: $ink-mute; }
  }

  &__clear {
    flex-shrink: 0;
    background: none;
    border: none;
    color: $ink-mute;
    font-size: 14px;
    cursor: pointer;
    padding: 2px 4px;
    transition: color 0.15s;
    &:hover { color: $ink; }
  }
}
</style>
