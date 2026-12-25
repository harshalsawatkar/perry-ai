'use client'

import { useRef, type ReactNode } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { Play, ArrowDown, ArrowUpRight } from 'lucide-react'
import { contact, heroBackgroundProject, identity, projectPoster, stats, type PortfolioProject } from '@/lib/portfolio-data'
import { useCursorLabel } from '@/components/spatial-cursor'
import { useStageManager } from '@/components/stage-manager-player'
import { AutoplayVideo, PosterImage } from '@/components/preview-video'
import { BrandLogoWall } from '@/components/brand-logo-wall'
import { Magnetic } from '@/components/magnetic'
import { MuteToggle, useMediaAudio } from '@/components/media-audio'
import { trackSheen } from '@/components/glass-sheen'

const spring = { type: 'spring', stiffness: 320, damping: 30, mass: 0.85 } as const
const revealEase = [0.22, 1, 0.36, 1] as const
const heroLines = ['Commercials that look', 'like $200K. Delivered', 'before the deck.']
const fluidContainer = 'mx-auto w-full max-w-[1920px] px-[clamp(1.25rem,4vw,5.5rem)]'
const HERO_AUDIO_ID = 'hero-reel'

export function CinemaHero({ children, heroProject = heroBackgroundProject, proofCount }: { children: ReactNode; heroProject?: PortfolioProject; proofCount?: number }) {
  const trackRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ['start start', 'end end'] })
  const frameScale = useTransform(scrollYProgress, [0, 0.58], [1, 0.92])
  const frameRadius = useTransform(scrollYProgress, [0, 0.58], ['0px', '36px'])
  const uiY = useTransform(scrollYProgress, [0, 0.5], [0, -150])
  const uiOpacity = useTransform(scrollYProgress, [0.04, 0.48], [1, 0])
  const { setCursorLabel } = useCursorLabel()
  const { openProject } = useStageManager()
  const { activeUnmutedId } = useMediaAudio()

  const rollTheTape = () => openProject(heroProject, [heroProject], { withSound: true })
  const labelNowPlaying = () => setCursorLabel('[ PLAY FLAGSHIP REEL ]')
  const clearLabel = () => setCursorLabel(null)

  return (
    <div ref={trackRef} id="home" className="cinema-hero-track">
      <section className="cinema-hero-viewport" data-nav-section="home" data-header-theme="dark" aria-label="Introduction">
        <motion.div className="hero-frame" style={{ scale: frameScale, borderRadius: frameRadius, background: projectPoster(heroProject) }}>
          <AutoplayVideo
            project={heroProject}
            playing
            priority
            unmuted={activeUnmutedId === HERO_AUDIO_ID}
            className="hero-video"
            preload="auto"
            cover
          />
          <div aria-hidden="true" className="hero-scrim" />
        </motion.div>

        <motion.div
          className="hero-ui flex flex-col justify-between gap-[clamp(0.65rem,1.4vh,1.1rem)] pt-[clamp(4.5rem,7vh,6rem)] pb-[clamp(1.25rem,2.5vh,2rem)]"
          style={{ y: uiY, opacity: uiOpacity }}
        >
          <div className={fluidContainer}>
            <div className="hero-meta font-mono">
              <span>[ AI VIDEO DIRECTOR ]</span>
              <a href={`mailto:${contact.email}`}>
                {contact.email} <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            </div>

            <div className="hero-content">
              <motion.div className="availability-badge font-mono" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: 0.1 }}>
                <i aria-hidden="true" /> {identity.availability}
              </motion.div>
              <motion.p className="hero-name font-mono" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: 0.18 }}>
                {identity.name} <span>· {identity.role}</span>
              </motion.p>

              <div className="hero-stage">
                <div className="hero-headline-col">
                  <h1 className="hero-headline text-[clamp(2rem,3.6vw,4rem)] leading-[1.02] tracking-[-0.03em] max-w-[24ch]">
                    {heroLines.map((line, index) => (
                      <span className="hero-headline-mask" key={line}>
                        <motion.span
                          className="hero-headline-line"
                          initial={{ y: '105%' }}
                          animate={{ y: '0%' }}
                          transition={{ duration: 1.05, ease: revealEase, delay: 0.2 + index * 0.08 }}
                        >
                          {line}
                        </motion.span>
                      </span>
                    ))}
                  </h1>
                  <motion.p className="hero-bio line-clamp-2" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: 0.5 }}>
                    {identity.bio}
                  </motion.p>
                </div>

                <Magnetic className="hero-now-playing-wrap hidden lg:flex" maxOffset={18}>
                  <motion.button
                    type="button"
                    className="hero-now-playing"
                    onClick={rollTheTape}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ ...spring, delay: 0.62 }}
                    onMouseEnter={labelNowPlaying}
                    onMouseLeave={clearLabel}
                    onFocus={labelNowPlaying}
                    onBlur={clearLabel}
                  >
                    <span className="hero-now-playing-thumb flex items-center justify-center" style={{ background: projectPoster(heroProject) }}>
                      {heroProject.posterUrl ? (
                        <PosterImage project={heroProject} className="h-full w-full object-cover" />
                      ) : (
                        <Play size={16} fill="currentColor" aria-hidden="true" className="text-paper/90" />
                      )}
                    </span>
                    <span className="hero-now-playing-copy">
                      <span className="hero-now-playing-kicker font-mono"><i aria-hidden="true" /> NOW PLAYING</span>
                      <strong>{heroProject.title}</strong>
                      <small className="font-mono">FLAGSHIP REEL · {heroProject.aspect}</small>
                    </span>
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </motion.button>
                </Magnetic>
              </div>

              <motion.div className="hero-actions" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: 0.44 }}>
                <Magnetic>
                  <button
                    className="hero-button hero-button-primary"
                    type="button"
                    onClick={rollTheTape}
                    onMouseEnter={() => setCursorLabel('[ ROLL THE TAPE ]')}
                    onMouseLeave={clearLabel}
                    onFocus={() => setCursorLabel('[ ROLL THE TAPE ]')}
                    onBlur={clearLabel}
                  >
                    Roll the Tape <ArrowUpRight size={15} aria-hidden="true" />
                  </button>
                </Magnetic>
                <Magnetic>
                  <a
                    className="hero-button hero-button-secondary"
                    href="#films"
                    onMouseEnter={() => setCursorLabel('[ SKIP TO THE PROOF ]')}
                    onMouseLeave={clearLabel}
                  >
                    Skip to the Proof ({proofCount ?? 32}) <ArrowDown size={14} aria-hidden="true" />
                  </a>
                </Magnetic>
              </motion.div>
            </div>
          </div>

          <div className={`${fluidContainer} relative`}>
            <MuteToggle id={HERO_AUDIO_ID} className="hero-mute" />
            <div className="hero-dock sheen" onPointerMove={trackSheen}>
              <div className="stats-dock" aria-label="Production highlights">
                {stats.map((stat) => (
                  <div className="stat-item" key={stat.value}>
                    <span className="stat-value">{stat.value}</span>
                    <span className="stat-label">{stat.label}</span>
                  </div>
                ))}
              </div>
              <div className="brand-dock">
                <BrandLogoWall tone="on-dark" layout="marquee" label="[ SELECTED PARTNERS ]" />
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {children}
    </div>
  )
}
