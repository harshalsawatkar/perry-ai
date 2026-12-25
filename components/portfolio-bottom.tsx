'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, useAnimationFrame, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from 'framer-motion'
import { useLenis } from 'lenis/react'
import { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, Check, Copy } from 'lucide-react'
import { contact, type PipelineStep, type PortfolioProject, type RatePlan } from '@/lib/portfolio-data'
import { AutoplayVideo } from '@/components/preview-video'
import { MuteToggle, useMediaAudio } from '@/components/media-audio'
import { BrandLogoWall } from '@/components/brand-logo-wall'
import { useStageManager } from '@/components/stage-manager-player'
import { Magnetic } from '@/components/magnetic'
import { trackSheen } from '@/components/glass-sheen'

type PortfolioBottomProps = {
  pipeline: PipelineStep[]
  rates: RatePlan[]
  studioStack: string[]
  serviceProjects: PortfolioProject[]
}

const engagementOptions = ['Full-Time Remote Role', 'Monthly Retainer', 'Single AI Ad Film', 'Agency Partnership'] as const
const budgetOptions = [
  '₹1,20,000 – ₹2,00,000+ / mo',
  '₹1,00,000 – ₹1,50,000 / mo',
  '₹65,000 – ₹1,25,000 / project',
  '₹50,000 – ₹1,00,000 / mo',
  'Custom / Discuss on Call',
]

/* ------------------------------------------------------------------ */
/* 5. Services — velocity starburst + scroll-activated video capsules  */
/* ------------------------------------------------------------------ */

function Starburst() {
  const { scrollY } = useScroll()
  const velocity = useVelocity(scrollY)
  const smoothVelocity = useSpring(velocity, { stiffness: 220, damping: 40, mass: 0.6 })
  const rotation = useMotionValue(0)
  const reduceMotion = useReducedMotion()

  useAnimationFrame((_, delta) => {
    if (reduceMotion) return
    const boost = Math.max(-880, Math.min(880, smoothVelocity.get() * 0.32))
    rotation.set((rotation.get() + (12 + boost) * (delta / 1000)) % 360)
  })

  const points = Array.from({ length: 32 }, (_, index) => {
    const angle = (index * Math.PI) / 16 - Math.PI / 2
    const radius = index % 2 === 0 ? 50 : 31
    return `${60 + Math.cos(angle) * radius},${60 + Math.sin(angle) * radius}`
  }).join(' ')

  return (
    <span className="process-star-wrap" aria-hidden="true">
      <motion.span className="process-star-scroll" style={{ rotate: rotation }}>
        <svg viewBox="0 0 120 120" role="presentation"><polygon points={points} /></svg>
      </motion.span>
    </span>
  )
}

