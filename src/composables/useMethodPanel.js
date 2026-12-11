import { ref } from 'vue'

// Module-scope state: one panel instance shared across the whole app.
const isOpen = ref(false)
const target = ref(null) // principle number ('01'…'05') to scroll to, or null

export function useMethodPanel() {
  function open(section = null) {
    target.value = section
    isOpen.value = true
  }
  function close() {
    isOpen.value = false
  }
  return { isOpen, target, open, close }
}
