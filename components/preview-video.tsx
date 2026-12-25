'use client'

import { useEffect, useRef, useState } from 'react'
import { isYouTubeProject, projectPosterUrl, resolveVideoUrl, youtubePosterUrl, type PortfolioProject } from '@/lib/portfolio-data'

export function useInViewVideo(videoRef: React.RefObject<HTMLVideoElement | null>, active = true, threshold = 0.15) {
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    if (!active) {
      video.pause()
      return
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => undefined)
      else video.pause()
    }, { threshold })
    observer.observe(video)
    return () => observer.disconnect()
  }, [videoRef, active, threshold])
}

export function PosterImage({ project, className = 'h-full w-full object-cover' }: { project: PortfolioProject; className?: string }) {
  const [posterFailed, setPosterFailed] = useState(false)
  const fallback = project.youtubeId ? youtubePosterUrl(project.youtubeId, 'hq') : project.posterUrl
  const src = posterFailed ? fallback : (projectPosterUrl(project) ?? fallback)
  if (!src) return null

  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
      draggable={false}
      className={`${className} preview-poster`}
      onError={() => { if (!posterFailed) setPosterFailed(true) }}
      onLoad={(event) => {
        // YouTube serves a 120px grey placeholder (still HTTP 200/404-with-body)
        // when maxresdefault is missing, so decode size is the reliable signal.
        const image = event.currentTarget
        if (!posterFailed && image.naturalWidth <= 120) setPosterFailed(true)
      }}
    />
  )
}

export function PreviewVideo({
  project,
  active = true,
  className = 'h-full w-full object-cover',
  preload = 'none',
}: {
  project: PortfolioProject
  active?: boolean
  className?: string
  preload?: 'metadata' | 'none' | 'auto'
}) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [nearView, setNearView] = useState(false)
  const [ready, setReady] = useState(false)
  const isYouTube = isYouTubeProject(project)
  const videoUrl = isYouTube ? '' : resolveVideoUrl(project)

  useEffect(() => {
    setReady(false)
  }, [videoUrl])

  useEffect(() => {
    if (isYouTube) return
    const node = videoRef.current
    if (!node) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setNearView(true)
      },
      { rootMargin: '250px 0px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [isYouTube])

  useInViewVideo(videoRef, active && nearView && !isYouTube)

  if (isYouTube && project.youtubeId) {
    return <PosterImage project={project} className={className} />
  }

  const shouldAttachSrc = active && nearView

  return (
    <video
      ref={videoRef}
      className={`${className} media-fade${ready ? ' is-ready' : ''}`}
      src={shouldAttachSrc ? videoUrl : undefined}
      muted
      loop
      playsInline
      preload={shouldAttachSrc ? preload : 'none'}
      onLoadedData={() => setReady(true)}
      onCanPlay={() => setReady(true)}
      aria-hidden="true"
    />
  )
}

const youtubeEmbedSrc = (youtubeId: string) =>
  `https://www.youtube.com/embed/${youtubeId}?autoplay=1&mute=1&controls=0&modestbranding=1&rel=0&loop=1&playlist=${youtubeId}&playsinline=1&enablejsapi=1&disablekb=1&fs=0`

/**
 * Chromeless, autoplay-on-demand media surface.
 * - Keeps PosterImage mounted underneath YouTube iframes so hover/load never flashes blank.
 * - Only attaches MP4 `src` when near the viewport (or `priority`), preventing dozens of
 *   simultaneous connections from starving the Hero video or timing out r2.dev.
 */
export function AutoplayVideo({
  project,
  playing,
  unmuted = false,
  className = 'h-full w-full object-cover',
  preload = 'none',
  cover = false,
  priority = false,
}: {
  project: PortfolioProject
  playing: boolean
  unmuted?: boolean
  className?: string
  preload?: 'metadata' | 'none' | 'auto'
  cover?: boolean
  priority?: boolean
}) {
  const rootRef = useRef<HTMLSpanElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [inView, setInView] = useState(priority)
  const [nearView, setNearView] = useState(priority)
  const [videoReady, setVideoReady] = useState(false)
  const [iframeReady, setIframeReady] = useState(false)
  const isYouTube = isYouTubeProject(project) && Boolean(project.youtubeId)
  const videoUrl = isYouTube ? '' : resolveVideoUrl(project)
  const shouldPlay = playing && (priority || inView)
  const shouldAttachSrc = priority || nearView || shouldPlay

  useEffect(() => {
    setVideoReady(false)
  }, [videoUrl])

  useEffect(() => {
    if (!shouldPlay) setIframeReady(false)
  }, [project.youtubeId, shouldPlay])

  useEffect(() => {
    const node = rootRef.current
    if (!node) return
    const viewObserver = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.08 })
    const nearObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setNearView(true)
      },
      { rootMargin: '350px 0px' },
    )
    viewObserver.observe(node)
    nearObserver.observe(node)
    return () => {
      viewObserver.disconnect()
      nearObserver.disconnect()
    }
  }, [])

  useEffect(() => {
    if (isYouTube || !shouldAttachSrc) return
    const video = videoRef.current
    if (!video) return
    video.muted = !unmuted
    if (!shouldPlay) {
      video.pause()
      return
    }
    const attempt = video.play()
    if (!attempt) return
    attempt.catch(() => {
      // Unmuted playback can be refused by autoplay policies; fall back to muted so the card never freezes.
      if (!unmuted) return
      video.muted = true
      video.play().catch(() => undefined)
    })
  }, [isYouTube, shouldAttachSrc, shouldPlay, unmuted, videoUrl])

  useEffect(() => {
    if (!isYouTube || !shouldPlay) return
    const iframe = iframeRef.current
    iframe?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func: unmuted ? 'unMute' : 'mute', args: [] }), '*')
  }, [isYouTube, shouldPlay, unmuted])

  const syncYouTubeAudio = () => {
    setIframeReady(true)
    const iframe = iframeRef.current
    iframe?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func: unmuted ? 'unMute' : 'mute', args: [] }), '*')
  }

  return (
    <span ref={rootRef} className={`autoplay-media${cover ? ' autoplay-cover' : ''}`}>
      {isYouTube && project.youtubeId ? (
        <>
          <PosterImage project={project} className={className} />
          {shouldPlay && (
            <iframe
              ref={iframeRef}
              className={`${className} media-embed media-fade${iframeReady ? ' is-ready' : ''}`}
              src={youtubeEmbedSrc(project.youtubeId)}
              title={`${project.title} preview`}
              allow="autoplay; encrypted-media; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
              tabIndex={-1}
              aria-hidden="true"
              onLoad={syncYouTubeAudio}
            />
          )}
        </>
      ) : (
        <>
          {project.posterUrl && <PosterImage project={project} className={className} />}
          <video
            ref={videoRef}
            className={`${className} media-fade${videoReady ? ' is-ready' : ''}`}
            src={shouldAttachSrc ? videoUrl : undefined}
            muted={!unmuted}
            loop
            playsInline
            autoPlay={priority && shouldPlay}
            preload={priority ? 'auto' : shouldAttachSrc ? preload : 'none'}
            controls={false}
            disablePictureInPicture
            onLoadedData={() => setVideoReady(true)}
            onCanPlay={() => setVideoReady(true)}
            aria-hidden="true"
          />
        </>
      )}
    </span>
  )
}
