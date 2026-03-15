<template>
  <div id="app-shell">
    <AppNav />
    <main>
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>
  </div>
</template>

<script setup>
import AppNav from './components/AppNav.vue'
</script>

<style lang="scss">
@import './styles/main.scss';
#app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
main { flex: 1; display: flex; flex-direction: column; }
</style>
