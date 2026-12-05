import { Sparkles } from 'lucide-react'

export function ResultPanel({
  title = 'Sample result',
  text,
  emptyHint = 'Click an action above to see a sample result here.',
}: {
  title?: string
  text: string | null
  emptyHint?: string
}) {
  if (!text) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-canvas px-4 py-6 text-center text-sm text-steel">
        {emptyHint}
      </div>
    )
  }

  return (
    <div className="animate-slide-up rounded-xl border border-orange/30 bg-orange-soft/40 px-4 py-4">
      <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-navy">
        <Sparkles className="size-4 shrink-0 text-orange" />
        <span>{title}</span>
      </div>
      <p className="whitespace-pre-wrap text-sm leading-relaxed text-navy/90">{text}</p>
      <p className="mt-3 text-xs font-medium text-steel">Sample / demo output for this page only</p>
    </div>
  )
}
