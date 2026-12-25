'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useLenis } from 'lenis/react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ExternalLink, Pause, Play, Volume2, VolumeX, X } from 'lucide-react'
import { isYouTubeProject, projectPoster, resolveVideoUrl, youtubeWatchUrl, type PortfolioProject } from '@/lib/portfolio-data'
import { Magnetic } from '@/components/magnetic'
import { buildYouTubeNoCookieEmbedUrl, PosterImage } from '@/components/preview-video'

const spring = { type: 'spring', stiffness: 320, damping: 30, mass: 0.85 } as const
const projectKey = (project: PortfolioProject) => project.id ?? project.order

type OpenProjectOptions = { withSound?: boolean }
type StageContextValue = { openProject: (project: PortfolioProject, playlist: PortfolioProject[], options?: OpenProjectOptions) => void }
const StageContext = createContext<StageContextValue | null>(null)

export function useStageManager() {
  const context = useContext(StageContext)
  if (!context) throw new Error('useStageManager must be used inside StageManagerProvider')
  return context
}

export function StageManagerProvider({ children, header }: { children: ReactNode; header?: ReactNode }) {
  const [selected, setSelected] = useState<PortfolioProject | null>(null)
  const [playlist, setPlaylist] = useState<PortfolioProject[]>([])
  const [playing, setPlaying] = useState(true)
  const [muted, setMuted] = useState(true)
  const [mediaReady, setMediaReady] = useState(false)
  const [progress, setProgress] = useState(0)
  const [direction, setDirection] = useState<-1 | 1>(1)
  const videoRef = useRef<HTMLVideoElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const restoreFocusRef = useRef<HTMLElement | null>(null)
  const lenis = useLenis()

  const openProject = useCallback((project: PortfolioProject, nextPlaylist: PortfolioProject[], options?: OpenProjectOptions) => {
    restoreFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const list = nextPlaylist.length ? nextPlaylist : [project]
    setPlaylist(list)
    setSelected(project)
    setMediaReady(false)
    setProgress(0)
    setMuted(!options?.withSound)
    setPlaying(true)
  }, [])
  const close = useCallback(() => setSelected(null), [])
  const context = useMemo(() => ({ openProject }), [openProject])
  const selectedIndex = Math.max(0, playlist.findIndex((project) => selected && projectKey(project) === projectKey(selected)))
  const isVertical = selected?.aspect === '9:16'
  const isOpen = selected !== null
  const selectedIsYouTube = selected ? isYouTubeProject(selected) : false

  const step = useCallback((nextDirection: -1 | 1) => {
    if (!selected || playlist.length < 2) return
    const current = playlist.findIndex((project) => projectKey(project) === projectKey(selected))
    setDirection(nextDirection)
    const next = playlist[(current + nextDirection + playlist.length) % playlist.length]
    setSelected(next)
    setMediaReady(false)
    setProgress(0)
    setPlaying(true)
  }, [playlist, selected])

  useEffect(() => {
    if (!selected) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    lenis?.stop()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
      if (event.key === 'ArrowLeft' && selected.aspect === '16:9') step(-1)
      if (event.key === 'ArrowRight' && selected.aspect === '16:9') step(1)
      if (event.key === 'ArrowUp' && selected.aspect === '9:16') step(-1)
      if (event.key === 'ArrowDown' && selected.aspect === '9:16') step(1)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      lenis?.start()
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [close, lenis, selected, step])

  useEffect(() => {
    if (selected) closeButtonRef.current?.focus()
    else restoreFocusRef.current?.focus()
  }, [isOpen])

  // Unmuted playback is attempted first when the player was opened with sound;
  // if the browser blocks it, fall back to muted autoplay so the reel always rolls.
  useEffect(() => {
    const video = videoRef.current
    if (!selected || !video) return
    video.muted = muted
    const attempt = video.play()
    if (!attempt) return
    attempt.catch(() => {
      if (muted) return
      setMuted(true)
      video.muted = true
      video.play().catch(() => {
        // Ignore secondary autoplay rejection when browser requires direct interaction.
      })
    })
  }, [selected, muted])

  const togglePlayback = () => {
    const video = videoRef.current
    if (!video) return
    if (video.paused) video.play().catch(() => setPlaying(false))
    else video.pause()
  }

  return (
    <StageContext.Provider value={context}>
      {header}
      <motion.div
        className="portfolio-stage-shell"
        animate={selected ? { scale: 0.94, borderRadius: 28, opacity: 0.38 } : { scale: 1, borderRadius: 0, opacity: 1 }}
        transition={spring}
        aria-hidden={selected ? 'true' : undefined}
        inert={selected ? true : undefined}
      >
        {children}
      </motion.div>
      <AnimatePresence>
        {selected && (
          <motion.div data-lenis-prevent className={`stage-overlay${isVertical ? ' is-vertical' : ''}`} role="dialog" aria-modal="true" aria-label={`${selected.title} video player`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="stage-topbar">
              <span className="stage-brand font-mono">PERRY AI <i /> SPATIAL PLAYER</span>
              <Magnetic maxOffset={16}>
                <button ref={closeButtonRef} className="stage-close font-mono" type="button" onClick={close}><X size={14} /> CLOSE <kbd>ESC</kbd></button>
              </Magnetic>
            </div>
            <div className="stage-content">
              {isVertical && <aside className="stage-credit stage-credit-left"><span className="font-mono">[ NOW PLAYING ]</span><h2>{selected.title}</h2><p>{selected.subtitle}</p></aside>}
              <div className={`stage-screen-wrap ${isVertical ? 'stage-screen-vertical' : 'stage-screen-horizontal'}`}>
                {playlist.length > 1 && (
                  <Magnetic className="stage-step-slot stage-prev-slot" maxOffset={22}>
                    <button className={`stage-step stage-prev font-mono${isVertical ? ' vertical' : ''}`} type="button" onClick={() => step(-1)} aria-label="Previous project">{isVertical ? <ArrowUp size={15} /> : <ArrowLeft size={15} />} PREV</button>
                  </Magnetic>
                )}
                <AnimatePresence mode="wait" initial={false} custom={direction}>
                  <motion.div
                    className="stage-screen"
                    style={{ background: projectPoster(selected) }}
                    key={projectKey(selected)}
                    variants={{
                      enter: { opacity: 0, x: isVertical ? 0 : direction * 30, y: isVertical ? direction * 30 : 0, scale: 0.98 },
                      center: { opacity: 1, x: 0, y: 0, scale: 1 },
                      exit: { opacity: 0, x: isVertical ? 0 : direction * -30, y: isVertical ? direction * -30 : 0, scale: 0.98 },
                    }}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={spring}
                  >
                    {!isVertical && (
                      <motion.span
                        layoutId={`film-stage-${projectKey(selected)}`}
                        className="stage-shared-fill"
                        aria-hidden="true"
                        transition={spring}
                      />
                    )}
                    {(selected.posterUrl || (selectedIsYouTube && selected.youtubeId)) && (
                      <PosterImage
                        project={selected}
                        priority
                        className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover"
                      />
                    )}
                    {selectedIsYouTube && selected.youtubeId ? (
                      <iframe
                        className={`stage-embed media-fade${mediaReady ? ' is-ready' : ''}`}
                        src={buildYouTubeNoCookieEmbedUrl(selected.youtubeId, {
                          autoplay: true,
                          muted,
                          playsInline: true,
                        })}
                        title={`${selected.title} — YouTube player`}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                        referrerPolicy="strict-origin-when-cross-origin"
                        onLoad={() => setMediaReady(true)}
                      />
                    ) : (
                      <>
                        <video
                          ref={videoRef}
                          src={resolveVideoUrl(selected)}
                          className={`h-full w-full object-cover media-fade${mediaReady ? ' is-ready' : ''}`}
                          autoPlay
                          muted={muted}
                          playsInline
                          loop
                          preload="auto"
                          onLoadedData={() => setMediaReady(true)}
                          onCanPlay={() => setMediaReady(true)}
                          onPlay={() => setPlaying(true)}
                          onPause={() => setPlaying(false)}
                          onTimeUpdate={(event) => {
                            const video = event.currentTarget
                            setProgress(video.duration ? (video.currentTime / video.duration) * 100 : 0)
                          }}
                        />
                        <div className="stage-controls">
                          <div className="stage-control-row">
                            <Magnetic maxOffset={12}>
                              <button type="button" aria-label={playing ? 'Pause video' : 'Play video'} onClick={togglePlayback}>{playing ? <Pause size={16} /> : <Play size={16} fill="currentColor" />}</button>
                            </Magnetic>
                            <span className="stage-format font-mono">{isVertical ? '9:16 REEL' : '16:9 HD'}</span>
                            <span className="stage-counter font-mono">{String(selectedIndex + 1).padStart(2, '0')} / {String(playlist.length).padStart(2, '0')}</span>
                            <Magnetic maxOffset={12}>
                              <button type="button" aria-label={muted ? 'Unmute video' : 'Mute video'} onClick={() => setMuted((value) => !value)}>{muted ? <VolumeX size={16} /> : <Volume2 size={16} />}</button>
                            </Magnetic>
                          </div>
                          <input
                            className="stage-timeline"
                            type="range"
                            min="0"
                            max="100"
                            value={progress}
                            aria-label="Video timeline"
                            onChange={(event) => {
                              const video = videoRef.current
                              if (video?.duration) video.currentTime = (Number(event.target.value) / 100) * video.duration
                            }}
                          />
                        </div>
                      </>
                    )}
                  </motion.div>
                </AnimatePresence>
                {playlist.length > 1 && (
                  <Magnetic className="stage-step-slot stage-next-slot" maxOffset={22}>
                    <button className={`stage-step stage-next font-mono${isVertical ? ' vertical' : ''}`} type="button" onClick={() => step(1)} aria-label="Next project">{isVertical ? <ArrowDown size={15} /> : <ArrowRight size={15} />} NEXT</button>
                  </Magnetic>
                )}
              </div>
              {isVertical && (
                <aside className="stage-credit stage-credit-right">
                  <span className="font-mono">[{selected.tag.toUpperCase()}]</span>
                  <p>{selected.category}<br />VERTICAL · 9:16</p>
                  {selectedIsYouTube && selected.youtubeId && (
                    <a className="stage-watch font-mono" href={youtubeWatchUrl(selected.youtubeId)} target="_blank" rel="noreferrer">
                      WATCH ON YOUTUBE <ExternalLink size={11} aria-hidden="true" />
                    </a>
                  )}
                </aside>
              )}
            </div>
            {!isVertical && (
              <div className="stage-film-label">
                <span className="font-mono">[{selected.tag.toUpperCase()}]</span>
                <strong>{selected.title}</strong>
                <small>{selected.subtitle} · 16:9</small>
                {selectedIsYouTube && selected.youtubeId && (
                  <a className="stage-watch font-mono" href={youtubeWatchUrl(selected.youtubeId)} target="_blank" rel="noreferrer">
                    WATCH ON YOUTUBE <ExternalLink size={11} aria-hidden="true" />
                  </a>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </StageContext.Provider>
  )
}
