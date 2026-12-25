'use client'

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react'
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
  type PanInfo,
} from 'framer-motion'
import { ArrowLeft, ArrowRight, Pause, Play, Quote } from 'lucide-react'
import { Magnetic } from '@/components/magnetic'
import { trackSheen } from '@/components/glass-sheen'

export type TestimonialLogoColorMode = 'mono' | 'color' | 'light-only' | 'dark-only'

export type TestimonialItem = {
  id: string
  brand: string
  brandDisplay?: string
  logoSrc?: string
  logoColorMode?: TestimonialLogoColorMode
  isSpec?: boolean
  projectTitle: string
  format: string
  quote: string
  role: string
  companyContext: string
  metricLabel?: string
  /** Marks editable draft copy until replaced with an approved client quote. */
  isSample?: boolean
}

// Human-written campaign stories referencing real portfolio deliverables.
export const defaultTestimonials: TestimonialItem[] = [
  {
    id: 'piaggio-electrik-fx',
    brand: 'Piaggio',
    brandDisplay: 'Piaggio',
    projectTitle: 'PIAGGIO 2026 Electrik FX Range',
    format: '16:9 FILM',
    quote:
      'EV launches live or die on feeling modern without feeling cold. We shaped every cut around silence, torque, and light — turning technical specs into a four-minute film people actually want to sit through.',
    role: 'EV Launch Film',
    companyContext: '16:9 Commercial · Flagship 4-min Cut',
    metricLabel: 'Hero Flagship Film',
  },
  {
    id: 'hyundai-filmfare',
    brand: 'Hyundai × Filmfare',
    brandDisplay: 'Hyundai',
    projectTitle: 'Hyundai × Filmfare Branded Series',
    format: 'SERIES',
    quote:
      "When you're editing talent as expressive as Huma and Vedang, the smartest move is knowing when to get out of the way. We chased honest pauses and natural rhythm so every episode felt like a conversation, not a commercial.",
    role: 'Branded Series',
    companyContext: '16:9 Series · 2 Celebrity Episodes',
    metricLabel: '2 Celebrity Episodes',
  },
  {
    id: 'mahindra-xuv7xo',
    brand: 'Mahindra',
    brandDisplay: 'Mahindra',
    projectTitle: 'Mahindra Thar & XUV7XO Campaigns',
    format: '9:16 + 16:9',
    quote:
      'Some briefs give you weeks; campaign days give you hours. Keeping a calm timeline while moving between widescreen cinema and thumb-stopping 9:16 hooks meant every frame still landed with punch when the deadline hit.',
    role: 'Celebrity & Automotive',
    companyContext: '16:9 + 9:16 · Launch & Social Suite',
    metricLabel: '4+ Campaign Films',
  },
  {
    id: 'royal-enfield',
    brand: 'Royal Enfield',
    brandDisplay: 'Royal Enfield',
    projectTitle: 'Guerrilla 450 AL & Reel GT v3',
    format: '9:16 REEL',
    quote:
      "Motorcycle films aren't watched with just your eyes — you feel them in your chest. We cut every reel off the exhaust note and the breath before the throttle, so a stranger scrolling at midnight stops and feels the road.",
    role: 'Motorsport Reels',
    companyContext: '9:16 Vertical · 6 Vertical Reels',
    metricLabel: '6 Vertical Reels',
  },
  {
    id: 'castrol-moto-ai',
    brand: 'Castrol',
    brandDisplay: 'Castrol',
    projectTitle: 'Castrol Moto AI 2',
    format: '9:16 REEL',
    quote:
      'Good AI filmmaking should never make a viewer think about the tool. We spent the extra hours on motion weight, lighting continuity, and sound design until the only thing left on screen was pure speed and adrenaline.',
    role: 'AI Commercial',
    companyContext: '9:16 Vertical · Motorsport AI Ad',
    metricLabel: 'AI-Native Production',
  },
  {
    id: 'vips-finstock-wallet',
    brand: 'VIPS',
    brandDisplay: 'VIPS',
    projectTitle: 'VIPS Wallet & Finstock Ad Suite',
    format: '4K 16:9',
    quote:
      'Fintech ads usually feel like spreadsheets. Across seven 4K spots — Diwali warmth, late-night laughs, tea-stall banter — we treated every second like a mini short film so the brand felt like a friend, not an app.',
    role: 'Fintech Brand Slate',
    companyContext: '4K 16:9 · 7-Spot Commercial Suite',
    metricLabel: '7 × 4K Master Spots',
  },
]

const SPRING_SNAPPY = { type: 'spring' as const, stiffness: 320, damping: 30, mass: 0.85 }
const TILT_SPRING = { stiffness: 320, damping: 30, mass: 0.85 }
const AUTOPLAY_MS = 6500
const SWIPE_THRESHOLD = 52

