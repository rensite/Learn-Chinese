<template>
  <div id="app-shell">
    <AppNav />
    <main>
      <ArticleView />
    </main>
    <SessionOverlay />
    <MethodPanel />
  </div>
</template>

<script setup>
import AppNav from './components/AppNav.vue'
import ArticleView from './views/ArticleView.vue'
import SessionOverlay from './components/SessionOverlay.vue'
import MethodPanel from './components/MethodPanel.vue'
</script>

<style lang="scss">
@use './styles/main.scss';
#app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
main { flex: 1; display: flex; flex-direction: column; }
</style>
