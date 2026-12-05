import type { LucideIcon } from 'lucide-react'
import { Card } from './Card'

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string
  value: string | number
  hint?: string
  icon: LucideIcon
}) {
  return (
    <Card className="relative overflow-hidden">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-steel">{label}</p>
          <p className="mt-2 font-display text-3xl font-semibold text-navy">{value}</p>
          {hint ? <p className="mt-1 text-xs text-steel">{hint}</p> : null}
        </div>
        <div className="rounded-xl bg-orange-soft p-2.5 text-orange">
          <Icon className="size-5" />
        </div>
      </div>
    </Card>
  )
}
