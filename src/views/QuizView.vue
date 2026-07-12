<template>
  <div class="page quiz">
    <div class="quiz-header">
      <button class="btn btn--ghost btn--sm" @click="$router.back()">← Back</button>
      <div class="quiz-header__info">
        <span class="quiz-header__cat mono">{{ cat.label }}</span>
        <span class="quiz-header__score mono">{{ correct }} / {{ total }}</span>
      </div>
    </div>

    <div class="study-bar">
      <div class="study-bar__fill" :style="{ width: (total / deck.length * 100) + '%' }" />
    </div>

    <!-- Done -->
    <div v-if="done" class="done-card">
      <div class="done-card__seal seal">{{ scoreSeal }}</div>
      <h2>{{ scoreTitle }}</h2>
      <p>You scored <strong>{{ correct }} / {{ deck.length }}</strong> ({{ Math.round(correct/deck.length*100) }}%)</p>
      <div class="done-card__actions">
        <button class="btn btn--primary" @click="restart">Play Again</button>
        <button class="btn" @click="$router.push({ name: 'study', params: { category } })">Review Cards</button>
        <button class="btn btn--ghost" @click="$router.push('/')">Home</button>
      </div>
    </div>

    <!-- Question -->
    <div v-else class="quiz-arena">
      <div class="quiz-question">
        <div class="quiz-glyph glyph">{{ current.glyph }}</div>
        <p class="quiz-prompt mono">What does this radical mean?</p>
      </div>

      <div class="quiz-options">
        <button
          v-for="opt in options"
          :key="opt.id"
          class="quiz-option"
          :class="optionClass(opt)"
          :disabled="answered"
          @click="answer(opt)"
        >
          <span class="quiz-option__meaning">{{ opt.meaning }}</span>
          <span class="quiz-option__pinyin mono">{{ opt.pinyin }}</span>
        </button>
      </div>

      <transition name="fade">
        <div v-if="answered" class="quiz-feedback" :class="lastCorrect ? 'quiz-feedback--ok' : 'quiz-feedback--err'">
          <strong>{{ lastCorrect ? 'Correct' : 'Wrong' }}</strong>
          {{ lastCorrect ? '' : `— it was: ${current.meaning} (${current.pinyin})` }}
          <button class="btn btn--sm" @click="next" style="margin-left:auto">
            {{ total < deck.length ? 'Next →' : 'Finish' }}
          </button>
        </div>
      </transition>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useProgressStore } from '../stores/progress.js'
import { CATEGORIES, RADICALS, getByCategory } from '../data/radicals.js'
import { useTelegram } from '../composables/useTelegram.js'

const route    = useRoute()
const router   = useRouter()
const store    = useProgressStore()
const { haptic, backButton } = useTelegram()
const category = route.params.category
const cat      = CATEGORIES[category]
const deck     = [...getByCategory(category)].sort(() => Math.random() - 0.5)

onMounted(() => {
  backButton.show()
  backButton.onClick(() => router.back())
})
onUnmounted(() => backButton.hide())

const idx      = ref(0)
const done     = ref(false)
const answered = ref(false)
const lastCorrect = ref(false)
const correct  = ref(0)
const total    = ref(0)
const selected = ref(null)

const current = computed(() => deck[idx.value])

// Build 4 MCQ options: 1 correct + 3 random wrong
const options = computed(() => {
  const distractors = RADICALS
    .filter(r => r.id !== current.value.id)
    .sort(() => Math.random() - 0.5)
    .slice(0, 3)
  return [current.value, ...distractors].sort(() => Math.random() - 0.5)
})

function answer(opt) {
  if (answered.value) return
  selected.value = opt
  answered.value = true
  const isCorrect = opt.id === current.value.id
  lastCorrect.value = isCorrect
  store.markQuizAnswer(current.value.id, isCorrect)
  store.updateStreak()
  total.value++
  if (isCorrect) { correct.value++; haptic.success() }
  else haptic.error()
}

