<template>
  <div class="page quiz">
    <div class="page-header quiz-header">
      <button class="btn btn--ghost btn--sm" @click="$router.back()">← Back</button>
      <div class="quiz-header__info">
        <span class="quiz-header__cat" :style="{ color: cat.color }">{{ cat.emoji }} {{ cat.label }}</span>
        <span class="quiz-header__score">{{ correct }} / {{ total }}</span>
      </div>
    </div>

    <div class="study-bar">
      <div class="study-bar__fill" :style="{ width: (total / deck.length * 100) + '%', background: cat.color }" />
    </div>

    <!-- Done -->
    <div v-if="done" class="done-card">
      <div class="done-card__emoji">{{ scoreEmoji }}</div>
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
        <div class="quiz-glyph glyph" :style="{ color: cat.color }">{{ current.glyph }}</div>
        <p class="quiz-prompt">What does this radical mean?</p>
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
          <span class="quiz-option__pinyin">{{ opt.pinyin }}</span>
          <span class="quiz-option__icon">{{ optionIcon(opt) }}</span>
        </button>
      </div>

      <transition name="fade">
        <div v-if="answered" class="quiz-feedback" :class="lastCorrect ? 'quiz-feedback--ok' : 'quiz-feedback--err'">
          <strong>{{ lastCorrect ? '✅ Correct!' : '❌ Wrong!' }}</strong>
          {{ lastCorrect ? '' : `It was: ${current.meaning} (${current.pinyin})` }}
          <button class="btn btn--sm" @click="next" style="margin-left:auto">
            {{ total < deck.length ? 'Next →' : 'Finish' }}
          </button>
        </div>
      </transition>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useProgressStore } from '../stores/progress.js'
import { CATEGORIES, RADICALS, getByCategory } from '../data/radicals.js'

const route    = useRoute()
const store    = useProgressStore()
const category = route.params.category
const cat      = CATEGORIES[category]
const deck     = [...getByCategory(category)].sort(() => Math.random() - 0.5)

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
  if (isCorrect) correct.value++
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

function optionIcon(opt) {
  if (!answered.value) return ''
  if (opt.id === current.value.id) return '✅'
  if (opt.id === selected.value?.id) return '❌'
  return ''
}

const scoreEmoji = computed(() => {
  const pct = correct.value / deck.length
  return pct === 1 ? '🏆' : pct >= 0.7 ? '🎉' : pct >= 0.4 ? '📚' : '😅'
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
  margin-bottom: 0;

  &__info { flex: 1; display: flex; justify-content: space-between; align-items: center; }
  &__cat  { font-weight: 700; font-size: 15px; }
  &__score { font-size: 14px; font-weight: 700; color: $text-secondary; }
}

.study-bar {
  width: 100%;
  height: 4px;
  background: rgba(255,255,255,0.07);
  border-radius: 100px;
  overflow: hidden;
  &__fill { height: 100%; border-radius: 100px; transition: width 0.4s ease; }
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
  gap: $s3;
}

.quiz-glyph {
  font-size: 120px;
  line-height: 1;
  filter: drop-shadow(0 0 30px currentColor);
}

.quiz-prompt {
  font-size: 18px;
  color: $text-secondary;
  font-weight: 500;
}

.quiz-options {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: $s3;
  width: 100%;
  max-width: 560px;
}

.quiz-option {
  @include btn-base;
  flex-direction: column;
  gap: $s1;
  padding: $s4;
  background: $bg-card;
  border: 2px solid $border;
  color: $text-primary;
  border-radius: $r-md;
  transition: all 0.18s;
  position: relative;

  &:not(:disabled):hover {
    background: $bg-card-hover;
    border-color: $border-strong;
    transform: translateY(-2px);
  }

  &__meaning { font-size: 18px; font-weight: 700; }
  &__pinyin  { font-size: 14px; color: $text-secondary; }
  &__icon    { position: absolute; top: $s2; right: $s3; font-size: 16px; }

  &--correct {
    background: rgba($success, 0.12) !important;
    border-color: $success !important;
    box-shadow: 0 0 20px rgba($success, 0.2);
  }

  &--wrong {
    background: rgba($error, 0.12) !important;
    border-color: $error !important;
  }

  &--dim { opacity: 0.4; }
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
  font-weight: 500;

  &--ok  { background: rgba($success, 0.12); border: 1px solid rgba($success, 0.3); color: $success; }
  &--err { background: rgba($error, 0.12);   border: 1px solid rgba($error, 0.3);   color: $error; }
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

  &__emoji { font-size: 64px; }
  h2 { font-size: 28px; font-weight: 800; }
  p  { color: $text-secondary; }
  &__actions { display: flex; gap: $s3; flex-wrap: wrap; justify-content: center; }
}
</style>
