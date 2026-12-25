'use client'

import { createRef, useEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, useVelocity, type MotionValue } from 'framer-motion'
import { ArrowDown, ArrowUpRight, Layers, LayoutGrid, Maximize2 } from 'lucide-react'
import { projectPoster, type PortfolioProject } from '@/lib/portfolio-data'
import { useCursorLabel } from '@/components/spatial-cursor'
import { useStageManager } from '@/components/stage-manager-player'
import { AutoplayVideo, PreviewVideo } from '@/components/preview-video'
import { MuteToggle, useMediaAudio } from '@/components/media-audio'
import { Magnetic } from '@/components/magnetic'

const projectKey = (project: PortfolioProject) => String(project.id ?? project.order)
const viewSpring = { type: 'spring', stiffness: 340, damping: 32, mass: 0.8 } as const

/* ------------------------------------------------------------------ */
/* 3. Horizontal films — sticky-stacking cinema deck + bento grid       */
/* ------------------------------------------------------------------ */

type FilmView = 'deck' | 'bento'

const bentoLayout = [
  { span: 8, ratio: '16 / 9' },
  { span: 4, ratio: '4 / 5' },
  { span: 5, ratio: '1 / 1' },
  { span: 7, ratio: '16 / 10' },
  { span: 6, ratio: '16 / 9' },
  { span: 6, ratio: '4 / 3' },
  { span: 7, ratio: '16 / 10' },
  { span: 5, ratio: '1 / 1' },
  { span: 4, ratio: '4 / 5' },
  { span: 8, ratio: '16 / 9' },
  { span: 6, ratio: '4 / 3' },
  { span: 6, ratio: '16 / 9' },
  { span: 7, ratio: '16 / 10' },
  { span: 5, ratio: '1 / 1' },
]

