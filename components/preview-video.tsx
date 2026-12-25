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
  preload = 'metadata',
}: {
  project: PortfolioProject
  active?: boolean
  className?: string
  preload?: 'metadata' | 'none' | 'auto'
}) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const isYouTube = isYouTubeProject(project)
  useInViewVideo(videoRef, active && !isYouTube)

  if (isYouTube && project.youtubeId) {
    return <PosterImage project={project} className={className} />
  }

  return <video ref={videoRef} className={className} src={resolveVideoUrl(project)} muted loop playsInline preload={preload} aria-hidden="true" />
}

const youtubeEmbedSrc = (youtubeId: string) =>
  `https://www.youtube.com/embed/${youtubeId}?autoplay=1&mute=1&controls=0&modestbranding=1&rel=0&loop=1&playlist=${youtubeId}&playsinline=1&enablejsapi=1&disablekb=1&fs=0`

/**
 * Chromeless, autoplay-on-demand media surface. MP4 sources animate via the
 * `playing` prop; YouTube sources swap the poster for a controls-free iframe
 * and receive mute commands through the player postMessage API.
 */
export function AutoplayVideo({
  project,
  playing,
  unmuted = false,
  className = 'h-full w-full object-cover',
  preload = 'metadata',
  cover = false,
}: {
  project: PortfolioProject
  playing: boolean
  unmuted?: boolean
  className?: string
  preload?: 'metadata' | 'none' | 'auto'
  cover?: boolean
}) {
  const rootRef = useRef<HTMLSpanElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [inView, setInView] = useState(false)
  const isYouTube = isYouTubeProject(project) && Boolean(project.youtubeId)
  const shouldPlay = playing && inView

  useEffect(() => {
    const node = rootRef.current
    if (!node) return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.08 })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (isYouTube) return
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
  }, [isYouTube, shouldPlay, unmuted, project.id, project.order])

  useEffect(() => {
    if (!isYouTube || !shouldPlay) return
    const iframe = iframeRef.current
    iframe?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func: unmuted ? 'unMute' : 'mute', args: [] }), '*')
  }, [isYouTube, shouldPlay, unmuted])

  const syncYouTubeAudio = () => {
    const iframe = iframeRef.current
    iframe?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func: unmuted ? 'unMute' : 'mute', args: [] }), '*')
  }

  return (
    <span ref={rootRef} className={`autoplay-media${cover ? ' autoplay-cover' : ''}`}>
      {isYouTube && project.youtubeId ? (
        shouldPlay ? (
          <iframe
            ref={iframeRef}
            className={`${className} media-embed`}
            src={youtubeEmbedSrc(project.youtubeId)}
            title={`${project.title} preview`}
            allow="autoplay; encrypted-media; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
            tabIndex={-1}
            aria-hidden="true"
            onLoad={syncYouTubeAudio}
          />
        ) : (
          <PosterImage project={project} className={className} />
        )
      ) : (
        <video
          ref={videoRef}
          className={className}
          src={resolveVideoUrl(project)}
          muted={!unmuted}
          loop
          playsInline
          preload={preload}
          controls={false}
          disablePictureInPicture
          aria-hidden="true"
        />
      )}
    </span>
  )
}
