'use client'

import { useRef, type PointerEvent, type ReactNode } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'

const magnetSpring = { stiffness: 350, damping: 22, mass: 0.45 }

export function Magnetic({
  children,
  className = '',
  maxOffset = 36,
  pull = 0.3,
}: {
  children: ReactNode
  className?: string
  maxOffset?: number
  pull?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const springX = useSpring(x, magnetSpring)
  const springY = useSpring(y, magnetSpring)
  const reduceMotion = useReducedMotion()

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || event.pointerType === 'touch') return
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    const offsetX = event.clientX - (rect.left + rect.width / 2)
    const offsetY = event.clientY - (rect.top + rect.height / 2)
    x.set(Math.max(-maxOffset, Math.min(maxOffset, offsetX * pull)))
    y.set(Math.max(-maxOffset, Math.min(maxOffset, offsetY * pull)))
  }

  const reset = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.div
      ref={ref}
      className={`magnetic ${className}`}
      style={{ x: springX, y: springY }}
      onPointerMove={handlePointerMove}
      onPointerLeave={reset}
      onBlur={reset}
    >
      {children}
    </motion.div>
  )
}
