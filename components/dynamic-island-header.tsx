'use client'

import { useEffect, useState } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { identity, islandReelProject, type PortfolioProject } from '@/lib/portfolio-data'
import { useCursorLabel } from '@/components/spatial-cursor'
import { useStageManager } from '@/components/stage-manager-player'
import { PreviewVideo } from '@/components/preview-video'
import { Magnetic } from '@/components/magnetic'

const spring = { type: 'spring', stiffness: 320, damping: 30, mass: 0.85 } as const
const navigation = [
  { label: 'HOME', href: '#home', id: 'home' },
  { label: 'FILMS', href: '#films', id: 'films' },
  { label: 'REELS', href: '#reels', id: 'reels' },
  { label: 'REVIEWS', href: '#testimonials', id: 'testimonials' },
  { label: 'PROCESS', href: '#process', id: 'process' },
  { label: 'RATES', href: '#rates', id: 'rates' },
  { label: 'CONTACT', href: '#contact', id: 'contact' },
] as const

function NavPill({ label, href, active, onSelect }: { label: string; href: string; active: boolean; onSelect: () => void }) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rotateX = useSpring(useTransform(y, [-24, 24], [4, -4]), spring)
  const rotateY = useSpring(useTransform(x, [-24, 24], [-4, 4]), spring)

  return (
    <Magnetic maxOffset={18} pull={0.28}>
      <motion.a
        href={href}
        className={`nav-pill${active ? ' is-active' : ''}`}
        aria-current={active ? 'page' : undefined}
        onClick={onSelect}
        onPointerMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect()
          x.set(event.clientX - rect.left - rect.width / 2)
          y.set(event.clientY - rect.top - rect.height / 2)
        }}
        onPointerLeave={() => { x.set(0); y.set(0) }}
        whileHover={{ y: -2, scale: 1.025 }}
        whileTap={{ scale: 0.97 }}
        transition={spring}
        style={{ rotateX, rotateY, transformPerspective: 600 }}
      >
        {label}
      </motion.a>
    </Magnetic>
  )
}

function PerryMark() {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rotateX = useSpring(useTransform(y, [-24, 24], [5, -5]), spring)
  const rotateY = useSpring(useTransform(x, [-24, 24], [-5, 5]), spring)

  return (
    <motion.a
      href="#home"
      className="perry-mark"
      aria-label={`${identity.brand} home`}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        x.set(event.clientX - rect.left - rect.width / 2)
        y.set(event.clientY - rect.top - rect.height / 2)
      }}
      onPointerLeave={() => { x.set(0); y.set(0) }}
      style={{ rotateX, rotateY, transformPerspective: 600 }}
    >
      <span className="sliced-mark" aria-hidden="true"><i /><i /><i /><i /><i /><i /></span>
      <span className="perry-wordmark">PERRY<br />AI</span>
    </motion.a>
  )
}

export function DynamicIslandHeader({ projects, reelProject }: { projects: PortfolioProject[]; reelProject?: PortfolioProject }) {
  const [activeSection, setActiveSection] = useState('home')
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const [expanded, setExpanded] = useState(false)
  const { setCursorLabel } = useCursorLabel()
  const { openProject } = useStageManager()
  const islandProject = reelProject ?? projects[0] ?? islandReelProject

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-nav-section]'))
    const themes = Array.from(document.querySelectorAll<HTMLElement>('[data-header-theme]'))
    let frame = 0
    const update = () => {
      frame = 0
      const probe = window.innerHeight * 0.45
      let active = sections[0]
      for (const section of sections) {
        const rect = section.getBoundingClientRect()
        if (rect.top <= probe && rect.bottom > probe) active = section
      }
      if (active?.dataset.navSection) setActiveSection(active.dataset.navSection)
      const themeProbe = Math.max(72, window.innerHeight * 0.075)
      let themeEl = themes[0]
      for (const element of themes) {
        const rect = element.getBoundingClientRect()
        if (rect.top <= themeProbe && rect.bottom > themeProbe) themeEl = element
      }
      const nextTheme = themeEl?.dataset.headerTheme
      if (nextTheme === 'light' || nextTheme === 'dark') setTheme(nextTheme)
    }
    const request = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request, { passive: true })
    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
    }
  }, [])

  return (
    <header className={`dynamic-island-header theme-${theme}`} id="dynamic-island-header">
      <nav className="header-nav" aria-label="Main navigation">
        {navigation.map((item) => (
          <NavPill key={item.id} label={item.label} href={item.href} active={activeSection === item.id} onSelect={() => setActiveSection(item.id)} />
        ))}
      </nav>

      <Magnetic maxOffset={20}>
        <motion.a
          href="#films"
          className={`dynamic-island${expanded ? ' is-expanded' : ''}`}
          aria-label={`Showreel preview, ${islandProject.title}`}
          onClick={(event) => {
            event.preventDefault()
            openProject(islandProject, projects.length ? projects : [islandProject])
          }}
          onMouseEnter={() => { setExpanded(true); setCursorLabel('[ PLAY REEL ]') }}
          onMouseLeave={() => { setExpanded(false); setCursorLabel(null) }}
          onFocus={() => { setExpanded(true); setCursorLabel('[ PLAY REEL ]') }}
          onBlur={() => { setExpanded(false); setCursorLabel(null) }}
        >
          <PreviewVideo project={islandProject} active={expanded} className="island-media" preload={expanded ? 'metadata' : 'none'} />
          <motion.span className="island-compact" animate={{ opacity: expanded ? 0 : 1 }} transition={{ duration: 0.16 }}>REEL</motion.span>
          <motion.span className="island-expanded" animate={{ opacity: expanded ? 1 : 0, x: expanded ? 0 : 8 }} transition={{ duration: 0.18 }}>
            <i /> {islandProject.title} · 16:9
          </motion.span>
        </motion.a>
      </Magnetic>

      <PerryMark />
    </header>
  )
}
