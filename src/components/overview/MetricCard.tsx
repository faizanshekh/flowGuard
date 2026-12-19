import type { ReactNode } from 'react'
import { Card } from '../ui'
import type { TrendTone } from '../../types/overview'

interface MetricCardProps {
  title: string
  value: string
  icon: ReactNode
  description: string
  comparison: string
  trend: TrendTone
  accent: 'brand' | 'success' | 'warning' | 'error'
}

export function MetricCard({ title, value, icon, description, comparison, trend, accent }: MetricCardProps) {
  return (
    <Card className={`overview-metric overview-metric--${accent}`}>
      <div className="overview-metric__heading">
        <h2>{title}</h2>
        <span className="overview-metric__icon" aria-hidden="true">{icon}</span>
      </div>
      <p className="overview-metric__value">{value}</p>
      <p className="overview-metric__description">{description}</p>
      <p className={`overview-metric__comparison overview-trend--${trend}`}>{comparison}</p>
    </Card>
  )
}