function wrapIndex(index: number, length: number): number {
  if (length <= 0) return 0
  return ((index % length) + length) % length
}

function getLogoToneClasses(tone: 'on-dark' | 'on-light', colorMode: TestimonialLogoColorMode): string {
  if (colorMode === 'color') {
    return tone === 'on-dark'
      ? 'opacity-95 hover:opacity-100'
      : 'opacity-90 hover:opacity-100'
  }
  if (colorMode === 'light-only') {
    return tone === 'on-dark'
      ? 'opacity-90 hover:opacity-100'
      : 'brightness-0 opacity-85 hover:opacity-100'
  }
  if (colorMode === 'dark-only') {
    return tone === 'on-dark'
      ? 'brightness-0 invert opacity-90 hover:opacity-100'
      : 'opacity-85 hover:opacity-100'
  }
  // mono (default)
  return tone === 'on-dark'
    ? 'brightness-0 invert opacity-88 hover:opacity-100'
    : 'grayscale opacity-72 hover:grayscale-0 hover:opacity-100'
}

type LogoMarkProps = {
  brand: string
  displayName?: string
  src?: string
  colorMode?: TestimonialLogoColorMode
  tone: 'on-dark' | 'on-light'
  isSpec?: boolean
  size?: 'sm' | 'md'
}

function TestimonialLogoMark({
  brand,
  displayName,
  src,
  colorMode = 'mono',
  tone,
  isSpec = false,
  size = 'md',
}: LogoMarkProps) {
  const [failed, setFailed] = useState(!src)
  const imgRef = useRef<HTMLImageElement>(null)
  const label = `${(displayName ?? brand).toUpperCase()}${isSpec ? '*' : ''}`

  useEffect(() => {
    setFailed(!src)
  }, [src])

  // Catch missing /logos/* images that may fail before hydration attaches onError.
  useEffect(() => {
    if (!src) return
    const image = imgRef.current
    if (image && image.complete && image.naturalWidth === 0) {
      setFailed(true)
    }
  }, [src])

  const heightClass = size === 'sm' ? 'h-5 max-w-[96px]' : 'h-7 sm:h-8 max-w-[144px]'
  const textClass =
    size === 'sm'
      ? 'text-[0.72rem] tracking-[-0.025em]'
      : 'text-[0.95rem] sm:text-[1.125rem] tracking-[-0.03em]'
  const fallbackColor =
    tone === 'on-dark'
      ? 'text-[var(--gold)]'
      : 'text-[var(--ink)]'

  if (failed || !src) {
    return (
      <span
        className={`inline-flex items-center whitespace-nowrap font-bold uppercase leading-none ${textClass} ${fallbackColor}`}
        title={isSpec ? `${brand} — spec study` : brand}
      >
        {label}
      </span>
    )
  }

  return (
    <img
      ref={imgRef}
      src={src}
      alt={isSpec ? `${brand} — spec study` : brand}
      width={size === 'sm' ? 96 : 144}
      height={size === 'sm' ? 20 : 32}
      loading="lazy"
      decoding="async"
      draggable={false}
      onError={() => setFailed(true)}
      className={`block w-auto object-contain transition-all duration-300 ${heightClass} ${getLogoToneClasses(tone, colorMode)}`}
    />
  )
}

const slideVariants = {
  enter: ({ direction, reduced }: { direction: number; reduced: boolean }) => ({
    opacity: 0,
    x: reduced ? 0 : direction >= 0 ? 44 : -44,
    filter: reduced ? 'blur(0px)' : 'blur(6px)',
  }),
  center: {
    opacity: 1,
    x: 0,
    filter: 'blur(0px)',
  },
  exit: ({ direction, reduced }: { direction: number; reduced: boolean }) => ({
    opacity: 0,
    x: reduced ? 0 : direction >= 0 ? -44 : 44,
    filter: reduced ? 'blur(0px)' : 'blur(6px)',
  }),
}

const HEADLINE_LINE_1 = ['Built', 'for', 'speed.']
const HEADLINE_LINE_2 = ['Cut', 'for', 'retention.']

function ScrollRevealWord({
  word,
  index,
  total,
  progress,
  reduced,
  className = '',
}: {
  word: string
  index: number
  total: number
  progress: MotionValue<number>
  reduced: boolean
  className?: string
}) {
  const start = (index / Math.max(total, 1)) * 0.55
  const end = Math.min(start + 0.34, 1)
  const opacity = useTransform(progress, [start, end], [reduced ? 1 : 0.2, 1])
  const y = useTransform(progress, [start, end], [reduced ? 0 : 18, 0])
  return (
    <motion.span
      style={{ opacity, y }}
      className={`mr-[0.18em] inline-block last:mr-0 ${className}`}
    >
      {word}
    </motion.span>
  )
}