function next() {
  answered.value = false
  selected.value = null
  if (idx.value < deck.length - 1) idx.value++
  else done.value = true
}

function restart() {
  deck.sort(() => Math.random() - 0.5)
  idx.value = 0; done.value = false
  answered.value = false; selected.value = null
  correct.value = 0; total.value = 0
}

function optionClass(opt) {
  if (!answered.value) return ''
  if (opt.id === current.value.id) return 'quiz-option--correct'
  if (opt.id === selected.value?.id) return 'quiz-option--wrong'
  return 'quiz-option--dim'
}

const scoreSeal = computed(() => {
  const pct = correct.value / deck.length
  return pct === 1 ? '滿' : pct >= 0.7 ? '好' : pct >= 0.4 ? '學' : '再'
})

const scoreTitle = computed(() => {
  const pct = correct.value / deck.length
  return pct === 1 ? 'Perfect score!' : pct >= 0.7 ? 'Great work!' : pct >= 0.4 ? 'Keep studying!' : 'Need more practice'
})
</script>

<style lang="scss" scoped>
@use '../styles/main.scss' as *;

.quiz { gap: $s5; }

.quiz-header {
  display: flex;
  align-items: center;
  gap: $s4;
  width: 100%;

  &__info { flex: 1; display: flex; justify-content: space-between; align-items: center; }
  &__cat   { color: $red; }
  &__score { color: $ink-mute; }
}

.study-bar {
  width: 100%;
  height: 2px;
  background: $rule;
  overflow: hidden;
  &__fill { height: 100%; background: $red; transition: width 0.4s ease; }
}

.quiz-arena {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $s6;
  width: 100%;
}

.quiz-question {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $s4;
}

.quiz-glyph {
  font-size: 120px;
  line-height: 1;
  color: $ink;
}

.quiz-prompt {
  color: $ink-mute;
}

.quiz-options {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: $s3;
  width: 100%;
  max-width: 560px;

  @media (max-width: 480px) { grid-template-columns: 1fr; }
}

.quiz-option {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $s1;
  padding: $s4;
  background: transparent;
  border: 1px solid $rule-strong;
  border-radius: $r-md;
  color: $ink;
  cursor: pointer;
  transition: all 0.18s;
  font-family: $font-ui;

  &:not(:disabled):hover {
    background: $bg-deep;
    border-color: $ink;
  }

  &__meaning {
    font-family: $font-serif;
    font-size: 19px;
    letter-spacing: -0.01em;
  }
  &__pinyin { color: $ink-mute; font-size: 11px; }

  &--correct {
    background: rgba($success, 0.08) !important;
    border-color: $success !important;
    .quiz-option__pinyin { color: $success; }
  }

  &--wrong {
    background: rgba($error, 0.07) !important;
    border-color: $error !important;
    .quiz-option__pinyin { color: $error; }
  }

  &--dim { opacity: 0.35; }
}

.quiz-feedback {
  display: flex;
  align-items: center;
  gap: $s4;
  width: 100%;
  max-width: 560px;
  padding: $s4 $s5;
  border-radius: $r-md;
  font-size: 14px;

  strong { font-family: $font-mono; text-transform: uppercase; letter-spacing: 0.08em; font-size: 12px; }

  &--ok  { border: 1px solid rgba($success, 0.4); color: $success; background: rgba($success, 0.06); }
  &--err { border: 1px solid rgba($error, 0.4);   color: $error;   background: rgba($error, 0.05); }
}

.done-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $s5;
  text-align: center;
  padding: $s8;
  flex: 1;
  justify-content: center;

  &__seal { width: 64px; height: 64px; font-size: 30px; }
  h2 { @include serif-display; font-size: 34px; }
  p  { color: $ink-soft; }
  &__actions { display: flex; gap: $s3; flex-wrap: wrap; justify-content: center; }
}
</style>
