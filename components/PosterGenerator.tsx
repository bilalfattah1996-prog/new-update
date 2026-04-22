'use client'

import React, { useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Download, Share2, Image as ImageIcon, Type, AlignLeft, AlignCenter, AlignRight } from 'lucide-react'
import html2canvas from 'html2canvas'

interface PosterGeneratorProps {
  isOpen: boolean
  onClose: () => void
  ayahText: string
  translationText: string
  reference: string
}

const BACKGROUNDS = [
  { id: 'dark', class: 'bg-gradient-to-br from-gray-900 to-black text-white' },
  { id: 'gold', class: 'bg-gradient-to-br from-amber-900 via-yellow-700 to-amber-900 text-amber-50' },
  { id: 'minimal', class: 'bg-white text-gray-900 border-2 border-gray-100' },
  { id: 'emerald', class: 'bg-gradient-to-br from-emerald-900 to-teal-950 text-emerald-50' }
]

const FONTS = [
  { id: 'amiri', name: 'Elegant', class: 'font-["Amiri"]' },
  { id: 'sans', name: 'Modern', class: 'font-sans' },
  { id: 'serif', name: 'Classic', class: 'font-serif' }
]

export default function PosterGenerator({ isOpen, onClose, ayahText, translationText, reference }: PosterGeneratorProps) {
  const [bgTheme, setBgTheme] = React.useState(BACKGROUNDS[0])
  const [fontStyle, setFontStyle] = React.useState(FONTS[0])
  const [align, setAlign] = React.useState<'left'|'center'|'right'>('center')
  const posterRef = useRef<HTMLDivElement>(null)
  const [isGenerating, setIsGenerating] = React.useState(false)

  const handleDownload = async () => {
    if (!posterRef.current) return
    setIsGenerating(true)
    try {
      const canvas = await html2canvas(posterRef.current, {
        scale: 3, // High quality
        useCORS: true,
        backgroundColor: null
      })
      const url = canvas.toDataURL('image/png')
      const link = document.createElement('a')
      link.download = `Ayah-${reference.replace(/[^a-zA-Z0-9]/g, '-')}.png`
      link.href = url
      link.click()
    } catch (err) {
      console.error('Failed to generate poster', err)
    } finally {
      setIsGenerating(false)
    }
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 bg-black/80 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-[var(--panel-bg)] w-full max-w-5xl rounded-3xl overflow-hidden flex flex-col md:flex-row shadow-2xl border border-[var(--panel-border)]"
        >
          {/* Controls Sidebar */}
          <div className="w-full md:w-80 border-b md:border-b-0 md:border-r border-[var(--panel-border)] p-6 overflow-y-auto max-h-[40vh] md:max-h-[80vh] shrink-0 custom-scrollbar">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-lg font-bold">Poster Studio</h2>
              <button onClick={onClose} className="p-2 hover:bg-[var(--highlight-bg)] rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-8">
              {/* Themes */}
              <div className="space-y-3">
                <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-2">
                  <ImageIcon size={14} /> Background
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {BACKGROUNDS.map(bg => (
                    <button
                      key={bg.id}
                      onClick={() => setBgTheme(bg)}
                      className={`h-12 rounded-xl transition-all border-2 ${bg.class} ${bgTheme.id === bg.id ? 'border-[var(--accent)] scale-[0.98]' : 'border-transparent hover:scale-[1.02]'}`}
                    />
                  ))}
                </div>
              </div>

              {/* Fonts */}
              <div className="space-y-3">
                <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-2">
                  <Type size={14} /> Font Style
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {FONTS.map(f => (
                    <button
                      key={f.id}
                      onClick={() => setFontStyle(f)}
                      className={`py-2 px-1 rounded-xl text-xs transition-all border ${fontStyle.id === f.id ? 'bg-[var(--accent)] text-white border-[var(--accent)]' : 'bg-[var(--highlight-bg)] text-[var(--text-muted)] border-[var(--panel-border)] hover:border-[var(--accent)]'}`}
                    >
                      {f.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Alignment */}
              <div className="space-y-3">
                <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-2">
                  <AlignLeft size={14} /> Alignment
                </label>
                <div className="flex bg-[var(--highlight-bg)] p-1 rounded-xl">
                  {([
                    { id: 'left', icon: AlignLeft },
                    { id: 'center', icon: AlignCenter },
                    { id: 'right', icon: AlignRight }
                  ] as const).map(a => (
                    <button
                      key={a.id}
                      onClick={() => setAlign(a.id)}
                      className={`flex-1 py-2 flex justify-center rounded-lg transition-colors ${align === a.id ? 'bg-[var(--panel-bg)] shadow-sm text-[var(--foreground)]' : 'text-[var(--text-muted)]'}`}
                    >
                      <a.icon size={16} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="mt-8 pt-8 border-t border-[var(--panel-border)] space-y-3">
              <button 
                onClick={handleDownload}
                disabled={isGenerating}
                className="w-full flex items-center justify-center gap-2 py-3 bg-[var(--accent)] text-white rounded-xl font-bold shadow-lg shadow-emerald-500/20 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
              >
                {isGenerating ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Download size={18} />}
                {isGenerating ? 'Generating...' : 'Download HD'}
              </button>
              <button className="w-full flex items-center justify-center gap-2 py-3 bg-[var(--highlight-bg)] rounded-xl font-bold hover:bg-[var(--panel-border)] transition-colors">
                <Share2 size={18} /> Share
              </button>
            </div>
          </div>

          {/* Preview Area */}
          <div className="flex-1 bg-[var(--background)] p-4 md:p-8 flex items-center justify-center relative overflow-hidden min-h-[50vh]">
            <div className="absolute inset-0 pattern-dots text-[var(--text-muted)] opacity-5" />
            
            {/* The Poster Container to Capture */}
            <div 
              ref={posterRef}
              className={`w-[400px] h-[500px] sm:w-[450px] sm:h-[562.5px] p-10 flex flex-col justify-center rounded-2xl shadow-2xl relative overflow-hidden transition-all duration-300 ${bgTheme.class} text-${align}`}
              style={{ transformOrigin: 'center center', transform: 'scale(1)' }}
            >
              {/* Decorative elements */}
              {bgTheme.id === 'gold' && <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')] opacity-10 mix-blend-overlay" />}
              
              <div className={`ar-text text-3xl sm:text-4xl leading-[1.8] mb-8 ${fontStyle.class}`}>
                {ayahText}
              </div>
              <div className={`text-sm sm:text-base opacity-90 leading-relaxed font-light mb-8 ${fontStyle.class === 'font-serif' ? 'font-serif' : 'font-sans'}`}>
                {translationText}
              </div>
              <div className="mt-auto pt-6 border-t border-current/20 opacity-80 text-xs font-bold uppercase tracking-widest flex items-center gap-2 justify-center">
                <span>{reference}</span>
                <span className="w-1 h-1 rounded-full bg-current opacity-50" />
                <span>Noor AI</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
