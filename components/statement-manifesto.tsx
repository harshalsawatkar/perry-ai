'use client'

import { useRef, useState, type ReactNode } from 'react'
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { useLenis } from 'lenis/react'
import { ArrowDown, Play } from 'lucide-react'
import { identity, manifestoStatement } from '@/lib/portfolio-data'

const formats = [
  { id: 'all', label: 'ALL WORK (22)', href: '#home' },
  { id: 'films', label: 'FILMS · 16:9 (10)', href: '#films' },
  { id: 'reels', label: 'REELS · 9:16 (12)', href: '#reels' },
] as const

function ScrollWord({ children, index, count, progress }: { children: ReactNode; index: number; count: number; progress: MotionValue<number> }) {
  const start = (index / count) * 0.82
  const end = Math.min(start + 0.18, 1)
  const opacity = useTransform(progress, [start, end], [0.18, 1])
  return <motion.span className="manifesto-word" style={{ opacity }}>{children}</motion.span>
}

function WireframeMorph({ progress }: { progress: MotionValue<number> }) {
  const aspect = useTransform(progress, [0.12, 0.72], [16 / 9, 9 / 16])
  const radius = useTransform(progress, [0.12, 0.72], [14, 26])
  const cinemaOpacity = useTransform(progress, [0.38, 0.52], [1, 0])
  const feedOpacity = useTransform(progress, [0.38, 0.52], [0, 1])

  return (
    <div className="wireframe" aria-hidden="true">
      <div className="wireframe-stage">
        <motion.div className="wireframe-box" style={{ aspectRatio: aspect, borderRadius: radius }}>
          <span className="wireframe-corner tl" />
          <span className="wireframe-corner tr" />
          <span className="wireframe-corner bl" />
          <span className="wireframe-corner br" />
          <span className="wireframe-tag top">[ FRAME ]</span>
          <span className="wireframe-play"><Play size={14} fill="currentColor" /></span>
          <span className="wireframe-tag bottom">
            <motion.span style={{ opacity: cinemaOpacity }}>1920×1080</motion.span>
            <motion.span style={{ position: 'absolute', inset: 0, opacity: feedOpacity }}>1080×1920</motion.span>
          </span>
        </motion.div>
      </div>
      <div className="wireframe-readout font-mono">
        <span>[ASPECT MODE]</span>
        <span className="wireframe-value">
          <motion.span style={{ opacity: cinemaOpacity }}>16:9 CINEMA</motion.span>
          <motion.span style={{ opacity: feedOpacity }}>9:16 FEED</motion.span>
        </span>
      </div>
    </div>
  )
}

export function StatementManifesto() {
  const ref = useRef<HTMLElement>(null)
  const lenis = useLenis()
  const [activeFormat, setActiveFormat] = useState('all')
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.88', 'end 0.58'] })
  const { scrollYProgress: curtain } = useScroll({ target: ref, offset: ['start end', 'start 0.42'] })
  const scale = useTransform(curtain, [0, 1], [0.95, 1])
  const borderRadius = useTransform(curtain, [0, 1], ['40px', '0px'])
  const words = manifestoStatement.split(' ')

  const jumpToSection = (href: string) => {
    const target = document.querySelector<HTMLElement>(href)
    if (!target) return
    if (lenis) lenis.scrollTo(target, { offset: -24 })
    else target.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <motion.section
      className="statement-manifesto curtain-section"
      ref={ref}
      style={{ scale, borderRadius }}
      data-header-theme="light"
      aria-labelledby="manifesto-heading"
    >
      <div className="mx-auto w-full max-w-[1920px] px-[clamp(1.25rem,4vw,5.5rem)]">
        <div className="manifesto-kicker font-mono">
          <span>[the unfair advantage]</span>
          <span>{identity.name} · {identity.role}</span>
        </div>

        <div className="manifesto-layout">
          <h2 className="manifesto-statement" id="manifesto-heading" aria-label={manifestoStatement}>
            {words.map((word, index) => (
              <ScrollWord key={`${word}-${index}`} index={index} count={words.length} progress={scrollYProgress}>{word}</ScrollWord>
            ))}
          </h2>
          <WireframeMorph progress={scrollYProgress} />
        </div>

        <div className="format-row">
          <span className="format-caption font-mono">[ BROWSE BY FORMAT ]</span>
          <div className="format-segment" role="group" aria-label="Choose a project format">
            {formats.map((format) => (
              <button
                key={format.id}
                type="button"
                className={`format-option${activeFormat === format.id ? ' is-active' : ''}`}
                aria-pressed={activeFormat === format.id}
                onClick={() => {
                  setActiveFormat(format.id)
                  jumpToSection(format.href)
                }}
              >
                {activeFormat === format.id && <motion.span className="format-active-pill" layoutId="format-active-pill" transition={{ type: 'spring', stiffness: 320, damping: 30, mass: 0.85 }} />}
                <span className="format-text">{format.label}</span>
              </button>
            ))}
          </div>
          <ArrowDown className="format-arrow" size={17} aria-hidden="true" />
        </div>
      </div>
    </motion.section>
  )
}
