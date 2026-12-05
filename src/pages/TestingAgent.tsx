import { AgentPageShell } from '@/components/agents/AgentPageShell'
import { AgentTabs } from '@/components/common/AgentTabs'
import { Badge, statusToTone } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { Card, CardHeader } from '@/components/common/Card'
import { useDemo } from '@/context/DemoContext'
import { getAgentHero } from '@/data/agentMedia'
import { agents, testCases } from '@/data/mockData'
import { useDemoAction } from '@/hooks/useDemoAction'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

export function TestingAgent() {
  const agent = agents.find((a) => a.id === 'testing')!
  const { run, isLoading } = useDemoAction('testing')
  const { setResult: setResultRaw, resetEpoch } = useDemo()
  const setResult = (text: string | null) => setResultRaw(text, 'testing')
  const [filter, setFilter] = useState('All')
  const [targetAgent, setTargetAgent] = useState('legal')
  const [tab, setTab] = useState<'suite' | 'cases'>('suite')

  useEffect(() => {
    if (resetEpoch === 0) return
    setFilter('All')
    setTargetAgent('legal')
    setTab('suite')
  }, [resetEpoch])

  const summary = useMemo(() => {
    const total = testCases.length
    const passed = testCases.filter((t) => t.status === 'Passed').length
    const failed = testCases.filter((t) => t.status === 'Failed').length
    const pending = testCases.filter((t) => t.status === 'Pending').length
    return { total, passed, failed, pending }
  }, [])

  const filtered = testCases.filter((t) => filter === 'All' || t.agent === filter)

  return (
    <AgentPageShell
      agent={agent}
      howItWorks="Separate agent that tests and validates Orchestration, Legal, Market, Architecture, and Construction performance — does not replace the Orchestrator."
      actions={
        <>
          <Button
            variant="outline"
            loading={isLoading('suite')}
            onClick={() =>
              run('suite', {
                successTitle: 'Validation suite finished',
                resultText: `Agent validation suite (sample)\n\nTotal cases: ${summary.total}\nPassed: ${summary.passed}\nFailed: ${summary.failed}\nPending: ${summary.pending}\n\nConfirms each agent meets Indian construction-workflow responsibilities.`,
              })
            }
          >
            Run Validation Suite
          </Button>
          <Button
            loading={isLoading('validate')}
            onClick={() => {
              const rows = testCases.filter((t) => t.agent === targetAgent)
              const pass = rows.filter((r) => r.status === 'Passed').length
              return run('validate', {
                successTitle: `${targetAgent} agent validated`,
                resultText: `Validated ${targetAgent} agent (sample)\nCases: ${rows.length} · Passed: ${pass}\n\n${rows
                  .map((r) => `• ${r.name} — ${r.status}`)
                  .join('\n')}`,
              })
            }}
          >
            Validate Selected Agent
          </Button>
        </>
      }
    >
      <div className="mb-4">
        <AgentTabs
          agentId="testing"
          active={tab}
          tabs={
            [
              { id: 'suite', label: 'Validate' },
              { id: 'cases', label: 'Test cases' },
            ] as const
          }
          onChange={(id, label) => {
            setTab(id)
            setResult(`${label} — Testing Agent sample workspace.`)
          }}
        />
      </div>

      {tab === 'suite' ? (
      <Card>
        <CardHeader
          title="1. Choose an agent to validate"
          description="Testing Agent does not replace other agents — it checks them (including Orchestration sequencing)."
        />
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {agents
            .filter((a) => a.id !== 'testing')
            .map((a) => (
              <button
                key={a.id}
                type="button"
                className={`overflow-hidden rounded-xl border text-left transition ${
                  targetAgent === a.id
                    ? 'border-orange bg-orange-soft/40 shadow-card'
                    : 'border-border bg-white hover:border-orange/40'
                }`}
                onClick={() => {
                  setTargetAgent(a.id)
                  setFilter(a.id)
                  setResult(`Target agent: ${a.name}\n${a.description}\n\nClick Validate Selected Agent to run sample checks.`)
                }}
              >
                <img
                  src={getAgentHero(a.id).src}
                  alt={getAgentHero(a.id).alt}
                  className="h-20 w-full object-cover"
                  loading="lazy"
                />
                <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                  <span className="text-sm font-semibold text-navy">{a.shortName}</span>
                  <Badge tone={statusToTone(a.availability)}>{a.availability}</Badge>
                </div>
              </button>
            ))}
        </div>
        <p className="mt-3 text-xs text-steel">
          Tip: validate Orchestration handoffs, then Legal → Market → Architecture, then Construction / CCTV paths.
        </p>
        <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
          <Link to="/agents/orchestration" className="text-orange hover:underline">
            Open Orchestration →
          </Link>
          <Link to="/agents/legal" className="text-orange hover:underline">
            Open Legal →
          </Link>
          <Link to="/agents/market" className="text-orange hover:underline">
            Open Market →
          </Link>
          <Link to="/agents/architecture" className="text-orange hover:underline">
            Open Architecture →
          </Link>
        </div>
      </Card>
      ) : null}

      {tab === 'cases' ? (
        <>
          <div className="grid gap-3 sm:grid-cols-4">
            {[
              { label: 'Total', value: summary.total },
              { label: 'Passed', value: summary.passed },
              { label: 'Failed', value: summary.failed },
              { label: 'Pending', value: summary.pending },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                className="card-surface p-4 text-left hover:border-orange/40"
                onClick={() => setResult(`${item.label}: ${item.value} sample test cases`)}
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-steel">{item.label}</p>
                <p className="mt-1 text-2xl font-semibold text-navy">{item.value}</p>
              </button>
            ))}
          </div>

          <Card className="mt-5">
            <CardHeader
              title="2. Performance checks mapped to Construction notes"
              action={
                <select
                  className="h-9 rounded-lg border border-border px-2 text-sm"
                  value={filter}
                  onChange={(e) => {
                    setFilter(e.target.value)
                    setResult(`Showing tests for: ${e.target.value}`)
                  }}
                >
                  <option>All</option>
                  <option value="orchestration">orchestration</option>
                  <option value="legal">legal</option>
                  <option value="market">market</option>
                  <option value="architecture">architecture</option>
                  <option value="construction">construction</option>
                  <option value="testing">testing</option>
                </select>
              }
            />
            <ul className="space-y-2">
              {filtered.map((t) => (
                <li key={t.id}>
                  <button
                    type="button"
                    className="flex w-full items-center justify-between gap-3 rounded-xl border border-border px-3 py-3 text-left text-sm hover:bg-canvas"
                    onClick={() =>
                      setResult(
                        `${t.name}\nAgent under test: ${t.agent}\nStatus: ${t.status}\nDuration: ${t.duration}\n\n${
                          t.status === 'Failed'
                            ? 'Sample failure: promotion escalation rule did not fire for high-intent lead.'
                            : t.status === 'Pending'
                              ? 'Pending — CCTV daily report path not executed in this cycle.'
                              : 'Passed — behaviour matches Construction notes expectation for this agent.'
                        }`,
                      )
                    }
                  >
                    <div>
                      <p className="font-semibold text-navy">{t.name}</p>
                      <p className="text-xs text-steel">
                        {t.agent} · {t.duration}
                      </p>
                    </div>
                    <Badge tone={statusToTone(t.status)}>{t.status}</Badge>
                  </button>
                </li>
              ))}
            </ul>
          </Card>
        </>
      ) : null}
    </AgentPageShell>
  )
}
