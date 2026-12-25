'use client'

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

type CursorContextValue = { setCursorLabel: (label: string | null) => void }

const CursorContext = createContext<CursorContextValue | null>(null)
const spring = { stiffness: 320, damping: 30, mass: 0.85 }

export function CursorProvider({ children }: { children: ReactNode }) {
  const [label, setLabel] = useState<string | null>(null)
  const value = useMemo(() => ({ setCursorLabel: setLabel }), [])

  return (
    <CursorContext.Provider value={value}>
      {children}
      <SpatialCursor label={label} />
    </CursorContext.Provider>
  )
}

export function useCursorLabel() {
  const context = useContext(CursorContext)
  if (!context) throw new Error('useCursorLabel must be used within CursorProvider')
  return context
}

function SpatialCursor({ label }: { label: string | null }) {
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const springX = useSpring(x, spring)
  const springY = useSpring(y, spring)
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    const media = window.matchMedia('(pointer: fine)')
    const updateEnabled = () => setEnabled(media.matches)
    updateEnabled()
    media.addEventListener('change', updateEnabled)
    const move = (event: PointerEvent) => {
      x.set(event.clientX)
      y.set(event.clientY)
    }
    window.addEventListener('pointermove', move, { passive: true })

    return () => {
      media.removeEventListener('change', updateEnabled)
      window.removeEventListener('pointermove', move)
    }
  }, [x, y])

  if (!enabled) return null

  return (
    <motion.div
      className={`spatial-cursor${label ? ' has-label' : ''}`}
      aria-hidden="true"
      style={{ x: springX, y: springY }}
      animate={{ width: label ? 'auto' : 7, height: label ? 34 : 7, borderRadius: label ? 999 : 999 }}
      transition={{ type: 'spring', stiffness: 320, damping: 30, mass: 0.85 }}
    >
      {label && <span className="font-mono">{label}</span>}
    </motion.div>
  )
}
