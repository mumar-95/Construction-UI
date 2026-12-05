import { Badge } from '@/components/common/Badge'
import { DEMO_USER, notifications } from '@/data/mockData'
import { useDemo } from '@/context/DemoContext'
import { Bell, Search } from 'lucide-react'
import { useState } from 'react'
import { useLocation } from 'react-router-dom'

const titles: Record<string, string> = {
  '/': 'Dashboard',
  '/agents/orchestration': 'Orchestration Agent',
  '/agents/legal': 'Legal Agent',
  '/agents/market': 'Market & Sales Agent',
  '/agents/architecture': 'Architecture Agent',
  '/agents/construction': 'Construction Agent',
  '/agents/testing': 'Testing Agent',
  '/documents': 'Documents',
  '/reports': 'Reports',
}

export function Topbar() {
  const { pathname } = useLocation()
  const title = titles[pathname] ?? 'BuildPilot AI'
  const { setResult } = useDemo()
  const [query, setQuery] = useState('')
  const [openNotif, setOpenNotif] = useState(false)

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-white/95 backdrop-blur">
      <div className="flex items-center justify-between gap-4 px-5 py-3.5 lg:px-7">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-steel">
            Multi-agent construction workflow
          </p>
          <h2 className="font-display text-lg font-semibold text-navy">{title}</h2>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="relative hidden md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-steel" />
            <input
              className="h-10 w-64 rounded-xl border border-border bg-canvas pl-9 pr-3 text-sm outline-none focus:border-orange focus:bg-white"
              placeholder="Search agents, documents…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setResult(
                    query.trim()
                      ? `Search demo for “${query.trim()}”: matching sample agents, documents, and workflow steps.`
                      : 'Type a keyword and press Enter to run a sample search.',
                  )
                }
              }}
            />
          </div>

          <Badge tone="pending">Demo</Badge>

          <div className="relative">
            <button
              type="button"
              className="relative flex size-10 items-center justify-center rounded-xl border border-border bg-white text-steel hover:text-navy"
              onClick={() => setOpenNotif((v) => !v)}
              aria-label="Notifications"
            >
              <Bell className="size-4" />
              <span className="absolute right-2 top-2 size-2 rounded-full bg-orange" />
            </button>
            {openNotif ? (
              <div className="absolute right-0 mt-2 w-80 rounded-xl border border-border bg-white p-2 shadow-elevated">
                {notifications.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    className="w-full rounded-lg px-2 py-2 text-left hover:bg-canvas"
                    onClick={() => {
                      setResult(`${n.title}: ${n.body}`)
                      setOpenNotif(false)
                    }}
                  >
                    <p className="text-sm font-semibold text-navy">{n.title}</p>
                    <p className="text-xs text-steel">{n.body}</p>
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-border bg-white py-1.5 pl-1.5 pr-3">
            <div className="flex size-8 items-center justify-center rounded-lg bg-navy text-xs font-semibold text-white">
              {DEMO_USER.initials}
            </div>
            <div className="hidden sm:block">
              <p className="text-xs font-semibold text-navy">{DEMO_USER.name}</p>
              <p className="text-[11px] text-steel">Demo user</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
