import type { CSSProperties } from 'react'

export interface SkeletonProps {
  variant?: 'text' | 'circle' | 'rect'
  width?: string | number
  height?: string | number
  className?: string
}

export function Skeleton({ variant = 'text', width, height, className = '' }: SkeletonProps) {
  const style: CSSProperties = { width, height }
  const variantClasses = { text: 'h-3 w-full rounded-full', circle: 'size-[38px] rounded-full', rect: 'h-[88px] w-full rounded-fg-md' }
  const classes = `block max-w-full bg-[#e8eeea] ${variantClasses[variant]} ${className}`
  return <span className={classes} style={style} aria-hidden="true" />
}
