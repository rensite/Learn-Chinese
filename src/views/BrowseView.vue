<template>
  <div class="page browse">
    <div class="page-header">
      <h1>Browse Radicals</h1>
      <p>All 84 radicals — filter by category or mastery level.</p>
    </div>

    <!-- Filters -->
    <div class="browse-filters">
      <!-- Category dropdown -->
      <div class="filter-select-wrap">
        <select v-model="selectedCat" class="filter-select">
          <option v-for="opt in catFilters" :key="opt.id" :value="opt.id">
            {{ opt.emoji }} {{ opt.label }}
          </option>
        </select>
      </div>

      <div class="filter-sep" />

      <button
        v-for="m in masteryFilters"
        :key="m.id"
        class="filter-chip"
        :class="{ 'filter-chip--active': selectedMastery === m.id }"
        @click="selectedMastery = m.id"
      >
        {{ m.label }}
      </button>

      <input
        v-model="search"
        class="browse-search"
        placeholder="🔍 Search: 人, rén, or ren…"
      />
    </div>

    <!-- Grid -->
    <div class="radical-grid">
      <div
        v-for="r in filtered"
        :key="r.id"
        class="radical-tile"
        :style="{ '--cat': catColor(r.category) }"
        @click="selected = r"
      >
        <div v-if="r.alt" class="radical-tile__alt glyph">{{ r.alt }}</div>
        <div class="radical-tile__glyph glyph">{{ r.glyph }}</div>
        <div class="radical-tile__pinyin">{{ r.pinyin }}</div>
        <div class="radical-tile__meaning">{{ r.meaning }}</div>
        <div class="stars radical-tile__stars">
          <span v-for="i in 3" :key="i" class="star" :class="{ filled: store.masteryOf(r.id) >= i }">★</span>
        </div>
        <div class="radical-tile__bar">
          <div class="radical-tile__bar-fill" :style="{ width: (store.masteryOf(r.id) / 3 * 100) + '%' }" />
        </div>
      </div>
    </div>

    <p v-if="!filtered.length" class="browse-empty">No radicals match your filters.</p>

    <!-- Detail modal -->
    <transition name="fade">
      <div v-if="selected" class="modal-overlay" @click.self="selected = null">
        <div class="modal" :style="{ '--cat': catColor(selected.category) }">
          <button class="modal__close btn btn--icon btn--ghost" @click="selected = null">✕</button>
          <div class="modal__glyph glyph">{{ selected.glyph }}</div>
          <div v-if="selected.alt" class="modal__alt glyph">alt: {{ selected.alt }}</div>
          <div class="modal__pinyin">{{ selected.pinyin }}</div>
          <div class="modal__meaning">{{ selected.meaning }}</div>
          <p class="modal__logic">" {{ selected.logic }} "</p>
          <div class="stars modal__stars">
            <span v-for="i in 3" :key="i" class="star" :class="{ filled: store.masteryOf(selected.id) >= i }">★</span>
          </div>
          <span class="badge modal__cat" :style="{ background: catColor(selected.category) + '22', color: catColor(selected.category) }">
            {{ CATEGORIES[selected.category].emoji }} {{ CATEGORIES[selected.category].label }}
          </span>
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
  { id: 'all', emoji: '🌐', label: 'All', color: '#8b90a8' },
  ...Object.values(CATEGORIES),
]
const masteryFilters = [
  { id: 'all',      label: 'All' },
  { id: 'unlearned',label: '⬜ New' },
  { id: 'learning', label: '🌙 Learning' },
  { id: 'mastered', label: '⭐ Mastered' },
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

function catColor(catId) { return CATEGORIES[catId]?.color ?? '#8b90a8' }
</script>

<style lang="scss" scoped>
@use '../styles/main.scss' as *;

.browse {
  gap: $s5;
}

.browse-filters {
  display: flex;
  flex-wrap: wrap;
  gap: $s2;
  align-items: center;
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
    color: $text-secondary;
    font-size: 12px;
  }
}

.filter-select {
  appearance: none;
  -webkit-appearance: none;
  background: $bg-card;
  border: 1px solid $border;
  border-radius: $r-md;
  color: $text-primary;
  font-family: $font-ui;
  font-size: 14px;
  font-weight: 500;
  padding: $s2 $s7 $s2 $s4;
  cursor: pointer;
  outline: none;
  transition: border-color 0.15s;

  &:hover  { border-color: $border-strong; }
  &:focus  { border-color: $border-strong; }

  option { background: $bg-surface; color: $text-primary; }
}

.filter-chip {
  @include btn-base;
  font-size: 13px;
  padding: $s1 $s3;
  background: $bg-card;
  color: $text-secondary;
  border: 1px solid $border;
  border-radius: 100px;
  &:hover { color: $text-primary; background: $bg-card-hover; }
  &--active { color: $text-primary; background: $bg-card-hover; }
}

.filter-sep {
  width: 1px;
  height: 20px;
  background: $border;
  margin: 0 $s1;
}

.browse-search {
  margin-left: auto;
  background: $bg-card;
  border: 1px solid $border;
  border-radius: $r-md;
  padding: $s2 $s4;
  color: $text-primary;
  font-family: $font-ui;
  font-size: 13px;
  outline: none;
  width: 240px;
  transition: border-color 0.15s;
  &:focus { border-color: $border-strong; }
  &::placeholder { color: $text-muted; }
}

.radical-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: $s3;
}

.radical-tile {
  background: $bg-card;
  border: 1px solid $border;
  border-radius: $r-md;
  padding: $s4;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $s1;
  cursor: pointer;
  transition: all 0.18s;
  position: relative;
  height: 190px;
  justify-content: center;

  &:hover {
    border-color: var(--cat);
    background: $bg-card-hover;
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(0,0,0,0.3), 0 0 0 1px var(--cat);
  }

  &__glyph  { font-size: 64px; color: $text-primary; line-height: 1; }

  // Alt form sits in the top-right corner — never affects layout
  &__alt {
    position: absolute;
    top: $s2;
    right: $s3;
    font-size: 22px;
    color: $text-muted;
    line-height: 1;
  }

  &__pinyin { font-size: 16px; font-weight: 700; color: var(--cat); }
  &__meaning { font-size: 14px; color: $text-secondary; text-align: center; }
  &__stars  { margin-top: $s1; }

  &__bar {
    width: 100%;
    height: 3px;
    background: rgba(255,255,255,0.07);
    border-radius: 100px;
    overflow: hidden;
    margin-top: $s1;
  }
  &__bar-fill {
    height: 100%;
    background: var(--cat);
    border-radius: 100px;
    transition: width 0.4s;
  }
}

.browse-empty {
  text-align: center;
  color: $text-muted;
  padding: $s8;
}

// ── Modal ─────────────────────────────────────────────────────
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.7);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
  padding: $s4;
}

.modal {
  background: $bg-card;
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: $r-xl;
  padding: $s7 $s8;
  max-width: 400px;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $s4;
  position: relative;
  box-shadow: 0 32px 80px rgba(0,0,0,0.6);

  &__close {
    position: absolute;
    top: $s4;
    right: $s4;
  }

  &__glyph  { font-size: 90px; color: var(--cat); filter: drop-shadow(0 0 24px var(--cat)); }
  &__alt    { font-size: 20px; color: $text-muted; }
  &__pinyin { font-size: 28px; font-weight: 800; color: var(--cat); }
  &__meaning { font-size: 22px; font-weight: 700; }
  &__logic  { font-size: 14px; color: $text-secondary; font-style: italic; text-align: center; line-height: 1.6; }
  &__stars  { }
  &__cat    { margin-top: $s2; }
}
</style>
