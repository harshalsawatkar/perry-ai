'use client'

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { Volume2, VolumeX } from 'lucide-react'

type MediaAudioContextValue = {
  activeUnmutedId: string | null
  toggleAudio: (id: string) => void
  muteAudio: (id: string) => void
}

const MediaAudioContext = createContext<MediaAudioContextValue>({
  activeUnmutedId: null,
  toggleAudio: () => undefined,
  muteAudio: () => undefined,
})

export function MediaAudioProvider({ children }: { children: ReactNode }) {
  const [activeUnmutedId, setActiveUnmutedId] = useState<string | null>(null)
  const toggleAudio = useCallback((id: string) => {
    setActiveUnmutedId((current) => (current === id ? null : id))
  }, [])
  const muteAudio = useCallback((id: string) => {
    setActiveUnmutedId((current) => (current === id ? null : current))
  }, [])
  const value = useMemo(() => ({ activeUnmutedId, toggleAudio, muteAudio }), [activeUnmutedId, toggleAudio, muteAudio])
  return <MediaAudioContext.Provider value={value}>{children}</MediaAudioContext.Provider>
}

export function useMediaAudio() {
  return useContext(MediaAudioContext)
}

export function MuteToggle({ id, className = '' }: { id: string; className?: string }) {
  const { activeUnmutedId, toggleAudio } = useMediaAudio()
  const unmuted = activeUnmutedId === id

  return (
    <button
      type="button"
      className={`media-mute${unmuted ? ' is-unmuted' : ''}${className ? ` ${className}` : ''}`}
      aria-label={unmuted ? 'Mute video sound' : 'Unmute video sound'}
      onClick={(event) => {
        event.stopPropagation()
        toggleAudio(id)
      }}
      onPointerDown={(event) => event.stopPropagation()}
      onKeyDown={(event) => event.stopPropagation()}
    >
      {unmuted ? <Volume2 size={16} aria-hidden="true" /> : <VolumeX size={16} aria-hidden="true" />}
    </button>
  )
}
