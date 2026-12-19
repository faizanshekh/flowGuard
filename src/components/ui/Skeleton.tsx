import type { CSSProperties } from 'react'

export interface SkeletonProps {
  variant?: 'text' | 'circle' | 'rect'
  width?: string | number
  height?: string | number
  className?: string
}

export function Skeleton({ variant = 'text', width, height, className = '' }: SkeletonProps) {
  const style: CSSProperties = { width, height }
  const classes = ['ui-skeleton', `ui-skeleton--${variant}`, className].filter(Boolean).join(' ')
  return <span className={classes} style={style} aria-hidden="true" />
}
