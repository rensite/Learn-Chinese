<template>
  <nav class="app-nav">
    <router-link to="/" class="nav-brand">
      <span class="seal">字</span>
      <span class="nav-brand__name">RadicalIQ</span>
    </router-link>

    <div class="nav-links">
      <router-link to="/"       class="nav-link" exact-active-class="nav-link--active">Home</router-link>
      <router-link to="/browse" class="nav-link" active-class="nav-link--active">Browse</router-link>
    </div>

    <div class="nav-stats">
      <span class="nav-stat">Streak {{ store.streak }}</span>
      <span class="nav-stat nav-stat--pct">{{ store.overallProgress }}%</span>
    </div>
  </nav>
</template>

<script setup>
import { useProgressStore } from '../stores/progress.js'
const store = useProgressStore()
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
  text-decoration: none;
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
  text-decoration: none;
  color: $ink-mute;
  border-bottom: 1px solid transparent;
  transition: all 0.15s;

  &:hover { color: $ink; }
  &--active { color: $red; border-bottom-color: $red; }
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
