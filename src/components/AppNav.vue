<template>
  <nav class="app-nav">
    <router-link to="/" class="nav-brand">
      <span class="nav-brand__glyph glyph">字</span>
      <span class="nav-brand__name">RadicalIQ</span>
    </router-link>

    <div class="nav-links">
      <router-link to="/"       class="nav-link" exact-active-class="nav-link--active">🏠 Home</router-link>
      <router-link to="/browse" class="nav-link" active-class="nav-link--active">🔍 Browse</router-link>
    </div>

    <div class="nav-stats">
      <span class="nav-stat">🔥 {{ store.streak }}</span>
      <span class="nav-stat">⭐ {{ store.overallProgress }}%</span>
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
  background: rgba($bg-surface, 0.95);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid $border;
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

  &__glyph {
    font-size: 28px;
    background: linear-gradient(135deg, $structural, $abstract);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  &__name {
    font-size: 18px;
    font-weight: 800;
    letter-spacing: -0.03em;
    color: $text-primary;
  }
}

.nav-links {
  display: flex;
  gap: $s2;
  flex: 1;
}

.nav-link {
  padding: $s2 $s4;
  border-radius: $r-sm;
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  color: $text-secondary;
  transition: all 0.15s;

  &:hover { color: $text-primary; background: $bg-card; }
  &--active { color: $text-primary; background: $bg-card; }
}

.nav-stats {
  display: flex;
  gap: $s3;
  margin-left: auto;
}

.nav-stat {
  font-size: 13px;
  font-weight: 600;
  color: $text-secondary;
  background: $bg-card;
  padding: $s1 $s3;
  border-radius: 100px;
  border: 1px solid $border;
}
</style>