export function HorizontalFilmsSection({ projects }: { projects: PortfolioProject[] }) {
  const [filter, setFilter] = useState('all')
  const [view, setView] = useState<FilmView>('deck')
  const [activeIndex, setActiveIndex] = useState(0)
  const [hoveredKey, setHoveredKey] = useState<string | null>(null)
  const { setCursorLabel } = useCursorLabel()
  const { openProject } = useStageManager()
  const { muteAudio } = useMediaAudio()

  const films = useMemo(() => projects.filter((project) => project.aspect === '16:9'), [projects])
  const filtered = useMemo(() => films.filter((project) => filter === 'all' || project.collection === filter), [films, filter])
  const slotRefs = useMemo(() => filtered.map(() => createRef<HTMLDivElement>()), [filtered])
  const filmFilters = [
    { label: 'All', category: 'all', count: films.length },
    { label: 'Commercial & Celebrity', category: 'commercial-celebrity', count: films.filter((project) => project.collection === 'commercial-celebrity').length },
    { label: 'Branded Series & Cinema', category: 'branded-series-cinema', count: films.filter((project) => project.collection === 'branded-series-cinema').length },
  ]

  // The front card of the stack is the last slot that has locked into its sticky top offset.
  useEffect(() => {
    if (view !== 'deck') return
    let frame = 0
    let stickyTops = slotRefs.map((ref) => {
      const node = ref.current
      return node ? Number.parseFloat(window.getComputedStyle(node).top) || 0 : 0
    })
    const measureStickyTops = () => {
      stickyTops = slotRefs.map((ref) => {
        const node = ref.current
        return node ? Number.parseFloat(window.getComputedStyle(node).top) || 0 : 0
      })
    }
    const measure = () => {
      frame = 0
      let next = 0
      let found = false
      slotRefs.forEach((ref, index) => {
        const node = ref.current
        if (!node) return
        const rect = node.getBoundingClientRect()
        const stickyTop = stickyTops[index] ?? 0
        if (rect.top <= stickyTop + 2 && rect.bottom > stickyTop + 24) {
          next = index
          found = true
        }
      })
      const resolved = found ? next : 0
      setActiveIndex((current) => (current === resolved ? current : resolved))
    }
    const request = () => { if (!frame) frame = requestAnimationFrame(measure) }
    const onResize = () => {
      measureStickyTops()
      request()
    }
    request()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })
    return () => {
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', onResize)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [slotRefs, view])

  // Leaving a hovered card pauses it and drops its audio cleanly.
  useEffect(() => {
    if (!hoveredKey) return
    return () => muteAudio(hoveredKey)
  }, [hoveredKey, muteAudio])

  // A card pushed behind the stack is paused and re-muted.
  const activeDeckKey = view === 'deck' && filtered[activeIndex] ? projectKey(filtered[activeIndex]) : null
  useEffect(() => {
    if (!activeDeckKey) return
    return () => muteAudio(`film-${activeDeckKey}`)
  }, [activeDeckKey, muteAudio])

  useEffect(() => {
    setHoveredKey(null)
  }, [filter, view])

  return (
    <section className="films-section" id="films" data-nav-section="films" data-header-theme="light">
      <div className="mx-auto w-full max-w-[1920px] px-[clamp(1.25rem,4vw,5.5rem)]">
        <div className="films-header">
          <div className="films-header-copy">
            <p className="films-kicker font-mono">[FILMS · 16:9]</p>
            <div className="films-title-row">
              <h2>WIDESCREEN CINEMA.</h2>
              <p className="films-sub">{films.length} widescreen films cut for launch days and loud rooms.</p>
            </div>
          </div>
          <div className="films-controls">
            <div className="film-filter-row" role="group" aria-label="Filter horizontal films">
              {filmFilters.map((item) => (
                <button
                  className={`film-filter font-mono${filter === item.category ? ' is-active' : ''}`}
                  key={item.category}
                  type="button"
                  aria-pressed={filter === item.category}
                  onClick={() => setFilter(item.category)}
                >
                  {item.label} <span>({item.count})</span>
                </button>
              ))}
            </div>
            <div className="view-toggle font-mono" role="group" aria-label="Switch films layout">
              <button
                type="button"
                className={view === 'deck' ? 'is-active' : ''}
                aria-pressed={view === 'deck'}
                onClick={() => setView('deck')}
              >
                {view === 'deck' && <motion.span layoutId="films-view-pill" className="view-toggle-pill" transition={viewSpring} />}
                <Layers size={13} aria-hidden="true" /> Cinema Stack
              </button>
              <button
                type="button"
                className={view === 'bento' ? 'is-active' : ''}
                aria-pressed={view === 'bento'}
                onClick={() => setView('bento')}
              >
                {view === 'bento' && <motion.span layoutId="films-view-pill" className="view-toggle-pill" transition={viewSpring} />}
                <LayoutGrid size={13} aria-hidden="true" /> Bento Grid
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-[1920px] px-[clamp(1.25rem,4vw,5.5rem)]">
        {view === 'deck' ? (
          <div className="cinema-deck">
            {filtered.map((project, index) => {
              const key = projectKey(project)
              return (
                <CinemaStackCard
                  key={key}
                  project={project}
                  order={films.findIndex((film) => projectKey(film) === key) + 1}
                  total={films.length}
                  index={index}
                  active={index === activeIndex}
                  isNext={index === activeIndex + 1}
                  hovered={hoveredKey === key}
                  slotRef={slotRefs[index]}
                  nextSlotRef={slotRefs[index + 1]}
                  onHover={() => setHoveredKey(key)}
                  onLeave={() => setHoveredKey((current) => (current === key ? null : current))}
                  onOpen={() => openProject(project, films)}
                  setCursorLabel={setCursorLabel}
                />
              )
            })}
          </div>
        ) : (
          <div className="films-bento">
            {filtered.map((project, index) => {
              const key = projectKey(project)
              return (
                <BentoFilmCard
                  key={key}
                  project={project}
                  order={films.findIndex((film) => projectKey(film) === key) + 1}
                  total={films.length}
                  layout={bentoLayout[index % bentoLayout.length]}
                  offset={index % 2 === 1}
                  hovered={hoveredKey === key}
                  onHover={() => setHoveredKey(key)}
                  onLeave={() => setHoveredKey((current) => (current === key ? null : current))}
                  onOpen={() => openProject(project, films)}
                  setCursorLabel={setCursorLabel}
                />
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}

function CinemaStackCard({
  project,
  order,
  total,
  index,
  active,
  isNext,
  hovered,
  slotRef,
  nextSlotRef,
  onHover,
  onLeave,
  onOpen,
  setCursorLabel,
}: {
  project: PortfolioProject
  order: number
  total: number
  index: number
  active: boolean
  isNext: boolean
  hovered: boolean
  slotRef: RefObject<HTMLDivElement | null>
  nextSlotRef: RefObject<HTMLDivElement | null> | undefined
  onHover: () => void
  onLeave: () => void
  onOpen: () => void
  setCursorLabel: (label: string | null) => void
}) {
  const { activeUnmutedId } = useMediaAudio()
  const key = projectKey(project)
  const audioId = `film-${key}`
  const hasNext = Boolean(nextSlotRef)

  const { scrollYProgress: enterProgress } = useScroll({ target: slotRef, offset: ['start end', 'start 0.35'] })
  const { scrollYProgress: coverProgress } = useScroll({ target: nextSlotRef ?? slotRef, offset: ['start end', 'start start'] })
  const coverSmooth = useSpring(coverProgress, { stiffness: 150, damping: 26, mass: 0.7 })
  const enterScale = useTransform(enterProgress, [0, 1], [0.96, 1])
  const videoScale = useTransform(enterProgress, [0, 1], [1.08, 1])
  const recedeScale = useTransform(coverSmooth, [0, 1], [1, 0.91])
  const recedeY = useTransform(coverSmooth, [0, 1], [0, -18])
  const recedeFilter = useTransform(coverSmooth, [0, 1], ['brightness(1)', 'brightness(0.65)'])
  const combinedScale = useTransform<number, number>([enterScale, recedeScale], ([enter, recede]) => enter * recede)

  const playing = active || hovered
  const unmuted = playing && activeUnmutedId === audioId
  const stickyTop = `calc(5.5rem + ${Math.min(index, 5) * 10}px)`

  return (
    <div ref={slotRef} className="cinema-slot" style={{ top: stickyTop, zIndex: index + 1 }}>
      <motion.article
        className={`cinema-card${active ? ' is-active' : ''}${hovered ? ' is-hovered' : ''}`}
        style={{
          background: projectPoster(project),
          scale: hasNext ? combinedScale : enterScale,
          y: hasNext ? recedeY : 0,
          filter: hasNext ? recedeFilter : 'brightness(1)',
        }}
        onPointerEnter={() => { onHover(); setCursorLabel('[ WATCH FULL FILM ]') }}
        onPointerLeave={() => { onLeave(); setCursorLabel(null) }}
      >
        <div className="cinema-stage">
          <motion.div className="cinema-media" style={{ scale: videoScale }}>
            <AutoplayVideo
              project={project}
              playing={playing}
              unmuted={unmuted}
              className="cinema-video"
              preload={playing ? 'auto' : isNext ? 'metadata' : 'none'}
              allowPrefetch={isNext}
              cover
            />
          </motion.div>
          <div className="cinema-scrim" aria-hidden="true" />

          <motion.button
            type="button"
            layoutId={`film-stage-${key}`}
            className="cinema-open"
            onClick={onOpen}
            onFocus={() => { onHover(); setCursorLabel('[ WATCH FULL FILM ]') }}
            onBlur={() => { onLeave(); setCursorLabel(null) }}
            aria-label={`Watch full film: ${project.title}, ${project.subtitle}`}
          />

          <div className="cinema-hud-top">
            <span className="glass-pill font-mono">
              {String(order).padStart(2, '0')} / {String(total).padStart(2, '0')} · [{project.tag.toUpperCase()}]
            </span>
            <MuteToggle id={audioId} className="cinema-mute" />
          </div>
        </div>

        <div className="cinema-hud-bottom">
          <div className="cinema-copy">
            <h3 className="cinema-title">{project.title}</h3>
            <p className="cinema-desc">{project.subtitle} · {project.collection === 'branded-series-cinema' ? 'Cinematic' : 'Commercial'}</p>
          </div>
          <Magnetic maxOffset={14} className="cinema-cta-wrap">
            <button
              type="button"
              className="cinema-cta font-mono"
              onClick={onOpen}
              onFocus={onHover}
              onBlur={onLeave}
            >
              Watch Full Film <Maximize2 size={13} aria-hidden="true" />
            </button>
          </Magnetic>
        </div>
      </motion.article>
    </div>
  )
}

function BentoFilmCard({
  project,
  order,
  total,
  layout,
  offset,
  hovered,
  onHover,
  onLeave,
  onOpen,
  setCursorLabel,
}: {
  project: PortfolioProject
  order: number
  total: number
  layout: { span: number; ratio: string }
  offset: boolean
  hovered: boolean
  onHover: () => void
  onLeave: () => void
  onOpen: () => void
  setCursorLabel: (label: string | null) => void
}) {
  const { activeUnmutedId } = useMediaAudio()
  const key = projectKey(project)
  const audioId = `film-${key}`
  const unmuted = hovered && activeUnmutedId === audioId
  const style = {
    '--bento-span': layout.span,
    '--bento-ratio': layout.ratio,
    '--bento-drop': offset ? 'clamp(0.875rem, 2.2vw, 2.25rem)' : '0px',
    background: projectPoster(project),
  } as CSSProperties

  return (
    <motion.article
      className={`bento-card sheen${hovered ? ' is-hovered' : ''}`}
      style={style}
      onPointerEnter={() => { onHover(); setCursorLabel('[ WATCH FULL FILM ]') }}
      onPointerLeave={() => { onLeave(); setCursorLabel(null) }}
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 320, damping: 30, mass: 0.85 }}
    >
      <AutoplayVideo
        project={project}
        playing={hovered}
        unmuted={unmuted}
        className="bento-video"
        preload={hovered ? 'auto' : 'none'}
        allowPrefetch={false}
        cover
      />
      <span className="bento-scrim" aria-hidden="true" />

      <button
        type="button"
        className="bento-open"
        onClick={onOpen}
        onFocus={() => { onHover(); setCursorLabel('[ WATCH FULL FILM ]') }}
        onBlur={() => { onLeave(); setCursorLabel(null) }}
        aria-label={`Watch full film: ${project.title}, ${project.subtitle}`}
      />

      <div className="bento-hud">
        <div className="bento-hud-top">
          <span className="bento-index font-mono">{String(order).padStart(2, '0')} / {String(total).padStart(2, '0')} · [{project.tag.toUpperCase()}]</span>
          <MuteToggle id={audioId} className="bento-mute" />
        </div>
        <div className="bento-hud-bottom">
          <div className="bento-copy">
            <h3 className="bento-title">{project.title}</h3>
            <p className="bento-desc">{project.subtitle}</p>
          </div>
          <span className="bento-cta font-mono" aria-hidden="true">Watch Film <ArrowUpRight size={12} aria-hidden="true" /></span>
        </div>
      </div>
    </motion.article>
  )
}

/* ------------------------------------------------------------------ */
/* 4. Vertical reels — portal + scroll-glide theater                   */
/* ------------------------------------------------------------------ */

const reelFilters = [
  { label: 'All', key: 'all' },
  { label: 'Celebrity & Brand', key: 'celebrity-brand' },
  { label: 'Motorsport & Royal Enfield', key: 'motorsport' },
  { label: 'AI Studies', key: 'ai-studies' },
  { label: 'Executive', key: 'executive' },
] as const

type ReelFilterKey = (typeof reelFilters)[number]['key']

function reelFilterMatches(project: PortfolioProject, key: ReelFilterKey) {
  if (key === 'all') return true
  return project.collection === key
}

type OpenReel = (project: PortfolioProject) => void

export function VerticalReelsDeck({ projects }: { projects: PortfolioProject[] }) {
  const [filter, setFilter] = useState<ReelFilterKey>('all')
  const reels = projects.filter((project) => project.aspect === '9:16')
  const filtered = reels.filter((project) => reelFilterMatches(project, filter))
  const counts = {
    all: reels.length,
    'celebrity-brand': reels.filter((project) => reelFilterMatches(project, 'celebrity-brand')).length,
    motorsport: reels.filter((project) => reelFilterMatches(project, 'motorsport')).length,
    'ai-studies': reels.filter((project) => reelFilterMatches(project, 'ai-studies')).length,
    executive: reels.filter((project) => reelFilterMatches(project, 'executive')).length,
  }
  const { setCursorLabel } = useCursorLabel()
  const { openProject } = useStageManager()
  const openReel: OpenReel = (project) => openProject(project, reels, { withSound: true })

  return (
    <section id="reels" data-nav-section="reels" data-header-theme="dark" className="reels-section">
      <ReelsTheater
        filtered={filtered}
        filter={filter}
        counts={counts}
        onFilter={(next) => { setFilter(next); setCursorLabel(null) }}
        openReel={openReel}
        setCursorLabel={setCursorLabel}
      />
      <ReelsMobile
        filtered={filtered}
        filter={filter}
        counts={counts}
        onFilter={(next) => { setFilter(next); setCursorLabel(null) }}
        openReel={openReel}
      />
    </section>
  )
}

function ReelsTheater({
  filtered,
  filter,
  counts,
  onFilter,
  openReel,
  setCursorLabel,
}: {
  filtered: PortfolioProject[]
  filter: ReelFilterKey
  counts: Record<ReelFilterKey, number>
  onFilter: (filter: ReelFilterKey) => void
  openReel: OpenReel
  setCursorLabel: (label: string | null) => void
}) {
  const entranceRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const count = filtered.length
  const [activeIndex, setActiveIndex] = useState(0)
  const [metrics, setMetrics] = useState({ vw: 1440, vh: 900 })

  useEffect(() => {
    const measure = () => setMetrics({ vw: window.innerWidth, vh: window.innerHeight })
    measure()
    window.addEventListener('resize', measure, { passive: true })
    return () => window.removeEventListener('resize', measure)
  }, [])

  const gap = Math.max(24, Math.min(56, metrics.vw * 0.022))
  const cardHeight = metrics.vh * (metrics.vw >= 1024 ? 0.78 : 0.72)
  const cardWidth = Math.round((cardHeight * 9) / 16)
  const travel = Math.max(0, (count - 1) * (cardWidth + gap))

  const { scrollYProgress: entrance } = useScroll({ target: entranceRef, offset: ['start end', 'start 0.35'] })
  const portalScale = useTransform(entrance, [0, 1], [0.95, 1])
  const portalRadius = useTransform(entrance, [0, 1], ['40px', '0px'])

  const { scrollY } = useScroll()
  const smoothVelocity = useSpring(useVelocity(scrollY), { stiffness: 180, damping: 40, mass: 0.6 })
  const reduceMotion = useReducedMotion()

  const { scrollYProgress: glide } = useScroll({ target: trackRef, offset: ['start start', 'end end'] })
  const smooth = useSpring(glide, { stiffness: 120, damping: 24 })
  const trackX = useTransform(smooth, (value) => -value * travel)

  useMotionValueEvent(smooth, 'change', (value) => {
    const next = Math.min(Math.max(Math.round(value * Math.max(count - 1, 0)), 0), Math.max(count - 1, 0))
    setActiveIndex((current) => (current === next ? current : next))
  })

  useEffect(() => {
    const max = Math.max(count - 1, 0)
    setActiveIndex(Math.min(Math.max(Math.round(smooth.get() * max), 0), max))
  }, [count, smooth])

  const safeActive = Math.min(activeIndex, Math.max(count - 1, 0))

  return (
    <div ref={entranceRef} className="reels-desktop">
      <div ref={trackRef} className="reels-track relative" style={{ height: `calc(100vh + ${Math.max(count - 1, 0) * 34}vh)` }}>
        <div className="reels-viewport">
          <motion.div className="reels-portal" style={{ scale: portalScale, borderRadius: portalRadius }}>
            <div className="reels-head">
              <div className="mx-auto w-full max-w-[1920px] px-[clamp(1.25rem,4vw,5.5rem)] pt-[clamp(5.75rem,9.5vh,7.75rem)]">
                <div className="flex items-end justify-between gap-8">
                  <div>
                    <p className="reels-kicker font-mono">[VERTICAL · 9:16 · SCROLL TO GLIDE]</p>
                    <h2 className="reels-heading">BUILT FOR THE 1.7-SECOND ATTENTION SPAN.</h2>
                    <p className="reels-hint font-mono">Scroll down to glide sideways through {counts.all} thumb-stoppers.</p>
                  </div>
                </div>
              </div>
            </div>

            <motion.div
              className="reels-glide"
              style={{ x: trackX, paddingLeft: Math.max((metrics.vw - cardWidth) / 2, 0), gap }}
            >
              {filtered.map((project, index) => (
                <TheaterReelCard
                  key={projectKey(project)}
                  project={project}
                  index={index}
                  count={count}
                  cardWidth={cardWidth}
                  smooth={smooth}
                  velocity={smoothVelocity}
                  reduceMotion={reduceMotion}
                  active={index === safeActive}
                  isAdjacent={Math.abs(index - safeActive) === 1}
                  onOpen={() => openReel(project)}
                  setCursorLabel={setCursorLabel}
                />
              ))}
            </motion.div>

            <div className="reels-hud">
              <div className="mx-auto w-full max-w-[1920px] px-[clamp(1.25rem,4vw,5.5rem)]">
                <div className="reel-progress" aria-hidden="true"><motion.span style={{ scaleX: smooth }} /></div>
                <div className="reels-hud-row">
                  <p className="reel-counter font-mono" aria-label={`Reel ${safeActive + 1} of ${count}`}>
                    {String(safeActive + 1).padStart(2, '0')}<span>/</span>{String(count).padStart(2, '0')}
                  </p>
                  <div className="reel-filter-row" role="group" aria-label="Filter vertical reels">
                    {reelFilters.map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        className={`reel-filter${filter === item.key ? ' is-active' : ''}`}
                        aria-pressed={filter === item.key}
                        onClick={() => onFilter(item.key)}
                      >
                        {item.label} <span>({counts[item.key]})</span>
                      </button>
                    ))}
                  </div>
                  <a className="reels-skip font-mono" href="#process">Skip Reels <ArrowDown size={12} aria-hidden="true" /></a>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

function TheaterReelCard({
  project,
  index,
  count,
  cardWidth,
  smooth,
  velocity,
  reduceMotion,
  active,
  isAdjacent,
  onOpen,
  setCursorLabel,
}: {
  project: PortfolioProject
  index: number
  count: number
  cardWidth: number
  smooth: MotionValue<number>
  velocity: MotionValue<number>
  reduceMotion: boolean | null
  active: boolean
  isAdjacent: boolean
  onOpen: () => void
  setCursorLabel: (label: string | null) => void
}) {
  const [hovered, setHovered] = useState(false)
  const audioId = `reel-${projectKey(project)}`
  const { activeUnmutedId, muteAudio } = useMediaAudio()
  const unmuted = active && activeUnmutedId === audioId

  // Scrolling the reel out of center focus closes its audio and pauses it.
  useEffect(() => {
    if (!active && activeUnmutedId === audioId) muteAudio(audioId)
  }, [active, activeUnmutedId, audioId, muteAudio])

  const offset = useTransform(smooth, (value) => index - value * Math.max(count - 1, 0))
  const absOffset = useTransform(offset, (value) => Math.abs(value))
  const scale = useTransform(absOffset, [0, 1.05], [1, 0.82])
  const opacity = useTransform(absOffset, [0, 1.05], [1, 0.55])
  const baseRotateY = useTransform(offset, [-1.1, 0, 1.1], [-10, 0, 10])
  const skewX = useTransform(velocity, [-2400, 0, 2400], reduceMotion ? [0, 0, 0] : [3, 0, -3])
  const velocityTilt = useTransform(velocity, [-2400, 0, 2400], reduceMotion ? [0, 0, 0] : [-6, 0, 6])
  const rotateY = useTransform<number, number>([baseRotateY, velocityTilt], ([base, tilt]) => base + tilt)
  const captionOpacity = useTransform(absOffset, [0, 0.42], [1, 0])
  const captionY = useTransform(absOffset, [0, 0.42], [0, 14])

  return (
    <motion.div
      className={`reel-card h-[72vh] lg:h-[78vh] aspect-[9/16]${hovered ? ' is-hovered' : ''}`}
      style={{ width: cardWidth, scale, opacity, rotateY, skewX, background: projectPoster(project) }}
      onPointerEnter={() => { setHovered(true); setCursorLabel('[ EXPAND FULLSCREEN ]') }}
      onPointerLeave={() => { setHovered(false); setCursorLabel(null) }}
    >
      <AutoplayVideo
        project={project}
        playing={active || hovered}
        unmuted={unmuted}
        className="absolute inset-0 h-full w-full object-cover"
        preload={active || hovered ? 'auto' : isAdjacent ? 'metadata' : 'none'}
        allowPrefetch={isAdjacent}
      />
      <button
        type="button"
        className="reel-open-hit"
        onClick={onOpen}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        aria-label={`Expand ${project.title} fullscreen with sound`}
      />
      <motion.span className="reel-caption" style={{ opacity: captionOpacity, y: captionY }}>
        <span className="reel-caption-copy">
          <strong>{project.title}</strong>
          <small className="font-mono">[{project.tag.toUpperCase()}]</small>
        </span>
        <span className="reel-expand"><span className="reel-expand-long">Expand Fullscreen</span><span className="reel-expand-short">Expand</span><Maximize2 size={12} aria-hidden="true" /></span>
      </motion.span>
      {active && <MuteToggle id={audioId} className="reel-mute" />}
    </motion.div>
  )
}

function ReelsMobile({
  filtered,
  filter,
  counts,
  onFilter,
  openReel,
}: {
  filtered: PortfolioProject[]
  filter: ReelFilterKey
  counts: Record<ReelFilterKey, number>
  onFilter: (filter: ReelFilterKey) => void
  openReel: OpenReel
}) {
  return (
    <div className="reels-mobile">
      <div className="reels-mobile-panel">
        <div className="mx-auto w-full max-w-[1920px] px-[clamp(1.25rem,4vw,5.5rem)]">
          <p className="reels-kicker font-mono">[VERTICAL · 9:16]</p>
          <h2 className="reels-heading">BUILT FOR THE 1.7-SECOND ATTENTION SPAN.</h2>
          <p className="reels-hint font-mono">Swipe through {filtered.length} thumb-stoppers built for the feed.</p>
          <div className="reel-filter-row mt-6" style={{ justifyContent: 'flex-start' }} role="group" aria-label="Filter vertical reels">
            {reelFilters.map((item) => (
              <button
                key={item.key}
                type="button"
                className={`reel-filter${filter === item.key ? ' is-active' : ''}`}
                aria-pressed={filter === item.key}
                onClick={() => onFilter(item.key)}
              >
                {item.label} <span>({counts[item.key]})</span>
              </button>
            ))}
          </div>
        </div>
        <div className="reels-mobile-track mt-5" key={filter}>
          {filtered.map((project) => (
            <button
              key={projectKey(project)}
              type="button"
              className="reel-mobile-card"
              style={{ background: projectPoster(project) }}
              onClick={() => openReel(project)}
              aria-label={`Expand ${project.title} fullscreen with sound`}
            >
              <PreviewVideo project={project} className="absolute inset-0 h-full w-full object-cover" />
              <span className="reel-caption">
                <span className="reel-caption-copy">
                  <strong>{project.title}</strong>
                  <small className="font-mono">[{project.tag.toUpperCase()}]</small>
                </span>
                <span className="reel-expand">Expand <Maximize2 size={11} aria-hidden="true" /></span>
              </span>
            </button>
          ))}
        </div>
        <div className="mx-auto flex w-full max-w-[1920px] justify-center px-[clamp(1.25rem,4vw,5.5rem)]">
          <a className="reels-skip font-mono" href="#process">Skip Reels <ArrowDown size={12} aria-hidden="true" /></a>
        </div>
      </div>
    </div>
  )
}
