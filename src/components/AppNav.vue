<template>
  <nav class="app-nav">
    <button class="nav-brand" @click="scrollTop">
      <span class="seal">字</span>
      <span class="nav-brand__name">RadicalIQ</span>
    </button>

    <div class="nav-links">
      <button class="nav-link" @click="scrollTo('sec-try')">Learn</button>
      <button class="nav-link" @click="scrollTo('sec-numbers')">Numbers</button>
      <button class="nav-link" @click="scrollTo('sec-catalog')">Catalog</button>
      <button class="nav-link" @click="openMethod()">Method</button>
    </div>

    <div class="nav-stats">
      <span class="nav-stat">Streak {{ store.streak }}</span>
      <span class="nav-stat nav-stat--pct">{{ store.overallProgress }}%</span>
    </div>
  </nav>
</template>

<script setup>
import { useProgressStore } from '../stores/progress.js'
import { useMethodPanel } from '../composables/useMethodPanel.js'
import { useSession } from '../composables/useSession.js'

const store = useProgressStore()
const { open: openMethod } = useMethodPanel()
const session = useSession()

function scrollTo(id) {
  session.close() // if a session overlay is open, return to the page first
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function scrollTop() {
  session.close()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<style lang="scss" scoped>
@use '../styles/main.scss' as *;

.app-nav {
  display: flex;
  align-items: center;
  gap: $s6;
  padding: 0 $s6;
  height: 60px;
  background: rgba($bg, 0.92);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid $rule;
  position: sticky;
  top: 0;
  z-index: 100;
}

.nav-brand {
  display: flex;
  align-items: center;
  gap: $s3;
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  flex-shrink: 0;

  &__name {
    font-family: $font-serif;
    font-size: 19px;
    font-weight: 500;
    letter-spacing: -0.02em;
    color: $ink;
  }
}

.nav-links {
  display: flex;
  gap: $s4;
  flex: 1;
}

.nav-link {
  @include mono-label;
  padding: $s2 0;
  background: none;
  border: none;
  border-bottom: 1px solid transparent;
  cursor: pointer;
  color: $ink-mute;
  transition: all 0.15s;

  &:hover { color: $red; }
}

.nav-stats {
  display: flex;
  gap: $s4;
  margin-left: auto;

  @media (max-width: 480px) {
    .nav-stat:not(.nav-stat--pct) { display: none; }
  }
}

.nav-stat {
  @include mono-label;
  color: $ink-mute;

  &--pct { color: $red; }
}
</style>
