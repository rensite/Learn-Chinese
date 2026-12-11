<template>
  <teleport to="body">
    <transition name="ses">
      <div v-if="mode" class="ses-overlay">
        <div class="ses-inner">
          <StudySession v-if="mode === 'study'" :key="'s-' + category" :category="category" />
          <QuizSession  v-else                  :key="'q-' + category" :category="category" />
        </div>
      </div>
    </transition>
  </teleport>
</template>

<script setup>
import { watch, onUnmounted } from 'vue'
import StudySession from './StudySession.vue'
import QuizSession from './QuizSession.vue'
import { useSession } from '../composables/useSession.js'

const { mode, category } = useSession()

watch(mode, (m) => {
  document.body.style.overflow = m ? 'hidden' : ''
})
onUnmounted(() => { document.body.style.overflow = '' })
</script>

<style lang="scss" scoped>
@use '../styles/main.scss' as *;

.ses-overlay {
  position: fixed;
  inset: 0;
  z-index: 350; // below the Method panel (400) so why-chips can open it on top
  background: $bg;
  overflow-y: auto;
}

.ses-inner {
  min-height: 100%;
  max-width: 960px;
  margin: 0 auto;
  padding: $s7 $s6 $s6;
  display: flex;
  flex-direction: column;

  @media (max-width: 600px) { padding: $s5 $s4 $s4; }

  :deep(.session) {
    flex: 1;
    display: flex;
    flex-direction: column;
  }
}

.ses-enter-active, .ses-leave-active { transition: opacity 0.25s ease, transform 0.3s cubic-bezier(0.25, 0.8, 0.35, 1); }
.ses-enter-from, .ses-leave-to { opacity: 0; transform: translateY(3%); }
</style>
