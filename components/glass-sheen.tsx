'use client'

import type { PointerEvent } from 'react'

export function trackSheen(event: PointerEvent<HTMLElement>) {
  const element = event.currentTarget
  const rect = element.getBoundingClientRect()
  element.style.setProperty('--x', `${event.clientX - rect.left}px`)
  element.style.setProperty('--y', `${event.clientY - rect.top}px`)
}
