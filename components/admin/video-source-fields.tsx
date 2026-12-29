'use client'

import { ExternalLink, Film, PlaySquare } from 'lucide-react'
import { CDN_VIDEO_PREFIX, extractYouTubeId } from '@/lib/cms-schema'

export type VideoSourceValue = {
  sourceType: 'mp4' | 'youtube'
  videoUrl?: string
  youtubeId?: string
  posterUrl?: string
}

type VideoSourceFieldsProps = {
  value: VideoSourceValue
  onChange: (next: VideoSourceValue) => void
  idPrefix: string
}

export function VideoSourceFields({ value, onChange, idPrefix }: VideoSourceFieldsProps) {
  const isMp4 = value.sourceType === 'mp4'
  const ytThumb = !isMp4 && value.youtubeId
    ? `https://i.ytimg.com/vi/${encodeURIComponent(value.youtubeId)}/hqdefault.jpg`
    : undefined

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-paper/60">
          Source
        </span>
        <button
          type="button"
          onClick={() => onChange({ ...value, sourceType: 'mp4' })}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[11px] transition ${
            isMp4
              ? 'border-gold bg-gold text-ink font-semibold'
              : 'border-paper/20 bg-paper/5 text-paper/75 hover:border-paper/40'
          }`}
        >
          <Film className="size-3.5" /> CDN MP4
        </button>
        <button
          type="button"
          onClick={() => onChange({ ...value, sourceType: 'youtube' })}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[11px] transition ${
            !isMp4
              ? 'border-gold bg-gold text-ink font-semibold'
              : 'border-paper/20 bg-paper/5 text-paper/75 hover:border-paper/40'
          }`}
        >
          <PlaySquare className="size-3.5" /> YouTube
        </button>
      </div>

      {isMp4 ? (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor={`${idPrefix}-video-url`}
              className="font-mono text-[10px] uppercase tracking-[0.12em] text-paper/70"
            >
              Direct CDN MP4 URL
            </label>
            <button
              type="button"
              onClick={() => {
                if (!value.videoUrl) onChange({ ...value, videoUrl: CDN_VIDEO_PREFIX })
              }}
              className="font-mono text-[10px] text-gold hover:underline"
            >
              Insert Worker CDN prefix
            </button>
          </div>
          <input
            id={`${idPrefix}-video-url`}
            type="url"
            placeholder={`${CDN_VIDEO_PREFIX}my-video.mp4`}
            value={value.videoUrl ?? ''}
            onChange={(event) => onChange({ ...value, videoUrl: event.target.value })}
            className="w-full rounded-xl border border-paper/15 bg-deep/70 px-3.5 py-2.5 text-sm text-paper placeholder:text-paper/35 focus:border-gold focus:outline-none"
          />
          {value.videoUrl && (
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={value.videoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-mono text-[11px] text-gold hover:underline"
              >
                Test CDN link <ExternalLink className="size-3" />
              </a>
              <span className="font-mono text-[10px] text-paper/45">
                Tip: use `perry-media.stealthgrowthin.workers.dev/videos/...` for edge-cached HTTP 206 streaming.
              </span>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          <label
            htmlFor={`${idPrefix}-youtube-id`}
            className="font-mono text-[10px] uppercase tracking-[0.12em] text-paper/70"
          >
            YouTube URL or Video ID
          </label>
          <input
            id={`${idPrefix}-youtube-id`}
            type="text"
            placeholder="https://www.youtube.com/watch?v=... or QvlVdXaHNXs"
            value={value.youtubeId ?? ''}
            onChange={(event) =>
              onChange({ ...value, youtubeId: extractYouTubeId(event.target.value) })
            }
            className="w-full rounded-xl border border-paper/15 bg-deep/70 px-3.5 py-2.5 font-mono text-sm text-paper placeholder:text-paper/35 focus:border-gold focus:outline-none"
          />
          {ytThumb && (
            <div className="flex items-center gap-3 pt-1">
              <img
                src={ytThumb}
                alt="YouTube thumbnail preview"
                className="h-14 w-24 rounded-lg border border-paper/15 object-cover"
              />
              <a
                href={`https://www.youtube.com/watch?v=${encodeURIComponent(value.youtubeId ?? '')}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-mono text-[11px] text-gold hover:underline"
              >
                Open on YouTube <ExternalLink className="size-3" />
              </a>
            </div>
          )}
        </div>
      )}

      <div className="space-y-2">
        <label
          htmlFor={`${idPrefix}-poster-url`}
          className="font-mono text-[10px] uppercase tracking-[0.12em] text-paper/70"
        >
          Poster / Thumbnail URL (optional)
        </label>
        <input
          id={`${idPrefix}-poster-url`}
          type="url"
          placeholder="https://... (optional still shown before playback)"
          value={value.posterUrl ?? ''}
          onChange={(event) =>
            onChange({ ...value, posterUrl: event.target.value.trim() ? event.target.value : undefined })
          }
          className="w-full rounded-xl border border-paper/15 bg-deep/70 px-3.5 py-2.5 text-sm text-paper placeholder:text-paper/35 focus:border-gold focus:outline-none"
        />
      </div>
    </div>
  )
}
