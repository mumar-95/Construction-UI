import { TabMedia } from '@/components/common/TabMedia'
import { getTabMedia } from '@/data/agentMedia'
import { cn } from '@/utils/cn'

export function AgentTabs<T extends string>({
  agentId,
  tabs,
  active,
  onChange,
}: {
  agentId: string
  tabs: readonly { id: T; label: string }[]
  active: T
  onChange: (id: T, label: string) => void
}) {
  const media = getTabMedia(agentId, active)

  return (
    <div className="w-full max-w-full space-y-3">
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const thumb = getTabMedia(agentId, tab.id)
          const selected = active === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              className={cn(
                'flex max-w-full items-center gap-2 rounded-xl border px-2.5 py-1.5 text-sm font-semibold transition',
                selected
                  ? 'border-orange bg-orange-soft text-navy shadow-card'
                  : 'border-border bg-white text-steel hover:border-orange/40 hover:bg-canvas',
              )}
              onClick={() => onChange(tab.id, tab.label)}
            >
              {thumb ? (
                <span className="relative size-7 shrink-0 overflow-hidden rounded-md">
                  <img src={thumb.src} alt="" className="size-full object-cover" loading="lazy" />
                </span>
              ) : null}
              <span className="truncate">{tab.label}</span>
            </button>
          )
        })}
      </div>
      {media ? <TabMedia key={active} media={media} /> : null}
    </div>
  )
}
