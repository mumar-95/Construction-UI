import { APP_NAME } from '@/data/mockData'
import { cn } from '@/utils/cn'
import {
  LayoutDashboard,
  Network,
  Scale,
  LineChart,
  Compass,
  HardHat,
  FlaskConical,
  Files,
  FileBarChart2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'

const mainNav = [{ to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true }]

const agentNav = [
  { to: '/agents/orchestration', label: 'Orchestration', icon: Network },
  { to: '/agents/legal', label: 'Legal', icon: Scale },
  { to: '/agents/market', label: 'Market & Sales', icon: LineChart },
  { to: '/agents/architecture', label: 'Architecture', icon: Compass },
  { to: '/agents/construction', label: 'Construction', icon: HardHat },
  { to: '/agents/testing', label: 'Testing', icon: FlaskConical },
]

const otherNav = [
  { to: '/documents', label: 'Documents', icon: Files },
  { to: '/reports', label: 'Reports', icon: FileBarChart2 },
]

function NavItem({
  to,
  label,
  icon: Icon,
  end,
  collapsed,
}: {
  to: string
  label: string
  icon: typeof LayoutDashboard
  end?: boolean
  collapsed: boolean
}) {
  return (
    <NavLink
      to={to}
      end={end}
      title={label}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition-colors',
          collapsed && 'justify-center px-2',
          isActive ? 'bg-orange text-navy' : 'text-white/75 hover:bg-white/10 hover:text-white',
        )
      }
    >
      <Icon className="size-4 shrink-0" />
      {!collapsed ? <span className="truncate">{label}</span> : null}
    </NavLink>
  )
}

export function Sidebar({
  collapsed,
  onToggle,
}: {
  collapsed: boolean
  onToggle: () => void
}) {
  return (
    <aside
      className={cn(
        'sidebar-shell sticky top-0 z-30 flex h-svh max-h-svh shrink-0 flex-col self-start overflow-hidden bg-navy text-white',
        collapsed ? 'w-[68px]' : 'w-[220px]',
      )}
    >
      <div
        className={cn(
          'flex shrink-0 items-center gap-2.5 border-b border-white/10 px-3 py-3',
          collapsed && 'justify-center px-2',
        )}
      >
        <div className="flex size-8 items-center justify-center rounded-lg bg-orange font-display text-xs font-bold text-navy">
          BP
        </div>
        {!collapsed ? (
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-semibold leading-tight">{APP_NAME}</p>
            <p className="truncate text-[10px] text-white/55">Construction workflow</p>
          </div>
        ) : null}
      </div>

      <nav className="flex min-h-0 flex-1 flex-col justify-start gap-3 overflow-hidden px-2 py-3">
        <div className="space-y-0.5">
          {mainNav.map((item) => (
            <NavItem key={item.to} {...item} collapsed={collapsed} />
          ))}
        </div>

        <div className="space-y-0.5">
          {!collapsed ? (
            <p className="px-2.5 pb-0.5 text-[9px] font-semibold uppercase tracking-wider text-white/40">
              Agents
            </p>
          ) : null}
          {agentNav.map((item) => (
            <NavItem key={item.to} {...item} collapsed={collapsed} />
          ))}
        </div>

        <div className="space-y-0.5">
          {!collapsed ? (
            <p className="px-2.5 pb-0.5 text-[9px] font-semibold uppercase tracking-wider text-white/40">
              Library
            </p>
          ) : null}
          {otherNav.map((item) => (
            <NavItem key={item.to} {...item} collapsed={collapsed} />
          ))}
        </div>
      </nav>

      <div className="shrink-0 border-t border-white/10 p-2">
        <button
          type="button"
          onClick={onToggle}
          className={cn(
            'flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-[13px] text-white/70 hover:bg-white/10 hover:text-white',
            collapsed && 'justify-center',
          )}
        >
          {collapsed ? <ChevronRight className="size-4" /> : <ChevronLeft className="size-4" />}
          {!collapsed ? <span>Collapse</span> : null}
        </button>
      </div>
    </aside>
  )
}
