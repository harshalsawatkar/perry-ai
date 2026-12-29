'use client'

import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'
import { CDN_VIDEO_PREFIX, type CmsPipelineStep } from '@/lib/cms-schema'
import { VideoSourceFields } from '@/components/admin/video-source-fields'

type PipelineManagerProps = {
  pipeline: CmsPipelineStep[]
  onChange: (next: CmsPipelineStep[]) => void
}

function swapSteps(list: CmsPipelineStep[], from: number, to: number): CmsPipelineStep[] {
  if (to < 0 || to >= list.length || from === to) return list
  const copy = [...list]
  const [item] = copy.splice(from, 1)
  if (!item) return list
  copy.splice(to, 0, item)
  return copy
}

export function PipelineManager({ pipeline, onChange }: PipelineManagerProps) {
  const updateStep = (index: number, patch: Partial<CmsPipelineStep>) => {
    const next = [...pipeline]
    const current = next[index]
    if (!current) return
    next[index] = { ...current, ...patch }
    onChange(next)
  }

  const addStep = () => {
    onChange([
      ...pipeline,
      {
        title: 'NEW PROCESS STEP',
        description: 'Describe what happens in this phase.',
        bts: {
          sourceType: 'mp4',
          videoUrl: CDN_VIDEO_PREFIX,
          title: 'BTS Clip',
          subtitle: 'Behind the scenes',
          tag: 'BTS',
        },
      },
    ])
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[11px] text-paper/65">
          Edit and reorder the Process section steps and their BTS videos (supports CDN MP4 or YouTube).
        </p>
        <button
          type="button"
          onClick={addStep}
          className="inline-flex items-center gap-1.5 rounded-full bg-gold px-4 py-2 font-mono text-[11px] font-semibold text-ink hover:opacity-90"
        >
          <Plus className="size-3.5" /> Add Step
        </button>
      </div>

      {pipeline.map((step, index) => {
        const bts = step.bts ?? {
          sourceType: 'youtube' as const,
          title: step.title,
          subtitle: 'Behind the scenes',
          tag: 'BTS',
        }
        return (
          <div
            key={`step-${index}`}
            className="space-y-4 rounded-2xl border border-paper/12 bg-elevated/25 p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-xs uppercase tracking-[0.12em] text-gold">
                Step {String(index + 1).padStart(2, '0')}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onChange(swapSteps(pipeline, index, index - 1))}
                  disabled={index === 0}
                  aria-label="Move step up"
                  className="rounded-lg border border-paper/15 p-1.5 text-paper/75 hover:border-gold disabled:opacity-30"
                >
                  <ArrowUp className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onChange(swapSteps(pipeline, index, index + 1))}
                  disabled={index === pipeline.length - 1}
                  aria-label="Move step down"
                  className="rounded-lg border border-paper/15 p-1.5 text-paper/75 hover:border-gold disabled:opacity-30"
                >
                  <ArrowDown className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onChange(pipeline.filter((_, i) => i !== index))}
                  disabled={pipeline.length <= 1}
                  aria-label="Delete step"
                  className="rounded-lg border border-paper/15 p-1.5 text-red-300/80 hover:border-red-400 disabled:opacity-30"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1">
                <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-paper/65">Step Title</span>
                <input
                  value={step.title}
                  onChange={(e) => updateStep(index, { title: e.target.value })}
                  className="w-full rounded-xl border border-paper/15 bg-deep/70 px-3 py-2 text-sm text-paper focus:border-gold focus:outline-none"
                />
              </label>
              <label className="space-y-1">
                <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-paper/65">Description</span>
                <input
                  value={step.description}
                  onChange={(e) => updateStep(index, { description: e.target.value })}
                  className="w-full rounded-xl border border-paper/15 bg-deep/70 px-3 py-2 text-sm text-paper focus:border-gold focus:outline-none"
                />
              </label>
            </div>

            <div className="space-y-3 rounded-xl border border-paper/10 bg-deep/45 p-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-paper/60">
                Behind-the-Scenes Video
              </p>
              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  value={bts.title}
                  onChange={(e) => updateStep(index, { bts: { ...bts, title: e.target.value } })}
                  placeholder="BTS Title"
                  className="rounded-xl border border-paper/15 bg-deep/70 px-3 py-2 text-sm text-paper focus:border-gold focus:outline-none"
                />
                <input
                  value={bts.subtitle}
                  onChange={(e) => updateStep(index, { bts: { ...bts, subtitle: e.target.value } })}
                  placeholder="BTS Subtitle"
                  className="rounded-xl border border-paper/15 bg-deep/70 px-3 py-2 text-sm text-paper focus:border-gold focus:outline-none"
                />
                <input
                  value={bts.tag}
                  onChange={(e) => updateStep(index, { bts: { ...bts, tag: e.target.value } })}
                  placeholder="BTS Tag"
                  className="rounded-xl border border-paper/15 bg-deep/70 px-3 py-2 text-sm text-paper focus:border-gold focus:outline-none"
                />
              </div>
              <VideoSourceFields
                idPrefix={`bts-${index}`}
                value={{
                  sourceType: bts.sourceType ?? 'youtube',
                  videoUrl: bts.videoUrl,
                  youtubeId: bts.youtubeId,
                  posterUrl: bts.posterUrl,
                }}
                onChange={(src) => updateStep(index, { bts: { ...bts, ...src } })}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}
