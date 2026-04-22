'use client'

import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Flame, Trophy, Target, BookOpen, Star, Medal } from 'lucide-react'
import { useProgressStore } from '@/store/useProgressStore'
import { useAppStore } from '@/store/useAppStore'

const BADGES = [
  { id: 'beginner', name: 'Seeker', desc: 'Read first 10 Ayahs', icon: Star, color: 'text-amber-500', bg: 'bg-amber-500/10' },
  { id: 'consistent', name: 'Steadfast', desc: '7 Day Streak', icon: Flame, color: 'text-orange-500', bg: 'bg-orange-500/10' },
  { id: 'advanced', name: 'Scholar', desc: 'Reach Level 5', icon: Trophy, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
  { id: 'master', name: 'Master', desc: 'Complete 1000 Ayahs', icon: Medal, color: 'text-purple-500', bg: 'bg-purple-500/10' },
]

export default function ProgressDashboard({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  const { totalAyahsRead, streakDays, xp, level, badges, history } = useProgressStore()
  const { activeSurah, activeAyah, setActiveSurah, setActiveAyah } = useAppStore()

  if (!isOpen) return null

  const maxHistory = Math.max(...history.map(h => h.ayahsRead), 1)
  const xpForNextLevel = level * 1000
  const progressPercent = Math.min((xp / xpForNextLevel) * 100, 100)
  const quranCompletionPercent = Math.min((totalAyahsRead / 6236) * 100, 100).toFixed(2)

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-[var(--panel-bg)] w-full max-w-4xl max-h-[90vh] rounded-[2.5rem] overflow-hidden flex flex-col shadow-2xl border border-[var(--panel-border)]"
        >
          {/* Header */}
          <div className="p-6 md:p-8 flex items-center justify-between border-b border-[var(--panel-border)]">
            <h2 className="text-2xl font-bold flex items-center gap-3">
              <Target className="text-[var(--accent)]" /> Your Journey
            </h2>
            <button onClick={onClose} className="p-2 hover:bg-[var(--highlight-bg)] rounded-full transition-colors">
              <X size={24} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 md:p-8 custom-scrollbar">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {/* Main Progress */}
              <div className="col-span-1 md:col-span-2 glass-panel p-6 rounded-3xl flex flex-col md:flex-row items-center gap-8">
                <div className="relative w-32 h-32 flex-shrink-0">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-[var(--panel-border)]" />
                    <circle cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="8" fill="transparent" 
                            strokeDasharray="364.4" strokeDashoffset={364.4 - (364.4 * progressPercent) / 100} 
                            className="text-[var(--accent)] transition-all duration-1000 ease-out" />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-black">{level}</span>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)]">Level</span>
                  </div>
                </div>
                <div className="flex-1 text-center md:text-left space-y-2">
                  <h3 className="text-xl font-bold">Level {level} Explorer</h3>
                  <p className="text-[var(--text-muted)] text-sm">You need {xpForNextLevel - xp} more XP to reach Level {level + 1}. Every Ayah counts!</p>
                  <div className="mt-4 pt-4 border-t border-[var(--panel-border)] flex items-center justify-around md:justify-start gap-8">
                    <div>
                      <div className="text-sm font-bold">{totalAyahsRead} / 6236</div>
                      <div className="text-[10px] uppercase text-[var(--text-muted)] tracking-wider">Ayahs Read</div>
                    </div>
                    <div>
                      <div className="text-sm font-bold text-[var(--accent)]">{quranCompletionPercent}%</div>
                      <div className="text-[10px] uppercase text-[var(--text-muted)] tracking-wider">Completion</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Streak Card */}
              <div className="glass-panel p-6 rounded-3xl flex flex-col items-center justify-center text-center bg-gradient-to-br from-[var(--highlight-bg)] to-[var(--panel-bg)] relative overflow-hidden group">
                <div className="absolute -inset-4 bg-orange-500/10 blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="w-16 h-16 rounded-2xl bg-orange-500/10 text-orange-500 flex items-center justify-center mb-4 relative z-10">
                  <Flame size={32} />
                </div>
                <div className="text-4xl font-black text-orange-500 mb-1 relative z-10">{streakDays}</div>
                <div className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)] relative z-10">Day Streak</div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Weekly Chart */}
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider mb-4 flex items-center gap-2">
                  <BookOpen size={16} className="text-[var(--accent)]" /> Last 7 Days
                </h3>
                <div className="glass-panel p-6 rounded-3xl h-48 flex items-end justify-between gap-2">
                  {history.length === 0 ? (
                    <div className="w-full text-center text-sm text-[var(--text-muted)] my-auto">Start reading to see your progress!</div>
                  ) : (
                    history.map((day, i) => (
                      <div key={i} className="flex flex-col items-center flex-1 gap-2 group">
                        <div className="w-full bg-[var(--highlight-bg)] rounded-t-lg relative group-hover:bg-[var(--accent)]/20 transition-colors"
                             style={{ height: `${(day.ayahsRead / maxHistory) * 100}%`, minHeight: '4px' }}>
                           <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-[var(--foreground)] text-[var(--background)] text-[10px] font-bold px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                             {day.ayahsRead}
                           </div>
                        </div>
                        <div className="text-[10px] text-[var(--text-muted)] uppercase">{new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Badges */}
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider mb-4 flex items-center gap-2">
                  <Medal size={16} className="text-[var(--accent)]" /> Achievements
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {BADGES.map(badge => {
                    const isUnlocked = badges.includes(badge.id)
                    return (
                      <div key={badge.id} className={`p-4 rounded-2xl border transition-all ${isUnlocked ? `bg-[var(--highlight-bg)] border-[var(--panel-border)]` : 'bg-transparent border-dashed border-[var(--panel-border)] opacity-50 grayscale'}`}>
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${isUnlocked ? badge.bg : 'bg-[var(--panel-border)]'} ${isUnlocked ? badge.color : 'text-[var(--text-muted)]'}`}>
                          <badge.icon size={20} />
                        </div>
                        <div className="font-bold text-sm mb-1">{badge.name}</div>
                        <div className="text-[10px] text-[var(--text-muted)]">{badge.desc}</div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Continue Reading */}
            {activeSurah && (
              <div className="mt-8 pt-8 border-t border-[var(--panel-border)]">
                <button 
                  onClick={onClose}
                  className="w-full p-4 rounded-3xl bg-[var(--highlight-bg)] border border-[var(--panel-border)] hover:border-[var(--accent)] transition-all flex items-center justify-between group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center">
                      <BookOpen size={24} />
                    </div>
                    <div className="text-left">
                      <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1">Continue Reading</div>
                      <div className="font-bold">Surah {activeSurah}{activeAyah ? `, Ayah ${activeAyah}` : ''}</div>
                    </div>
                  </div>
                  <div className="text-[var(--accent)] group-hover:translate-x-1 transition-transform">
                    →
                  </div>
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
