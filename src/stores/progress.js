import { defineStore } from 'pinia'
import { RADICALS } from '../data/radicals.js'

export const useProgressStore = defineStore('progress', {
  state: () => ({
    // { [radicalId]: { mastery: 0-3, lastSeen: timestamp, seenCount: 0 } }
    radicals: Object.fromEntries(
      RADICALS.map(r => [r.id, { mastery: 0, lastSeen: null, seenCount: 0 }])
    ),
    streak: 0,
    lastStudyDate: null,
    sessionStats: { correct: 0, total: 0 },
  }),

  getters: {
    masteryOf: (state) => (id) => state.radicals[id]?.mastery ?? 0,

    categoryProgress: (state) => (catId) => {
      const inCat = RADICALS.filter(r => r.category === catId)
      const totalStars = inCat.length * 3
      const earned = inCat.reduce((sum, r) => sum + (state.radicals[r.id]?.mastery ?? 0), 0)
      return Math.round((earned / totalStars) * 100)
    },

    overallProgress: (state) => {
      const total = RADICALS.length * 3
      const earned = RADICALS.reduce((sum, r) => sum + (state.radicals[r.id]?.mastery ?? 0), 0)
      return Math.round((earned / total) * 100)
    },

    knownCount: (state) => {
      return RADICALS.filter(r => (state.radicals[r.id]?.mastery ?? 0) >= 3).length
    },

    dueForReview: (state) => {
      const now = Date.now()
      return RADICALS.filter(r => {
        const info = state.radicals[r.id]
        if (!info?.lastSeen) return true
        const mastery = info.mastery
        const intervals = [0, 60000, 300000, 86400000] // 0, 1min, 5min, 1day
        return (now - info.lastSeen) >= (intervals[mastery] ?? 0)
      })
    },
  },

  actions: {
    rate(id, rating) {
      // rating: 'again' | 'hard' | 'easy'
      const info = this.radicals[id]
      if (!info) return
      if (rating === 'again') {
        info.mastery = Math.max(0, info.mastery - 1)
      } else if (rating === 'hard') {
        // stay
      } else if (rating === 'easy') {
        info.mastery = Math.min(3, info.mastery + 1)
      }
      info.lastSeen = Date.now()
      info.seenCount++
      this.sessionStats.total++
      if (rating === 'easy') this.sessionStats.correct++
    },

    markQuizAnswer(id, correct) {
      const info = this.radicals[id]
      if (!info) return
      if (correct) {
        info.mastery = Math.min(3, info.mastery + 1)
        this.sessionStats.correct++
      } else {
        info.mastery = Math.max(0, info.mastery - 1)
      }
      info.lastSeen = Date.now()
      info.seenCount++
      this.sessionStats.total++
    },

    updateStreak() {
      const today = new Date().toDateString()
      if (this.lastStudyDate === today) return
      const yesterday = new Date(Date.now() - 86400000).toDateString()
      this.streak = this.lastStudyDate === yesterday ? this.streak + 1 : 1
      this.lastStudyDate = today
    },

    resetSession() {
      this.sessionStats = { correct: 0, total: 0 }
    },

    resetAll() {
      this.radicals = Object.fromEntries(
        RADICALS.map(r => [r.id, { mastery: 0, lastSeen: null, seenCount: 0 }])
      )
      this.streak = 0
      this.lastStudyDate = null
      this.sessionStats = { correct: 0, total: 0 }
    },
  },

  persist: true,
})
