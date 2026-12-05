import type { LucideIcon } from 'lucide-react'

export function EmptyPreview({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon
  title: string
  description: string
}) {
  return (
    <div className="flex min-h-44 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-gradient-to-br from-canvas to-white px-4 py-8 text-center">
      <div className="mb-3 rounded-xl bg-navy/5 p-3 text-navy">
        <Icon className="size-6" />
      </div>
      <p className="text-sm font-semibold text-navy">{title}</p>
      <p className="mt-1 max-w-sm text-xs text-steel">{description}</p>
    </div>
  )
}
