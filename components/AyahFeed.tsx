'use client'

import React, { useEffect, useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bookmark, Share2, Image as ImageIcon, Play, Pause, Heart } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { useProgressStore } from '@/store/useProgressStore'
import PosterGenerator from './PosterGenerator'

interface FeedAyah {
  number: number
  text: string
  translation: string
  surahName: string
  surahEnglishName: string
  audioUrl: string
}

export default function AyahFeed({ onClose }: { onClose: () => void }) {
  const [feed, setFeed] = useState<FeedAyah[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const { bookmarks, toggleBookmark, autoplayOnScroll } = useAppStore()
  const { incrementAyahsRead } = useProgressStore()
  const [isPlaying, setIsPlaying] = useState(autoplayOnScroll)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  
  const [posterData, setPosterData] = useState<{isOpen: boolean, ayah: string, translation: string, ref: string}>({
    isOpen: false, ayah: '', translation: '', ref: ''
  })

  // Fetch 5 random Ayahs for the feed
  const fetchRandomAyahs = async () => {
    setLoading(true)
    try {
      const newFeed: FeedAyah[] = []
      for (let i = 0; i < 5; i++) {
        const randomNum = Math.floor(Math.random() * 6236) + 1
        const res = await fetch(`https://api.alquran.cloud/v1/ayah/${randomNum}/editions/quran-uthmani,en.asad`)
        const data = await res.json()
        if (data.code === 200) {
          newFeed.push({
            number: data.data[0].number,
            text: data.data[0].text,
            translation: data.data[1].text,
            surahName: data.data[0].surah.name,
            surahEnglishName: data.data[0].surah.englishName,
            audioUrl: `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${data.data[0].number}.mp3`
          })
        }
      }
      setFeed(prev => [...prev, ...newFeed])
    } catch (e) {
      console.error('Error fetching feed', e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRandomAyahs()
  }, [])

  useEffect(() => {
    // Play audio when index changes if autoplay is enabled
    if (audioRef.current && feed[currentIndex]) {
      audioRef.current.src = feed[currentIndex].audioUrl
      if (isPlaying) {
        audioRef.current.play().catch(() => setIsPlaying(false))
      }
      incrementAyahsRead(1) // Track progress
    }

    // Fetch more if near end
    if (currentIndex >= feed.length - 2 && !loading) {
      fetchRandomAyahs()
    }
  }, [currentIndex])

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause()
      } else {
        audioRef.current.play()
      }
      setIsPlaying(!isPlaying)
    }
  }

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.target as HTMLDivElement
    const index = Math.round(target.scrollTop / window.innerHeight)
    if (index !== currentIndex && index >= 0 && index < feed.length) {
      setCurrentIndex(index)
    }
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 100 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 100 }}
      className="fixed inset-0 z-[100] bg-black text-white overflow-hidden"
    >
      <button 
        onClick={onClose}
        className="absolute top-6 right-6 z-50 p-3 rounded-full bg-black/40 backdrop-blur-md hover:bg-black/60 transition-colors"
      >
        <span className="text-sm font-bold tracking-wider uppercase">Close Feed</span>
      </button>

      {feed.length === 0 && loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black">
          <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      <div 
        className="h-screen w-full overflow-y-auto snap-y snap-mandatory hide-scrollbar"
        onScroll={handleScroll}
      >
        {feed.map((ayah, i) => (
          <div key={`${ayah.number}-${i}`} className="h-screen w-full snap-start relative flex items-center justify-center p-6 md:p-12 lg:p-24">
            
            {/* Dynamic Background */}
            <div className="absolute inset-0 z-0 bg-gradient-to-br from-emerald-950 via-gray-900 to-black opacity-80" />
            <div className="absolute inset-0 z-0 opacity-20 mix-blend-overlay bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')]" />

            {/* Content Area */}
            <div className="relative z-10 w-full max-w-3xl pr-16 md:pr-24">
              <div className="ar-text text-4xl md:text-5xl lg:text-6xl leading-[1.8] md:leading-[2] text-center md:text-right drop-shadow-2xl mb-8 font-['Amiri'] text-emerald-50">
                {ayah.text}
              </div>
              <div className="text-base md:text-lg lg:text-xl font-light leading-relaxed text-gray-300 drop-shadow-md text-center md:text-left mb-6">
                {ayah.translation}
              </div>
              <div className="inline-block px-4 py-2 rounded-full bg-black/40 backdrop-blur-md border border-white/10 text-xs md:text-sm font-bold uppercase tracking-widest text-emerald-400">
                {ayah.surahEnglishName} • {ayah.surahName} • Ayah {ayah.number}
              </div>
            </div>

            {/* Action Bar (Right side) */}
            <div className="absolute right-4 md:right-8 bottom-24 md:bottom-1/2 md:translate-y-1/2 flex flex-col gap-6 z-20">
              <button 
                onClick={togglePlay}
                className="w-12 h-12 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.3)] hover:scale-110 active:scale-95 transition-all"
              >
                {isPlaying && i === currentIndex ? <Pause size={20} fill="white" /> : <Play size={20} fill="white" className="ml-1" />}
              </button>

              <button 
                onClick={() => toggleBookmark(ayah.number)}
                className="w-12 h-12 rounded-full bg-black/40 backdrop-blur-md border border-white/10 text-white flex flex-col items-center justify-center gap-1 hover:bg-black/60 transition-all group"
              >
                <Heart size={20} className={bookmarks.includes(ayah.number) ? "fill-red-500 text-red-500" : "group-hover:text-red-400"} />
              </button>

              <button 
                onClick={() => setPosterData({
                  isOpen: true,
                  ayah: ayah.text,
                  translation: ayah.translation,
                  ref: `${ayah.surahEnglishName} • ${ayah.number}`
                })}
                className="w-12 h-12 rounded-full bg-black/40 backdrop-blur-md border border-white/10 text-white flex flex-col items-center justify-center gap-1 hover:bg-black/60 transition-all hover:text-emerald-400"
              >
                <ImageIcon size={20} />
              </button>

              <button className="w-12 h-12 rounded-full bg-black/40 backdrop-blur-md border border-white/10 text-white flex flex-col items-center justify-center gap-1 hover:bg-black/60 transition-all hover:text-blue-400">
                <Share2 size={20} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <audio 
        ref={audioRef}
        onEnded={() => setIsPlaying(false)} 
        id="feed-audio" 
      />

      <PosterGenerator 
        isOpen={posterData.isOpen}
        onClose={() => setPosterData(prev => ({ ...prev, isOpen: false }))}
        ayahText={posterData.ayah}
        translationText={posterData.translation}
        reference={posterData.ref}
      />
    </motion.div>
  )
}
