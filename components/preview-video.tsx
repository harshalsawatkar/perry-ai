'use client'

import { useEffect, useRef, useState, type RefObject } from 'react'
import { isYouTubeProject, projectPosterUrl, resolveVideoUrl, youtubePosterUrl, type PortfolioProject } from '@/lib/portfolio-data'

type NetworkInformationLike = EventTarget & {
  saveData?: boolean
  effectiveType?: string
}

type NavigatorWithConnection = Navigator & {
  connection?: NetworkInformationLike
  mozConnection?: NetworkInformationLike
  webkitConnection?: NetworkInformationLike
}

function getNetworkConnection(): NetworkInformationLike | undefined {
  if (typeof navigator === 'undefined') return undefined
  const nav = navigator as NavigatorWithConnection
  return nav.connection ?? nav.mozConnection ?? nav.webkitConnection
}

function isSlowOrSaveDataConnection(connection: NetworkInformationLike | undefined): boolean {
  if (!connection) return false
  if (connection.saveData === true) return true
  return connection.effectiveType === 'slow-2g' || connection.effectiveType === '2g'
}

/**
 * Hydration-safe hook that reports whether the browser requests reduced data
 * usage or is currently on a very slow cellular link (slow-2g / 2g).
 */
export function useSlowOrSaveData(): boolean {
  const [constrained, setConstrained] = useState(false)

  useEffect(() => {
    const connection = getNetworkConnection()
    if (!connection) return
    const sync = () => setConstrained(isSlowOrSaveDataConnection(connection))
    sync()
    connection.addEventListener('change', sync)
    return () => connection.removeEventListener('change', sync)
  }, [])

  return constrained
}

const YOUTUBE_NOCOOKIE_ORIGIN = 'https://www.youtube-nocookie.com'

export function buildYouTubeNoCookieEmbedUrl(
  youtubeId: string,
  options?: {
    autoplay?: boolean
    muted?: boolean
    controls?: boolean
    loop?: boolean
    playsInline?: boolean
    enableJsApi?: boolean
    disableKeyboard?: boolean
    allowFullscreen?: boolean
  },
): string {
  const params = new URLSearchParams({
    rel: '0',
    modestbranding: '1',
    iv_load_policy: '3',
  })
  if (options?.autoplay) params.set('autoplay', '1')
  if (options?.muted) params.set('mute', '1')
  if (options?.controls === false) params.set('controls', '0')
  if (options?.loop) {
    params.set('loop', '1')
    params.set('playlist', youtubeId)
  }
  if (options?.playsInline) params.set('playsinline', '1')
  if (options?.enableJsApi) params.set('enablejsapi', '1')
  if (options?.disableKeyboard) params.set('disablekb', '1')
  if (options?.allowFullscreen === false) params.set('fs', '0')
  return `${YOUTUBE_NOCOOKIE_ORIGIN}/embed/${encodeURIComponent(youtubeId)}?${params.toString()}`
}

export function useInViewVideo(videoRef: RefObject<HTMLVideoElement | null>, active = true, threshold = 0.15) {
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    if (!active) {
      video.pause()
      return
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        video.play().catch(() => {
          // Autoplay may be blocked by browser policy or data-saver mode.
        })
      } else {
        video.pause()
      }
    }, { threshold })
    observer.observe(video)
    return () => observer.disconnect()
  }, [videoRef, active, threshold])
}

