'use client'

import React, { useEffect, useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { AnimatePresence } from 'framer-motion'
import AyahFeed from './AyahFeed'
import ProgressDashboard from './ProgressDashboard'

export default function GlobalModals() {
  const { isFeedOpen, setIsFeedOpen, isProgressOpen, setIsProgressOpen } = useAppStore()
  // Ensure hydration match
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  return (
    <>
      <AnimatePresence>
        {isFeedOpen && <AyahFeed onClose={() => setIsFeedOpen(false)} />}
      </AnimatePresence>
      <ProgressDashboard isOpen={isProgressOpen} onClose={() => setIsProgressOpen(false)} />
    </>
  )
}