export function TestimonialsSection({ items = defaultTestimonials }: { items?: TestimonialItem[] }) {
  const list = items.length > 0 ? items : defaultTestimonials
  const count = list.length
  const reduceMotion = useReducedMotion() ?? false

  const [activeIndex, setActiveIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const [isHovered, setIsHovered] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const [userPaused, setUserPaused] = useState(false)
  const [isTabVisible, setIsTabVisible] = useState(true)
  const [announceMode, setAnnounceMode] = useState<'off' | 'polite'>('off')

  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const elapsedRef = useRef(0)
  const progress = useMotionValue(0)

  const safeIndex = wrapIndex(activeIndex, count)
  const current = list[safeIndex]
  const isPaused = reduceMotion || userPaused || isHovered || isFocused || !isTabVisible || count <= 1

  // Scroll-linked curtain entry, kinetic word-scrubbed headline, portal stage entrance,
  // ghost watermark parallax & opposing brand-ribbon drift (GPU transform/opacity only).
  const { scrollY, scrollYProgress: curtainProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'start 0.34'],
  })
  const { scrollYProgress: sectionProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })
  const { scrollYProgress: headlineProgress } = useScroll({
    target: sectionRef,
    offset: ['start 0.92', 'start 0.32'],
  })
  const smoothSectionProgress = useSpring(sectionProgress, {
    stiffness: 170,
    damping: 30,
    mass: 0.55,
  })

  const curtainScale = useTransform(curtainProgress, [0, 1], [reduceMotion ? 1 : 0.96, 1])
  const curtainRadius = useTransform(curtainProgress, [0, 1], [reduceMotion ? '0px' : '44px', '0px'])
  const ruleScaleX = useTransform(headlineProgress, [0, 0.75], [reduceMotion ? 1 : 0, 1])

  const scrollVelocity = useVelocity(scrollY)
  const smoothVelocity = useSpring(scrollVelocity, { stiffness: 180, damping: 32, mass: 0.7 })

  // Counter-drifting kinetic headline lines + velocity micro-shift
  const headlineLine1X = useTransform(
    smoothSectionProgress,
    [0, 0.45, 1],
    reduceMotion ? [0, 0, 0] : [-24, 0, 16],
  )
  const headlineLine2X = useTransform(
    smoothSectionProgress,
    [0, 0.45, 1],
    reduceMotion ? [0, 0, 0] : [26, 0, -18],
  )

  // Portal/depth entrance on the outer wrapper of the featured quote stage
  const stageScrollY = useTransform(
    smoothSectionProgress,
    [0.05, 0.42, 0.92],
    reduceMotion ? [0, 0, 0] : [58, 0, -30],
  )
  const stageScrollScale = useTransform(
    smoothSectionProgress,
    [0.05, 0.42, 0.95],
    reduceMotion ? [1, 1, 1] : [0.925, 1, 0.975],
  )
  const stageScrollRotateX = useTransform(
    smoothSectionProgress,
    [0.04, 0.42, 0.92],
    reduceMotion ? [0, 0, 0] : [9, 0, -3.5],
  )
  const stageScrollOpacity = useTransform(
    smoothSectionProgress,
    [0.02, 0.28],
    reduceMotion ? [1, 1] : [0.68, 1],
  )

  // Giant ghost architectural watermark ("VOICES") parallax + scroll-velocity skew
  const watermarkX = useTransform(
    smoothSectionProgress,
    [0, 1],
    reduceMotion ? ['0%', '0%'] : ['-9%', '9%'],
  )
  const watermarkY = useTransform(
    smoothSectionProgress,
    [0, 1],
    reduceMotion ? [0, 0] : [64, -72],
  )
  const watermarkSkewX = useTransform(
    smoothVelocity,
    [-2600, 0, 2600],
    reduceMotion ? [0, 0, 0] : [-7, 0, 7],
  )

  // Opposing dual-track scroll-driven brand ribbon drift
  const ribbonLeftX = useTransform(
    smoothSectionProgress,
    [0, 1],
    reduceMotion ? ['0%', '0%'] : ['0%', '-25%'],
  )
  const ribbonRightX = useTransform(
    smoothSectionProgress,
    [0, 1],
    reduceMotion ? ['0%', '0%'] : ['-25%', '0%'],
  )
  const ribbonVelocityOffset = useTransform(
    smoothVelocity,
    [-2400, 0, 2400],
    reduceMotion ? [0, 0, 0] : [-24, 0, 24],
  )

  // Parallax lift on bottom brand selector strip
  const tabsParallaxY = useTransform(
    smoothSectionProgress,
    [0.18, 0.55],
    reduceMotion ? [0, 0] : [26, 0],
  )
  const glowOrbY = useTransform(
    smoothSectionProgress,
    [0, 1],
    reduceMotion ? [0, 0] : [-36, 48],
  )

  // Repeat brand tokens 4x so -25% drift shifts exactly one full loop with zero edge gap.
  const ribbonTokens = Array.from({ length: 4 }, () => list).flat()

  // 3D pointer-tilt stage
  const rawTiltX = useMotionValue(0)
  const rawTiltY = useMotionValue(0)
  const smoothTiltX = useSpring(rawTiltX, TILT_SPRING)
  const smoothTiltY = useSpring(rawTiltY, TILT_SPRING)
  const rotateX = useTransform(smoothTiltY, [-0.5, 0.5], [reduceMotion ? 0 : 4.5, reduceMotion ? 0 : -4.5])
  const rotateY = useTransform(smoothTiltX, [-0.5, 0.5], [reduceMotion ? 0 : -5.5, reduceMotion ? 0 : 5.5])
  const quoteMarkX = useTransform(smoothTiltX, [-0.5, 0.5], [reduceMotion ? 0 : -12, reduceMotion ? 0 : 12])
  const quoteMarkY = useTransform(smoothTiltY, [-0.5, 0.5], [reduceMotion ? 0 : -8, reduceMotion ? 0 : 8])

  const goTo = useCallback(
    (nextRaw: number, explicitDirection?: number, manual = true) => {
      if (count <= 0) return
      const next = wrapIndex(nextRaw, count)
      const dir = explicitDirection ?? (next >= safeIndex ? 1 : -1)
      elapsedRef.current = 0
      progress.set(0)
      setDirection(dir)
      setActiveIndex(next)
      if (manual) setAnnounceMode('polite')
    },
    [count, progress, safeIndex],
  )

  const goNext = useCallback(
    (manual = true) => goTo(safeIndex + 1, 1, manual),
    [goTo, safeIndex],
  )

  const goPrev = useCallback(
    (manual = true) => goTo(safeIndex - 1, -1, manual),
    [goTo, safeIndex],
  )

  // Pause auto-rotation when browser tab is hidden.
  useEffect(() => {
    const handleVisibility = () => {
      setIsTabVisible(document.visibilityState !== 'hidden')
    }
    handleVisibility()
    document.addEventListener('visibilitychange', handleVisibility)
    return () => document.removeEventListener('visibilitychange', handleVisibility)
  }, [])

  // Pause-and-resume progress animation driving auto-rotation.
  useEffect(() => {
    if (isPaused) return
    let rafId = 0
    let lastTime = performance.now()

    const tick = (now: number) => {
      const dt = Math.min(now - lastTime, 120)
      lastTime = now
      elapsedRef.current += dt
      const ratio = Math.min(elapsedRef.current / AUTOPLAY_MS, 1)
      progress.set(ratio)
      if (ratio >= 1) {
        elapsedRef.current = 0
        progress.set(0)
        setAnnounceMode('off')
        setDirection(1)
        setActiveIndex((prev) => wrapIndex(prev + 1, count))
      } else {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [activeIndex, count, isPaused, progress])

  // Reset elapsed progress when items length shrinks below current index.
  useEffect(() => {
    if (activeIndex >= count) {
      setActiveIndex(0)
      elapsedRef.current = 0
      progress.set(0)
    }
  }, [activeIndex, count, progress])

  const handleStagePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    trackSheen(event)
    if (reduceMotion || event.pointerType === 'touch') return
    const rect = stageRef.current?.getBoundingClientRect()
    if (!rect || rect.width === 0 || rect.height === 0) return
    const nx = (event.clientX - rect.left) / rect.width - 0.5
    const ny = (event.clientY - rect.top) / rect.height - 0.5
    rawTiltX.set(Math.max(-0.5, Math.min(0.5, nx)))
    rawTiltY.set(Math.max(-0.5, Math.min(0.5, ny)))
  }

  const resetTilt = () => {
    rawTiltX.set(0)
    rawTiltY.set(0)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      goNext(true)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      goPrev(true)
    } else if (event.key === 'Home') {
      event.preventDefault()
      goTo(0, -1, true)
      tabRefs.current[0]?.focus()
    } else if (event.key === 'End') {
      event.preventDefault()
      const last = count - 1
      goTo(last, 1, true)
      tabRefs.current[last]?.focus()
    }
  }

  const handlePanEnd = (_event: globalThis.PointerEvent | MouseEvent | TouchEvent, info: PanInfo) => {
    if (count <= 1) return
    if (info.offset.x <= -SWIPE_THRESHOLD || info.velocity.x < -380) {
      goNext(true)
    } else if (info.offset.x >= SWIPE_THRESHOLD || info.velocity.x > 380) {
      goPrev(true)
    }
  }

  const hasSampleItems = list.some((item) => item.isSample)
  const formatCounter = (n: number) => String(n + 1).padStart(2, '0')

  return (
    <motion.section
      ref={sectionRef}
      id="testimonials"
      data-nav-section="testimonials"
      data-header-theme="light"
      aria-labelledby="testimonials-heading"
      style={{ scale: curtainScale, borderRadius: curtainRadius }}
      className="curtain-section relative z-10 overflow-x-clip bg-[var(--paper)] pt-[clamp(4.75rem,9vw,8.25rem)] pb-[clamp(3.25rem,6vw,5.5rem)] text-[var(--ink)]"
      onKeyDown={handleKeyDown}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setIsFocused(false)
        }
      }}
    >
      {/* Giant ghost architectural watermark with scroll parallax + velocity skew */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[14%] z-0 flex justify-center overflow-hidden select-none"
      >
        <motion.span
          style={{ x: watermarkX, y: watermarkY, skewX: watermarkSkewX }}
          className="block whitespace-nowrap text-[clamp(7rem,23vw,22rem)] font-bold uppercase leading-[0.82] tracking-[-0.09em] text-[rgb(var(--ink-rgb)/4.5%)]"
        >
          VOICES
        </motion.span>
      </div>

      {/* Subtle architectural grid texture echoing the manifesto wireframe stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-60"
        style={{
          backgroundImage:
            'linear-gradient(rgb(var(--ink-rgb) / 5%) 1px, transparent 1px), linear-gradient(90deg, rgb(var(--ink-rgb) / 5%) 1px, transparent 1px)',
          backgroundSize: '2.25rem 2.25rem',
          WebkitMaskImage:
            'radial-gradient(ellipse 78% 62% at 50% 48%, #000 18%, transparent 100%)',
          maskImage:
            'radial-gradient(ellipse 78% 62% at 50% 48%, #000 18%, transparent 100%)',
        }}
      />

      {/* Ambient floating parallax light bloom behind the stage */}
      <motion.div
        aria-hidden="true"
        style={{ y: glowOrbY }}
        className="pointer-events-none absolute top-[28%] left-1/2 z-0 h-[min(36rem,70vw)] w-[min(64rem,92vw)] -translate-x-1/2 rounded-full opacity-55"
      >
        <div
          className="h-full w-full rounded-full"
          style={{
            background:
              'radial-gradient(ellipse at center, rgb(var(--lavender-rgb) / 22%) 0%, rgb(var(--gold-rgb) / 14%) 42%, transparent 72%)',
          }}
        />
      </motion.div>

      <div className="relative z-10 mx-auto w-full max-w-[1920px] px-[clamp(1.25rem,4vw,5.5rem)]">
        {/* Eyebrow row with scroll-drawn hairline rule */}
        <div className="relative pb-4 font-mono">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <span className="text-[0.625rem] tracking-[0.12em] text-[var(--lavender)]">
              [ BEHIND THE WORK ]
            </span>
            <span className="text-right text-[0.5625rem] leading-[1.6] tracking-[0.08em] text-[rgb(var(--ink-rgb)/60%)]">
              {hasSampleItems ? 'EDITABLE DRAFT SLOTS' : 'STORIES FROM THE EDIT SUITE · CRAFT & COLLABORATION'}
            </span>
          </div>
          <motion.span
            aria-hidden="true"
            style={{ scaleX: ruleScaleX }}
            className="absolute right-0 bottom-0 left-0 h-px origin-left bg-[rgb(var(--ink-rgb)/22%)]"
          />
        </div>

        {/* Kinetic word-scrubbed & counter-drifting headline + controls row */}
        <div className="mt-[clamp(1.75rem,3.6vw,3rem)] flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="min-w-0 overflow-hidden">
            <h2
              id="testimonials-heading"
              aria-label="Built for speed. Cut for retention."
              className="m-0 text-[clamp(2.2rem,5.4vw,4.9rem)] font-bold uppercase leading-[0.9] tracking-[-0.07em] text-[var(--ink)]"
            >
              <motion.span style={{ x: headlineLine1X }} className="block">
                {HEADLINE_LINE_1.map((word, index) => (
                  <ScrollRevealWord
                    key={`l1-${word}`}
                    word={word}
                    index={index}
                    total={HEADLINE_LINE_1.length + HEADLINE_LINE_2.length}
                    progress={headlineProgress}
                    reduced={reduceMotion}
                  />
                ))}
              </motion.span>
              <motion.span style={{ x: headlineLine2X }} className="block text-[var(--lavender)]">
                {HEADLINE_LINE_2.map((word, index) => (
                  <ScrollRevealWord
                    key={`l2-${word}`}
                    word={word}
                    index={index + HEADLINE_LINE_1.length}
                    total={HEADLINE_LINE_1.length + HEADLINE_LINE_2.length}
                    progress={headlineProgress}
                    reduced={reduceMotion}
                  />
                ))}
              </motion.span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <span className="font-mono text-[0.6875rem] tracking-[0.08em] text-[rgb(var(--ink-rgb)/70%)] tabular-nums">
              {formatCounter(safeIndex)} / {formatCounter(count - 1)}
            </span>

            {count > 1 && !reduceMotion && (
              <button
                type="button"
                onClick={() => setUserPaused((prev) => !prev)}
                aria-pressed={userPaused}
                aria-label={userPaused ? 'Resume quote rotation' : 'Pause quote rotation'}
                className="inline-flex h-11 items-center gap-2 rounded-full border border-[rgb(var(--ink-rgb)/18%)] bg-[var(--paper-raised)] px-3.5 font-mono text-[0.5625rem] tracking-[0.08em] text-[var(--ink)] transition-colors hover:border-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--paper)]"
              >
                {userPaused ? <Play size={12} fill="currentColor" /> : <Pause size={12} />}
                <span>{userPaused ? 'PLAY' : 'AUTO'}</span>
              </button>
            )}

            <div className="flex items-center gap-2">
              <Magnetic maxOffset={12} pull={0.28}>
                <button
                  type="button"
                  onClick={() => goPrev(true)}
                  aria-label="Previous testimonial"
                  disabled={count <= 1}
                  className="grid h-11 w-11 place-items-center rounded-full border border-[rgb(var(--ink-rgb)/20%)] bg-[var(--paper)] text-[var(--ink)] transition-all hover:border-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--gold)] disabled:opacity-40"
                >
                  <ArrowLeft size={16} />
                </button>
              </Magnetic>
              <Magnetic maxOffset={12} pull={0.28}>
                <button
                  type="button"
                  onClick={() => goNext(true)}
                  aria-label="Next testimonial"
                  disabled={count <= 1}
                  className="grid h-11 w-11 place-items-center rounded-full border border-[var(--ink-rgb)/20%)] bg-[var(--ink)] text-[var(--gold)] transition-all hover:border-[var(--deep)] hover:bg-[var(--deep)] disabled:opacity-40"
                >
                  <ArrowRight size={16} />
                </button>
              </Magnetic>
            </div>
          </div>
        </div>

        {/* 3D Pointer-tilt featured quote stage inside scroll-linked portal entrance */}
        <div
          className="mt-[clamp(1.75rem,3.5vw,2.75rem)]"
          style={{ perspective: '1200px' }}
          onPointerEnter={() => setIsHovered(true)}
          onPointerLeave={() => {
            setIsHovered(false)
            resetTilt()
          }}
        >
          <motion.div
            style={{
              y: stageScrollY,
              scale: stageScrollScale,
              rotateX: stageScrollRotateX,
              opacity: stageScrollOpacity,
              transformStyle: 'preserve-3d',
            }}
          >
          <motion.div
            ref={stageRef}
            id="testimonial-panel"
            role="tabpanel"
            aria-labelledby={`testimonial-tab-${current.id}`}
            aria-live={announceMode}
            aria-atomic="true"
            onPointerMove={handleStagePointerMove}
            onPointerUp={resetTilt}
            onPanEnd={handlePanEnd}
            style={{
              rotateX,
              rotateY,
              transformStyle: 'preserve-3d',
            }}
            className="sheen relative overflow-hidden rounded-[1.75rem] border border-[rgb(var(--gold-rgb)/22%)] bg-[linear-gradient(145deg,var(--deep)_0%,var(--ink)_100%)] p-6 text-[var(--paper)] shadow-[0_2.5rem_5.5rem_-2rem_rgb(var(--deep-rgb)/55%)] touch-pan-y select-none sm:rounded-[2.25rem] sm:p-9 lg:p-12 xl:p-14"
          >
            {/* Subtle ambient corner glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full opacity-55"
              style={{
                background:
                  'radial-gradient(closest-side, rgb(var(--lavender-rgb) / 28%) 0%, transparent 72%)',
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full opacity-40"
              style={{
                background:
                  'radial-gradient(closest-side, rgb(var(--gold-rgb) / 22%) 0%, transparent 72%)',
              }}
            />

            {/* Viewfinder crop marks echoing WireframeMorph */}
            <span aria-hidden="true" className="pointer-events-none absolute top-4 left-4 h-3 w-3 border-t-2 border-l-2 border-[rgb(var(--gold-rgb)/55%)] sm:top-5 sm:left-5" />
            <span aria-hidden="true" className="pointer-events-none absolute top-4 right-4 h-3 w-3 border-t-2 border-r-2 border-[rgb(var(--gold-rgb)/55%)] sm:top-5 sm:right-5" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-4 left-4 h-3 w-3 border-b-2 border-l-2 border-[rgb(var(--gold-rgb)/55%)] sm:bottom-5 sm:left-5" />
            <span aria-hidden="true" className="pointer-events-none absolute right-4 bottom-4 h-3 w-3 border-r-2 border-b-2 border-[rgb(var(--gold-rgb)/55%)] sm:right-5 sm:bottom-5" />

            {/* Parallax oversized quote glyph */}
            <motion.div
              aria-hidden="true"
              style={{ x: quoteMarkX, y: quoteMarkY }}
              className="pointer-events-none absolute top-8 right-7 text-[rgb(var(--gold-rgb)/10%)] sm:top-10 sm:right-12"
            >
              <Quote size={120} strokeWidth={1.2} />
            </motion.div>

            {/* Stage top bar: logo + metadata pills */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-b border-[rgb(var(--paper-rgb)/14%)] pb-5 sm:pb-6">
              <div className="flex flex-wrap items-center gap-3.5">
                <TestimonialLogoMark
                  brand={current.brand}
                  displayName={current.brandDisplay}
                  src={current.logoSrc}
                  colorMode={current.logoColorMode}
                  tone="on-dark"
                  isSpec={current.isSpec}
                  size="md"
                />
                {current.isSpec && (
                  <span className="rounded-full border border-[rgb(var(--paper-rgb)/20%)] px-2.5 py-1 font-mono text-[0.5rem] tracking-[0.09em] text-[rgb(var(--paper-rgb)/72%)]">
                    SPEC STUDY
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 font-mono">
                <span className="rounded-full border border-[rgb(var(--gold-rgb)/38%)] bg-[rgb(var(--deep-rgb)/55%)] px-3 py-1 text-[0.5rem] tracking-[0.09em] text-[var(--gold)]">
                  {current.format}
                </span>
                {current.isSample && (
                  <span className="rounded-full border border-[rgb(var(--paper-rgb)/22%)] bg-[rgb(var(--elevated-rgb)/38%)] px-3 py-1 text-[0.5rem] tracking-[0.09em] text-[rgb(var(--paper-rgb)/82%)]">
                    [SAMPLE COPY]
                  </span>
                )}
              </div>
            </div>

            {/* Animated quote body */}
            <div className="relative z-10 flex min-h-[12.5rem] flex-col justify-center py-8 sm:min-h-[13.5rem] sm:py-10 lg:min-h-[15rem] lg:py-12">
              <AnimatePresence mode="wait" initial={false} custom={{ direction, reduced: reduceMotion }}>
                <motion.div
                  key={current.id}
                  custom={{ direction, reduced: reduceMotion }}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={
                    reduceMotion
                      ? { duration: 0.16 }
                      : { duration: 0.42, ease: [0.22, 1, 0.36, 1] }
                  }
                >
                  <p className="m-0 max-w-[34ch] text-[clamp(1.25rem,2.6vw,2.35rem)] font-medium leading-[1.22] tracking-[-0.032em] text-[var(--paper)] sm:max-w-[38ch]">
                    {current.quote}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Stage footer: role descriptor + project ref + deliverable tag */}
            <div className="relative z-10 flex flex-col justify-between gap-4 border-t border-[rgb(var(--paper-rgb)/14%)] pt-5 sm:flex-row sm:items-end sm:pt-6">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`meta-${current.id}`}
                  initial={{ opacity: 0, y: reduceMotion ? 0 : 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: reduceMotion ? 0 : -8 }}
                  transition={{ duration: reduceMotion ? 0.12 : 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-col gap-1"
                >
                  <span className="text-[0.9375rem] font-semibold tracking-[-0.02em] text-[var(--gold)]">
                    {current.role}
                  </span>
                  <span className="font-mono text-[0.5625rem] tracking-[0.06em] text-[rgb(var(--paper-rgb)/70%)]">
                    {current.companyContext} · {current.projectTitle}
                  </span>
                </motion.div>
              </AnimatePresence>

              <div className="flex flex-wrap items-center gap-3">
                {current.metricLabel && (
                  <span className="inline-flex items-center rounded-full border border-[rgb(var(--paper-rgb)/18%)] bg-[rgb(var(--paper-rgb)/6%)] px-3.5 py-1.5 font-mono text-[0.5625rem] tracking-[0.07em] text-[rgb(var(--paper-rgb)/86%)]">
                    {current.metricLabel}
                  </span>
                )}
              </div>
            </div>

            {/* Auto-rotation progress rail */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-0 bottom-0 left-0 h-[3px] bg-[rgb(var(--paper-rgb)/12%)]"
            >
              <motion.div
                className="h-full origin-left bg-[var(--gold)]"
                style={{ scaleX: progress }}
              />
            </div>
          </motion.div>
          </motion.div>
        </div>

        {/* Selectable brand pill strip with scroll-linked parallax lift */}
        <motion.div
          role="tablist"
          aria-label="Select a client perspective"
          style={{ y: tabsParallaxY }}
          className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6"
        >
          {list.map((item, index) => {
            const isActive = index === safeIndex
            return (
              <button
                key={item.id}
                ref={(el) => {
                  tabRefs.current[index] = el
                }}
                id={`testimonial-tab-${item.id}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls="testimonial-panel"
                tabIndex={isActive ? 0 : -1}
                onClick={() => goTo(index, index >= safeIndex ? 1 : -1, true)}
                className={`group relative isolate flex min-h-[4.25rem] min-w-0 flex-col items-start justify-between gap-2 overflow-hidden rounded-2xl border px-3.5 py-3 text-left transition-colors ${
                  isActive
                    ? 'border-[var(--ink)] text-[var(--paper)]'
                    : 'border-[rgb(var(--ink-rgb)/14%)] bg-[var(--paper-raised)] text-[var(--ink)] hover:border-[var(--lavender)]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="testimonial-active-pill"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 -z-10 rounded-[inherit] bg-[var(--ink)] shadow-[0_0.75rem_1.75rem_-0.75rem_rgb(var(--deep-rgb)/55%)]"
                  />
                )}

                <span className="flex w-full items-center justify-between gap-2 font-mono text-[0.5rem] tracking-[0.09em]">
                  <span className={isActive ? 'text-[var(--gold)]' : 'text-[var(--lavender)]'}>
                    {formatCounter(index)}
                  </span>
                  <span className={`truncate ${isActive ? 'text-[rgb(var(--paper-rgb)/66%)]' : 'text-[rgb(var(--ink-rgb)/52%)]'}`}>
                    {item.format}
                  </span>
                </span>

                <span className="flex w-full items-center overflow-hidden">
                  <TestimonialLogoMark
                    brand={item.brand}
                    displayName={item.brandDisplay}
                    src={item.logoSrc}
                    colorMode={item.logoColorMode}
                    tone={isActive ? 'on-dark' : 'on-light'}
                    isSpec={item.isSpec}
                    size="sm"
                  />
                </span>
              </button>
            )
          })}
        </motion.div>

        {/* Quiet editorial footer note */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 font-mono text-[0.5rem] tracking-[0.08em] text-[rgb(var(--ink-rgb)/56%)]">
          <span>
            [{formatCounter(0)}—{formatCounter(count - 1)} · {count} PORTFOLIO SLOTS]
          </span>
          <span>
            SWIPE, CLICK A BRAND, OR USE ARROW KEYS
            {isPaused && !reduceMotion && userPaused ? ' · PAUSED' : ''}
          </span>
        </div>
      </div>

      {/* Opposing scroll-velocity-driven ambient brand ribbon at the section base */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative z-10 mt-[clamp(2.5rem,5vw,4rem)] overflow-hidden border-y border-[rgb(var(--ink-rgb)/10%)] py-3.5 select-none"
        style={{
          WebkitMaskImage:
            'linear-gradient(90deg, transparent 0%, #000 10%, #000 90%, transparent 100%)',
          maskImage:
            'linear-gradient(90deg, transparent 0%, #000 10%, #000 90%, transparent 100%)',
        }}
      >
        <motion.div style={{ x: ribbonVelocityOffset }} className="flex flex-col gap-2">
          <motion.div
            style={{ x: ribbonLeftX }}
            className="flex w-max items-center gap-7 whitespace-nowrap text-[0.75rem] font-bold uppercase tracking-[0.14em] text-[rgb(var(--ink-rgb)/16%)]"
          >
            {ribbonTokens.map((item, idx) => (
              <span key={`r1-${item.id}-${idx}`} className="inline-flex items-center gap-7">
                <span>{item.brandDisplay ?? item.brand}</span>
                <span className="h-1 w-1 rounded-full bg-[var(--lavender)] opacity-55" />
              </span>
            ))}
          </motion.div>
          <motion.div
            style={{ x: ribbonRightX }}
            className="flex w-max items-center gap-7 whitespace-nowrap font-mono text-[0.5625rem] uppercase tracking-[0.18em] text-[rgb(var(--ink-rgb)/22%)]"
          >
            {ribbonTokens.map((item, idx) => (
              <span key={`r2-${item.id}-${idx}`} className="inline-flex items-center gap-7">
                <span>{item.format}</span>
                <span className="text-[var(--lavender)]">/</span>
                <span>{item.role}</span>
                <span className="text-[var(--lavender)]">◆</span>
              </span>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </motion.section>
  )
}