export function PosterImage({
  project,
  className = 'h-full w-full object-cover',
  priority = false,
}: {
  project: PortfolioProject
  className?: string
  priority?: boolean
}) {
  const [posterFailed, setPosterFailed] = useState(false)
  const fallback = project.youtubeId ? youtubePosterUrl(project.youtubeId, 'hq') : project.posterUrl
  const primary = projectPosterUrl(project) ?? fallback
  const src = posterFailed ? fallback : primary

  useEffect(() => {
    setPosterFailed(false)
  }, [project.youtubeId, project.posterUrl])

  if (!src) return null

  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      fetchPriority={priority ? 'high' : 'auto'}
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
  const constrained = useSlowOrSaveData()
  const isYouTube = isYouTubeProject(project)
  const videoUrl = isYouTube ? '' : resolveVideoUrl(project)
  const shouldAttachSrc = active && nearView && Boolean(videoUrl)

  useEffect(() => {
    setReady(false)
  }, [videoUrl, shouldAttachSrc])

  useEffect(() => {
    if (isYouTube || !active) {
      setNearView(false)
      return
    }
    const node = videoRef.current
    if (!node) return
    const observer = new IntersectionObserver(
      ([entry]) => setNearView(entry.isIntersecting),
      { rootMargin: constrained ? '0px 0px' : '120px 240px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [isYouTube, active, constrained])

  useInViewVideo(videoRef, shouldAttachSrc && !isYouTube, constrained ? 0.35 : 0.15)

  if (isYouTube && project.youtubeId) {
    return <PosterImage project={project} className={className} />
  }

  const effectivePreload = !shouldAttachSrc ? 'none' : constrained ? 'none' : preload

  return (
    <video
      ref={videoRef}
      className={`${className} media-fade${ready ? ' is-ready' : ''}`}
      src={shouldAttachSrc ? videoUrl : undefined}
      muted
      loop
      playsInline
      preload={effectivePreload}
      onLoadedData={() => setReady(true)}
      onCanPlay={() => setReady(true)}
      aria-hidden="true"
    />
  )
}

/**
 * Chromeless, autoplay-on-demand media surface.
 * - Uses privacy-enhanced youtube-nocookie.com embeds only while active & in view.
 * - Keeps PosterImage mounted underneath YouTube iframes so hover/load never flashes blank.
 * - Only attaches MP4 `src` for active/priority cards (plus near-viewport prefetch only when
 *   `allowPrefetch` is true and the user is not on save-data / slow-2g / 2g).
 */
export function AutoplayVideo({
  project,
  playing,
  unmuted = false,
  className = 'h-full w-full object-cover',
  preload = 'none',
  cover = false,
  priority = false,
  allowPrefetch = true,
}: {
  project: PortfolioProject
  playing: boolean
  unmuted?: boolean
  className?: string
  preload?: 'metadata' | 'none' | 'auto'
  cover?: boolean
  priority?: boolean
  allowPrefetch?: boolean
}) {
  const rootRef = useRef<HTMLSpanElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [inView, setInView] = useState(priority)
  const [nearView, setNearView] = useState(priority)
  const [videoReady, setVideoReady] = useState(false)
  const [iframeReady, setIframeReady] = useState(false)
  const constrained = useSlowOrSaveData()
  const isYouTube = isYouTubeProject(project) && Boolean(project.youtubeId)
  const videoUrl = isYouTube ? '' : resolveVideoUrl(project)
  const shouldPlay = playing && (priority || inView)
  const shouldPrefetch = allowPrefetch && !constrained && nearView
  const shouldAttachSrc = !isYouTube && Boolean(videoUrl) && (priority || shouldPlay || shouldPrefetch)

  useEffect(() => {
    setVideoReady(false)
  }, [videoUrl, shouldAttachSrc])

  useEffect(() => {
    if (!shouldPlay) setIframeReady(false)
  }, [project.youtubeId, shouldPlay])

  useEffect(() => {
    const node = rootRef.current
    if (!node) return
    const viewObserver = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.08 })
    const nearObserver = new IntersectionObserver(
      ([entry]) => setNearView(entry.isIntersecting),
      { rootMargin: constrained ? '0px 0px' : '350px 0px' },
    )
    viewObserver.observe(node)
    nearObserver.observe(node)
    return () => {
      viewObserver.disconnect()
      nearObserver.disconnect()
    }
  }, [constrained])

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
      video.play().catch(() => {
        // Ignore secondary autoplay rejection when user interaction is required.
      })
    })
  }, [isYouTube, shouldAttachSrc, shouldPlay, unmuted, videoUrl])

  useEffect(() => {
    if (!isYouTube || !shouldPlay) return
    const iframe = iframeRef.current
    iframe?.contentWindow?.postMessage(
      JSON.stringify({ event: 'command', func: unmuted ? 'unMute' : 'mute', args: [] }),
      YOUTUBE_NOCOOKIE_ORIGIN,
    )
  }, [isYouTube, shouldPlay, unmuted])

  const syncYouTubeAudio = () => {
    setIframeReady(true)
    const iframe = iframeRef.current
    iframe?.contentWindow?.postMessage(
      JSON.stringify({ event: 'command', func: unmuted ? 'unMute' : 'mute', args: [] }),
      YOUTUBE_NOCOOKIE_ORIGIN,
    )
  }

  const effectivePreload = !shouldAttachSrc
    ? 'none'
    : priority
      ? 'auto'
      : constrained
        ? (shouldPlay ? 'metadata' : 'none')
        : shouldPlay
          ? 'auto'
          : (preload === 'auto' ? 'metadata' : preload)

  return (
    <span ref={rootRef} className={`autoplay-media${cover ? ' autoplay-cover' : ''}`}>
      {isYouTube && project.youtubeId ? (
        <>
          <PosterImage project={project} className={className} priority={priority} />
          {shouldPlay && (
            <iframe
              ref={iframeRef}
              className={`${className} media-embed media-fade${iframeReady ? ' is-ready' : ''}`}
              src={buildYouTubeNoCookieEmbedUrl(project.youtubeId, {
                autoplay: true,
                muted: true,
                controls: false,
                loop: true,
                playsInline: true,
                enableJsApi: true,
                disableKeyboard: true,
                allowFullscreen: false,
              })}
              title={`${project.title} preview`}
              loading={priority ? 'eager' : 'lazy'}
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
          {project.posterUrl && <PosterImage project={project} className={className} priority={priority} />}
          <video
            ref={videoRef}
            className={`${className} media-fade${videoReady ? ' is-ready' : ''}`}
            src={shouldAttachSrc ? videoUrl : undefined}
            muted={!unmuted}
            loop
            playsInline
            autoPlay={priority && shouldPlay}
            preload={effectivePreload}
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
