import { cn } from '@/utils/cn'
import type { StatusTone } from '@/types'
import type { ReactNode } from 'react'

const tones: Record<StatusTone, string> = {
  success: 'bg-success-soft text-success border-success/20',
  warning: 'bg-warning-soft text-[#9a6700] border-warning/30',
  danger: 'bg-danger-soft text-danger border-danger/20',
  info: 'bg-[#e8f1f8] text-[#2a5a78] border-[#39749b]/25',
  neutral: 'bg-canvas text-steel border-border',
  pending: 'bg-orange-soft text-[#9a5508] border-orange/25',
}

export function Badge({
  children,
  tone = 'neutral',
  className,
}: {
  children: ReactNode
  tone?: StatusTone
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold tracking-wide',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

export function statusToTone(status: string): StatusTone {
  const s = status.toLowerCase()
  if (
    [
      'verified',
      'completed',
      'passed',
      'available',
      'active',
      'healthy',
      'ready',
      'approved',
      'success',
      'captured',
      'auto-post',
    ].some((k) => s.includes(k))
  )
    return 'success'
  if (
    [
      'pending',
      'review',
      'in progress',
      'busy',
      'draft',
      'queued',
      'scheduled',
      'in transit',
      'onboarding',
      'proposal',
      'negotiation',
      'requested',
      'partial',
      'needs',
    ].some((k) => s.includes(k))
  )
    return 'pending'
  if (['warning', 'attention', 'low', 'delayed', 'escalate'].some((k) => s.includes(k)))
    return 'warning'
  if (['missing', 'failed', 'critical', 'blocked', 'danger', 'offline', 'inactive'].some((k) => s.includes(k)))
    return 'danger'
  return 'info'
}
