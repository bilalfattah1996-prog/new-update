import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface DailyProgress {
  date: string // YYYY-MM-DD
  ayahsRead: number
}

interface ProgressState {
  totalAyahsRead: number
  streakDays: number
  lastReadDate: string | null
  xp: number
  level: number
  badges: string[]
  history: DailyProgress[]
  incrementAyahsRead: (count: number) => void
  checkStreak: () => void
  unlockBadge: (badgeId: string) => void
}

const XP_PER_AYAH = 10
const XP_PER_LEVEL = 1000

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      totalAyahsRead: 0,
      streakDays: 0,
      lastReadDate: null,
      xp: 0,
      level: 1,
      badges: [],
      history: [],

      incrementAyahsRead: (count) => {
        const today = new Date().toISOString().split('T')[0]
        const state = get()
        
        let newStreak = state.streakDays
        if (state.lastReadDate !== today) {
           const yesterday = new Date()
           yesterday.setDate(yesterday.getDate() - 1)
           const yesterdayStr = yesterday.toISOString().split('T')[0]
           
           if (state.lastReadDate === yesterdayStr) {
             newStreak += 1
           } else if (state.lastReadDate !== today) {
             newStreak = 1
           }
        }

        const newXp = state.xp + (count * XP_PER_AYAH)
        const newLevel = Math.floor(newXp / XP_PER_LEVEL) + 1

        const historyIndex = state.history.findIndex(h => h.date === today)
        let newHistory = [...state.history]
        if (historyIndex >= 0) {
          newHistory[historyIndex].ayahsRead += count
        } else {
          newHistory.push({ date: today, ayahsRead: count })
          // keep only last 7 days for history
          if (newHistory.length > 7) newHistory.shift()
        }

        const newBadges = [...state.badges]
        // Auto-unlock some badges
        if (newLevel >= 5 && !newBadges.includes('advanced')) newBadges.push('advanced')
        if (newStreak >= 7 && !newBadges.includes('consistent')) newBadges.push('consistent')
        if (state.totalAyahsRead + count >= 10 && !newBadges.includes('beginner')) newBadges.push('beginner')

        set({
          totalAyahsRead: state.totalAyahsRead + count,
          xp: newXp,
          level: newLevel,
          streakDays: newStreak,
          lastReadDate: today,
          history: newHistory,
          badges: newBadges
        })
      },

      checkStreak: () => {
        const today = new Date().toISOString().split('T')[0]
        const yesterday = new Date()
        yesterday.setDate(yesterday.getDate() - 1)
        const yesterdayStr = yesterday.toISOString().split('T')[0]

        const state = get()
        if (state.lastReadDate !== today && state.lastReadDate !== yesterdayStr && state.streakDays > 0) {
          set({ streakDays: 0 }) // Lost streak
        }
      },

      unlockBadge: (badgeId) => {
        const state = get()
        if (!state.badges.includes(badgeId)) {
          set({ badges: [...state.badges, badgeId] })
        }
      }
    }),
    {
      name: 'quran-progress-storage', // key in localStorage
    }
  )
)