function ServicesVideoPills({ pipeline, projects }: { pipeline: PipelineStep[]; projects: PortfolioProject[] }) {
  const [centeredIndex, setCenteredIndex] = useState(0)
  const [overrideIndex, setOverrideIndex] = useState<number | null>(null)
  const rowRefs = useRef<Array<HTMLDivElement | null>>([])
  const { openProject } = useStageManager()
  const { activeUnmutedId, muteAudio } = useMediaAudio()
  const activeIndex = Math.min(overrideIndex ?? centeredIndex, Math.max(pipeline.length - 1, 0))
  const activeProject = projects[activeIndex]
  const activeAudioId = activeProject ? `pipeline-${activeProject.id ?? activeProject.order}` : null

  useEffect(() => {
    const rows = rowRefs.current.filter((row): row is HTMLDivElement => Boolean(row))
    if (!rows.length) return
    const observer = new IntersectionObserver((entries) => {
      const entering = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
      if (!entering) return
      const next = Number((entering.target as HTMLElement).dataset.index)
      if (!Number.isFinite(next)) return
      setCenteredIndex(next)
      setOverrideIndex(null)
    }, { rootMargin: '-42% 0px -42% 0px', threshold: 0 })
    rows.forEach((row) => observer.observe(row))
    return () => observer.disconnect()
  }, [pipeline.length])

  // Swapping the active pill pauses the previous clip and re-mutes it.
  useEffect(() => {
    if (!activeAudioId) return
    return () => muteAudio(activeAudioId)
  }, [activeAudioId, muteAudio])

  return (
    <section className="process-section" id="process" data-nav-section="process" data-header-theme="dark">
      <div className="mx-auto w-full max-w-[1920px] px-[clamp(1.25rem,4vw,5.5rem)]">
        <div className="process-heading-row">
          <p className="section-eyebrow font-mono">[ THE PRODUCTION SYSTEM ]</p>
          <p className="process-heading-note font-mono">FROM FIRST HOOK<br />TO FINAL MASTER</p>
        </div>
        <h2 className="process-headline">
          HOW THE MAGIC<br />
          <span className="process-headline-second"><Starburst /> GETS MADE</span>
        </h2>
        <div className="pipeline-list" aria-label="Four-step AI-native production pipeline">
          {pipeline.map((step, index) => {
            const active = activeIndex === index
            const videoProject = projects[index]
            const audioId = videoProject ? `pipeline-${videoProject.id ?? videoProject.order}` : null
            return (
              <div
                className={`pipeline-row${active ? ' is-active' : ''}`}
                key={step.title}
                ref={(node) => { rowRefs.current[index] = node }}
                data-index={index}
                onPointerEnter={() => setOverrideIndex(index)}
                onPointerLeave={() => setOverrideIndex((current) => (current === index ? null : current))}
              >
                {active && videoProject && (
                  <motion.span
                    className="pipeline-video-clip"
                    aria-hidden="true"
                    initial={{ clipPath: 'inset(0 100% 0 0 round 999px)' }}
                    animate={{ clipPath: 'inset(0 0% 0 0 round 999px)' }}
                    transition={{ duration: 0.85, ease: [0.25, 1, 0.3, 1] }}
                  >
                    <AutoplayVideo
                      project={videoProject}
                      playing={active}
                      unmuted={Boolean(audioId) && activeUnmutedId === audioId}
                      className="pipeline-video"
                      preload="none"
                      cover
                    />
                    <span className="pipeline-video-tint" />
                  </motion.span>
                )}
                <button
                  type="button"
                  className="pipeline-hit"
                  aria-haspopup="dialog"
                  aria-label={`Play behind-the-scenes film: ${step.title}`}
                  onFocus={() => setOverrideIndex(index)}
                  onBlur={() => setOverrideIndex((current) => (current === index ? null : current))}
                  onClick={() => {
                    setOverrideIndex(index)
                    if (videoProject) openProject(videoProject, projects)
                  }}
                />
                <span className="pipeline-index font-mono">{active ? `[ ${String(index + 1).padStart(2, '0')} ]` : String(index + 1).padStart(2, '0')}</span>
                <span className="pipeline-title">{step.title}</span>
                <span className="pipeline-description">
                  {step.description}
                  {active && videoProject && (
                    <span className="pipeline-watch font-mono">
                      WATCH BTS FILM <ArrowUpRight size={11} aria-hidden="true" />
                    </span>
                  )}
                </span>
                {!active && <ArrowUpRight className="pipeline-arrow" size={20} aria-hidden="true" />}
                {active && videoProject && audioId && <MuteToggle id={audioId} className="pipeline-mute" />}
              </div>
            )
          })}
        </div>
        <a className="rates-jump" href="#rates"><span>See What It Costs</span><ArrowDown size={15} aria-hidden="true" /></a>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* 6. Engagement rates — 3D rise + studio stack marquee                */
/* ------------------------------------------------------------------ */

function EngagementRatesGrid({ rates, studioStack, onSelect }: { rates: RatePlan[]; studioStack: string[]; onSelect: (type: RatePlan['engagementType']) => void }) {
  const sectionRef = useRef<HTMLElement>(null)
  const { scrollYProgress: reveal } = useScroll({ target: sectionRef, offset: ['start end', 'start 0.5'] })
  const scale = useTransform(reveal, [0, 1], [0.95, 1])
  const borderRadius = useTransform(reveal, [0, 1], ['40px', '0px'])

  return (
    <motion.section
      ref={sectionRef}
      style={{ scale, borderRadius }}
      className="rates-section curtain-section"
      id="rates"
      data-nav-section="rates"
      data-header-theme="light"
    >
      <div className="mx-auto w-full max-w-[1920px] px-[clamp(1.25rem,4vw,5.5rem)]">
        <div className="rates-brands">
          <BrandLogoWall tone="on-light" layout="grid" label="[ BRANDS & STUDIOS ]" />
        </div>
        <div className="rates-heading-row">
          <div>
            <p className="section-eyebrow font-mono">[ ENGAGEMENT MODELS ]</p>
            <h2>THREE WAYS TO STEAL MY CALENDAR.</h2>
          </div>
          <span className="invoicing-pill font-mono">INR / USD International Invoicing · Zero Agency Bloat</span>
        </div>
        <div className="rate-cards">
          {rates.map((rate, index) => (
            <motion.article
              className={`rate-card sheen${rate.featured ? ' is-featured' : ''}`}
              key={rate.title}
              onPointerMove={trackSheen}
              initial={{ opacity: 0, y: 50, rotateX: 10 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.75, ease: [0.2, 0.8, 0.2, 1], delay: index * 0.12 }}
              whileHover={{ y: -6 }}
              style={{ transformPerspective: 1100 }}
            >
              <div className="rate-card-top">
                <span className="rate-number font-mono">{String(index + 1).padStart(2, '0')}</span>
                <span className="rate-badge font-mono">{rate.badge}</span>
              </div>
              <h3>{rate.title}</h3>
              <p className="rate-price">{rate.price}</p>
              <ul>{rate.details.map((detail) => <li key={detail}>{detail}</li>)}</ul>
              <button className="rate-cta" type="button" onClick={() => onSelect(rate.engagementType)}>{rate.cta}</button>
            </motion.article>
          ))}
        </div>
        <div className="studio-stack">
          <span className="studio-stack-label font-mono">STUDIO STACK</span>
          <div className="studio-marquee" role="group" aria-label="Studio stack tools">
            <div className="studio-marquee-track">
              {[0, 1].map((copy) => (
                <div className="studio-marquee-group" key={copy} aria-hidden={copy === 1 ? 'true' : undefined}>
                  {studioStack.map((tool) => <span className="studio-pill" key={`${copy}-${tool}`}>{tool}</span>)}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  )
}

/* ------------------------------------------------------------------ */
/* 7. Contact — ambient curtain + Apple glass brief                    */
/* ------------------------------------------------------------------ */

function ContactFooter({ selectedType }: { selectedType: RatePlan['engagementType'] | '' }) {
  const sectionRef = useRef<HTMLElement>(null)
  const { scrollYProgress: reveal } = useScroll({ target: sectionRef, offset: ['start end', 'start 0.55'] })
  const { scrollYProgress: drift } = useScroll({ target: sectionRef, offset: ['start end', 'end start'] })
  const curtainScale = useTransform(reveal, [0, 1], [0.95, 1])
  const curtainRadius = useTransform(reveal, [0, 1], ['40px', '0px'])
  const contentY = useTransform(reveal, [0, 1], [64, 0])
  const contentOpacity = useTransform(reveal, [0, 1], [0.5, 1])
  const glowY = useTransform(drift, [0, 1], [90, -80])
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  const [engagementType, setEngagementType] = useState<RatePlan['engagementType'] | ''>(selectedType)
  const [name, setName] = useState('')
  const [company, setCompany] = useState('')
  const [budget, setBudget] = useState('')
  const [details, setDetails] = useState('')
  const [toast, setToast] = useState('')

  const brief = `Name: ${name || '—'}\nCompany / Agency: ${company || '—'}\nEngagement Type: ${engagementType || '—'}\nBudget Range: ${budget || '—'}\n\nProject or Role Details:\n${details || '—'}`
  const sendInquiry = () => {
    const subject = encodeURIComponent(`Project inquiry${engagementType ? ` — ${engagementType}` : ''}`)
    window.location.href = `mailto:${contact.email}?subject=${subject}&body=${encodeURIComponent(brief)}`
  }
  const copyBrief = async () => {
    try {
      await navigator.clipboard.writeText(brief)
      setToast('Brief copied to clipboard')
    } catch {
      setToast('Clipboard access is unavailable in this browser')
    }
    window.setTimeout(() => setToast(''), 2800)
  }

  return (
    <motion.section
      ref={sectionRef}
      className="contact-section curtain-section"
      style={{ scale: curtainScale, borderRadius: curtainRadius }}
      id="contact"
      data-nav-section="contact"
      data-header-theme="dark"
    >
      <motion.div className="contact-glow" aria-hidden="true" style={{ y: glowY }} />
      <motion.div className="contact-parallax" style={{ y: contentY, opacity: contentOpacity }}>
        <div className="mx-auto w-full max-w-[1920px] px-[clamp(1.25rem,4vw,5.5rem)]">
          <p className="section-eyebrow font-mono">[START A PROJECT]</p>
          <h2>{"Your competitors are still booking a studio. Let's ship yours this week."}</h2>
          <div className="contact-grid">
            <div className="contact-copy">
              <a className="contact-email" href={`mailto:${contact.email}`}>{contact.email}<ArrowUpRight size={24} aria-hidden="true" /></a>
              <p className="contact-reply">{contact.typicalReplyTime}</p>
              <a className="archive-link" href={contact.driveLink} target="_blank" rel="noreferrer">Raid the Raw Drive Archive<ArrowUpRight size={16} aria-hidden="true" /></a>
            </div>
            <form className="inquiry-card sheen" onPointerMove={trackSheen} onSubmit={(event) => { event.preventDefault(); sendInquiry() }}>
              <div className="inquiry-fields">
                <label className="field-label">Your Name<input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Name" /></label>
                <label className="field-label">Company / Agency<input autoComplete="organization" value={company} onChange={(event) => setCompany(event.target.value)} placeholder="Studio or brand" /></label>
                <label className="field-label">Engagement Type
                  <select value={engagementType} onChange={(event) => setEngagementType(event.target.value as RatePlan['engagementType'] | '')}>
                    <option value="">Select an engagement</option>
                    {engagementOptions.map((option) => <option key={option} value={option}>{option}</option>)}
                  </select>
                </label>
                <label className="field-label">Budget Range
                  <select value={budget} onChange={(event) => setBudget(event.target.value)}>
                    <option value="">Select a range</option>
                    {budgetOptions.map((option) => <option key={option}>{option}</option>)}
                  </select>
                </label>
                <label className="field-label field-details">Project or Role Details<textarea value={details} onChange={(event) => setDetails(event.target.value)} placeholder="A few details about what you have in mind..." rows={4} /></label>
              </div>
              <div className="inquiry-actions">
                <Magnetic maxOffset={20}>
                  <button className="send-inquiry" type="submit">Send Brief &amp; Roll Camera <ArrowRight size={15} aria-hidden="true" /></button>
                </Magnetic>
                <Magnetic maxOffset={20}>
                  <button className="copy-brief" type="button" onClick={copyBrief}><Copy size={15} aria-hidden="true" />Copy Brief to Clipboard</button>
                </Magnetic>
              </div>
            </form>
          </div>
          <div className="contact-bottom">
            <span>© 2026 PERRY AI — PRASHANT MARAVI</span>
            <a href="#home">BACK TO TOP<ArrowUp size={14} aria-hidden="true" /></a>
          </div>
        </div>
      </motion.div>
      {mounted && createPortal(
        <div className={`copy-toast${toast ? ' is-visible' : ''}${toast.startsWith('Clipboard') ? ' is-error' : ''}`} role="status" aria-live="polite">
          {toast.startsWith('Brief copied') ? <Check size={16} aria-hidden="true" /> : null}
          {toast}
        </div>,
        document.body,
      )}
    </motion.section>
  )
}

export function PortfolioBottom({ pipeline, rates, studioStack, serviceProjects }: PortfolioBottomProps) {
  const [selectedType, setSelectedType] = useState<RatePlan['engagementType'] | ''>('')
  const lenis = useLenis()
  const chooseRate = (type: RatePlan['engagementType']) => {
    setSelectedType(type)
    const target = document.getElementById('contact')
    if (!target) return
    if (lenis) lenis.scrollTo(target, { offset: -24 })
    else target.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <>
      <ServicesVideoPills pipeline={pipeline} projects={serviceProjects} />
      <EngagementRatesGrid rates={rates} studioStack={studioStack} onSelect={chooseRate} />
      <ContactFooter key={selectedType} selectedType={selectedType} />
    </>
  )
}
