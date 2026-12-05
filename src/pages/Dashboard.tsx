import { Badge, statusToTone } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { Card, CardHeader } from '@/components/common/Card'
import { DemoBanner } from '@/components/common/DemoBanner'
import { PageHeader } from '@/components/common/PageHeader'
import { ProgressBar } from '@/components/common/ProgressBar'
import { ResultPanel } from '@/components/common/ResultPanel'
import { AgentHeroBanner } from '@/components/common/TabMedia'
import { useDemo, useResultScope } from '@/context/DemoContext'
import { getAgentHero } from '@/data/agentMedia'
import type { WorkflowStep } from '@/types'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'

const dashboardHero = {
  src: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=1600&q=80',
  alt: 'Indian construction site representing the multi-agent development workflow',
  caption: 'From land diligence to site operations — one coordinated workflow',
}

/** Where each workflow step navigates when clicked. */
const stepRoutes: Record<string, { path: string; label: string }> = {
  w0: { path: '/agents/orchestration', label: 'Orchestration Agent' },
  w1: { path: '/agents/legal?tab=upload', label: 'Legal Agent · Land proposal upload' },
  w2: { path: '/agents/legal', label: 'Legal Agent' },
  w3: { path: '/agents/market', label: 'Market & Sales Agent' },
  w4: { path: '/agents/architecture', label: 'Architecture Agent' },
  w5: { path: '/agents/construction', label: 'Construction Agent' },
  w6: { path: '/agents/testing', label: 'Testing Agent' },
}

function nextStatus(status: WorkflowStep['status']): WorkflowStep['status'] {
  if (status === 'Pending') return 'In Progress'
  if (status === 'In Progress') return 'Completed'
  if (status === 'Blocked') return 'In Progress'
  return 'Completed'
}

function stepMedia(step: WorkflowStep) {
  if (step.agentId) return getAgentHero(step.agentId)
  if (step.id === 'w1') return getAgentHero('legal')
  return dashboardHero
}

export function Dashboard() {
  const { sample, setWorkflow, resetAll } = useDemo()
  const { result, setResult } = useResultScope('dashboard')

  const focusStep =
    sample.workflow.find((s) => s.status === 'In Progress') ??
    sample.workflow.find((s) => s.status === 'Pending') ??
    sample.workflow[0]

  const progress = useMemo(() => {
    const done = sample.workflow.filter((s) => s.status === 'Completed').length
    return Math.round((done / Math.max(sample.workflow.length, 1)) * 100)
  }, [sample.workflow])

  function advanceWorkflow() {
    const focusId = focusStep?.id
    if (!focusId) return

    const updated = sample.workflow.map((step) =>
      step.id === focusId ? { ...step, status: nextStatus(step.status) } : step,
    )

    const activeIdx = updated.findIndex((s) => s.id === focusId)
    const justCompleted = updated[activeIdx]?.status === 'Completed'
    if (justCompleted) {
      const nextIdx = updated.findIndex((s, i) => i > activeIdx && s.status === 'Pending')
      if (nextIdx >= 0) {
        updated[nextIdx] = { ...updated[nextIdx], status: 'In Progress' }
      }
    }

    setWorkflow(updated)
    const nextFocus = updated.find((s) => s.status === 'In Progress') ?? updated[activeIdx]
    setResult(
      [
        'Workflow updated',
        `${sample.workflow[activeIdx]?.label}: ${sample.workflow[activeIdx]?.status} → ${updated[activeIdx]?.status}`,
        `Current focus: ${nextFocus?.label} (${nextFocus?.status})`,
        `Overall progress: ${Math.round(
          (updated.filter((s) => s.status === 'Completed').length / updated.length) * 100,
        )}%`,
      ].join('\n'),
    )
  }

  function resetWorkflow() {
    resetAll()
  }

  return (
    <div className="animate-fade-in space-y-5">
      <PageHeader
        title="Dashboard"
        description="Click a construction workflow step to open that agent page. Reset clears all agents back to the start."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={resetWorkflow}>
              Reset workflow
            </Button>
            <Button size="sm" onClick={advanceWorkflow}>
              Advance step
            </Button>
          </>
        }
      />

      <AgentHeroBanner
        media={dashboardHero}
        eyebrow="BuildPilot AI"
        title="Construction multi-agent workspace"
      />

      <DemoBanner>
        Click Orchestration, Land Proposal, Legal, Market, and other steps to open that agent workspace
        directly — no expand panel on the dashboard.
      </DemoBanner>

      <Card>
        <CardHeader
          title="Construction workflow"
          description="Each step opens its agent page. Live status stays on the dashboard."
          action={
            <div className="min-w-[7rem] text-right">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-steel">Progress</p>
              <p className="text-sm font-semibold text-navy">{progress}%</p>
            </div>
          }
        />
        <ProgressBar value={progress} className="mb-4" />

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {sample.workflow.map((step, idx) => {
            const media = stepMedia(step)
            const route = stepRoutes[step.id]
            const focused = step.id === focusStep?.id
            const className = `overflow-hidden rounded-xl border bg-white text-left transition hover:border-orange/40 hover:shadow-card ${
              focused ? 'border-orange ring-1 ring-orange/25' : 'border-border'
            }`

            const body = (
              <>
                <img src={media.src} alt={media.alt} className="h-28 w-full object-cover" loading="lazy" />
                <div className="px-3 py-3">
                  <p className="text-sm font-semibold text-navy">
                    {idx + 1}. {step.label}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <Badge tone={statusToTone(step.status)}>{step.status}</Badge>
                    {focused ? (
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-orange">
                        Focus
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-2 text-xs text-steel">
                    {route ? `Open ${route.label} →` : 'Workflow step'}
                  </p>
                </div>
              </>
            )

            if (!route) {
              return (
                <div key={step.id} className={className}>
                  {body}
                </div>
              )
            }

            return (
              <Link
                key={step.id}
                to={route.path}
                className={className}
                onClick={() =>
                  setResult(
                    `Opening ${route.label}\nStep: ${step.label}\nStatus: ${step.status}`,
                  )
                }
              >
                {body}
              </Link>
            )
          })}
        </div>
      </Card>

      <ResultPanel title="Sample result · Dashboard" text={result} />
    </div>
  )
}
