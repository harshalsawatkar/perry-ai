'use client'

import type { ReactNode } from 'react'
import { ReactLenis } from 'lenis/react'

const options = {
  lerp: 0.09,
  wheelMultiplier: 0.9,
  smoothWheel: true,
  autoRaf: true,
  respectReducedMotion: true,
  anchors: { offset: -24, lerp: 0.08 },
}

export function SmoothScroll({ children }: { children: ReactNode }) {
  return (
    <ReactLenis root options={options}>
      {children}
    </ReactLenis>
  )
}
