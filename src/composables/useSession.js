import { ref } from 'vue'

// Module-scope state: study/quiz sessions open as overlays over the article,
// so the app stays a single page.
const mode = ref(null)     // null | 'study' | 'quiz'
const category = ref(null) // category id

export function useSession() {
  function openStudy(cat) { category.value = cat; mode.value = 'study' }
  function openQuiz(cat)  { category.value = cat; mode.value = 'quiz' }
  function switchTo(m)    { mode.value = m }
  function close()        { mode.value = null }
  return { mode, category, openStudy, openQuiz, switchTo, close }
}
