import { AgentPageShell } from '@/components/agents/AgentPageShell'
import { AgentTabs } from '@/components/common/AgentTabs'
import { Badge, statusToTone } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { Card, CardHeader } from '@/components/common/Card'
import { Modal } from '@/components/common/Modal'
import { ProgressBar } from '@/components/common/ProgressBar'
import { useDemo } from '@/context/DemoContext'
import { getAgentHero } from '@/data/agentMedia'
import {
  agents,
  initialDataTransfers,
  initialOrchestrationTasks,
  initialValidationChecks,
  legalSummary,
  orchestrationCapabilities,
  orchestrationRequestPresets,
  orchestrationRun,
  type OrchTaskStatus,
  type TransferStatus,
  type ValidationVerdict,
} from '@/data/mockData'
import { useDemoAction } from '@/hooks/useDemoAction'
import type { WorkflowStep } from '@/types'
import { downloadTextFile } from '@/utils/reportContent'
import { Download, Eye } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

type OrchTab = 'task' | 'coord' | 'transfer' | 'workflow' | 'validate' | 'report'
type SpecialistId = 'legal' | 'market' | 'architecture' | 'construction'

const specialistOrder: SpecialistId[] = ['legal', 'market', 'architecture', 'construction']

const agentPaths: Record<SpecialistId, string> = {
  legal: '/agents/legal',
  market: '/agents/market',
  architecture: '/agents/architecture',
  construction: '/agents/construction',
}

const defaultKeywords: { match: RegExp; agents: SpecialistId[] }[] = [
  { match: /legal|title|gpa|ec|feasib|land|deed|patta/i, agents: ['legal'] },
  { match: /market|rate|villa|commercial|profit|area|sales/i, agents: ['market'] },
  { match: /architect|sketch|plan|layout|housing|design/i, agents: ['architecture'] },
  { match: /construct|vendor|rmc|tmt|stock|cctv|site/i, agents: ['construction'] },
]

function nowLabel() {
  return `Today · ${new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`
}

function identifyAgents(text: string): SpecialistId[] {
  const found = new Set<SpecialistId>()
  for (const rule of defaultKeywords) {
    if (rule.match.test(text)) rule.agents.forEach((a) => found.add(a))
  }
  if (found.size === 0) return [...specialistOrder]
  return specialistOrder.filter((a) => found.has(a))
}

function taskTitle(agentId: SpecialistId) {
  return (
    {
      legal: 'Land diligence & feasibility',
      market: 'Area analysis & type recommendation',
      architecture: 'Housing plans from survey sketch',
      construction: 'Vendor / stock / RCC baseline',
    } as const
  )[agentId]
}

function taskBrief(agentId: SpecialistId) {
  return (
    {
      legal: 'Pre-screen proposal, segregate EC / Patta / GPA, issue feasibility with pros & cons.',
      market: 'Score villa vs apartment vs commercial from area analysis and portal rates.',
      architecture: 'Accept survey sketch and propose typology options.',
      construction: 'Coordinate Indian vendors, materials, and stage plan.',
    } as const
  )[agentId]
}

export function OrchestrationAgent() {
  const agent = agents.find((a) => a.id === 'orchestration')!
  const { run, isLoading } = useDemoAction('orchestration')
  const { setResult: setResultRaw, sample, setWorkflow, resetEpoch } = useDemo()
  const setResult = (text: string | null) => setResultRaw(text, 'orchestration')

  const [tab, setTab] = useState<OrchTab>('task')
  const [requestText, setRequestText] = useState(orchestrationRequestPresets[0].text)
  const [identified, setIdentified] = useState<SpecialistId[]>([...orchestrationRequestPresets[0].agents])
  const [tasks, setTasks] = useState(() => initialOrchestrationTasks.map((t) => ({ ...t })))
  const [transfers, setTransfers] = useState(() => initialDataTransfers.map((t) => ({ ...t })))
  const [checks, setChecks] = useState(() => initialValidationChecks.map((c) => ({ ...c })))
  const [reportReady, setReportReady] = useState(false)
  const [reportText, setReportText] = useState<string | null>(null)
  const [reportPreviewOpen, setReportPreviewOpen] = useState(false)
  const [log, setLog] = useState<string[]>([
    `${orchestrationRun.id} ready to receive user request`,
    'Orchestrator controls Legal → Market → Architecture → Construction',
  ])

  useEffect(() => {
    if (resetEpoch === 0) return
    setTab('task')
    setRequestText(orchestrationRequestPresets[0].text)
    setIdentified([...orchestrationRequestPresets[0].agents])
    setTasks(initialOrchestrationTasks.map((t) => ({ ...t })))
    setTransfers(initialDataTransfers.map((t) => ({ ...t })))
    setChecks(initialValidationChecks.map((c) => ({ ...c })))
    setReportReady(false)
    setReportText(null)
    setReportPreviewOpen(false)
    setLog([
      `${orchestrationRun.id} reset — all agents start from the beginning`,
      'Parse a new request to identify Legal, Market, Architecture, Construction',
    ])
  }, [resetEpoch])

  const specialists = useMemo(
    () => agents.filter((a) => specialistOrder.includes(a.id as SpecialistId)),
    [],
  )

  const focusStep =
    sample.workflow.find((s) => s.status === 'In Progress') ??
    sample.workflow.find((s) => s.status === 'Pending') ??
    sample.workflow[0]

  const runProgress = useMemo(() => {
    const done = sample.workflow.filter((s) => s.status === 'Completed').length
    return Math.round((done / Math.max(sample.workflow.length, 1)) * 100)
  }, [sample.workflow])

  const taskProgress = useMemo(() => {
    const done = tasks.filter((t) => t.status === 'Done').length
    return Math.round((done / Math.max(tasks.length, 1)) * 100)
  }, [tasks])

  function pushLog(entry: string) {
    setLog((prev) => [`${nowLabel()} — ${entry}`, ...prev].slice(0, 10))
  }

  function parseRequest() {
    const agentsNeeded = identifyAgents(requestText)
    setIdentified(agentsNeeded)
    setTasks(
      agentsNeeded.map((agentId, idx) => ({
        id: `t-${agentId}`,
        agentId,
        title: taskTitle(agentId),
        brief: taskBrief(agentId),
        status: (idx === 0 ? 'Queued' : 'Queued') as OrchTaskStatus,
        dependsOn: idx > 0 ? `t-${agentsNeeded[idx - 1]}` : undefined,
      })),
    )
    setReportReady(false)
    pushLog(`Request parsed · agents: ${agentsNeeded.join(', ')}`)
    setTab('task')
    return run('parse', {
      successTitle: 'Required agents identified',
      successDescription: `${agentsNeeded.length} specialist agent(s) selected for this request.`,
      resultText: [
        'Task Management — request intake',
        '',
        `User request:\n${requestText}`,
        '',
        'Required agents:',
        ...agentsNeeded.map((id, i) => `${i + 1}. ${agents.find((a) => a.id === id)?.name}`),
        '',
        'Next: open Agent Coordination to assign tasks.',
      ].join('\n'),
    })
  }

  function assignAllTasks() {
    if (!identified.length) {
      setResult('Parse a user request first so Orchestrator knows which agents to assign.')
      setTab('task')
      return Promise.resolve()
    }
    setTasks((prev) =>
      prev.map((t, idx) => ({
        ...t,
        status: (idx === 0 ? 'Assigned' : 'Queued') as OrchTaskStatus,
      })),
    )
    // Align shared workflow: first identified specialist becomes In Progress
    const first = identified[0]
    const stepFor: Record<SpecialistId, string> = {
      legal: 'w2',
      market: 'w3',
      architecture: 'w4',
      construction: 'w5',
    }
    setWorkflow(
      sample.workflow.map((s) => {
        if (s.id === stepFor[first]) return { ...s, status: 'In Progress' as const }
        if (s.agentId && identified.includes(s.agentId as SpecialistId) && s.id !== stepFor[first]) {
          return { ...s, status: s.status === 'Completed' ? s.status : ('Pending' as const) }
        }
        return s
      }),
    )
    pushLog(`Assigned tasks to ${identified.join(', ')} · first: ${first}`)
    setTab('coord')
    return run('assign', {
      successTitle: 'Tasks assigned',
      resultText: [
        'Agent Coordination — assignments',
        '',
        ...tasks
          .filter((t) => identified.includes(t.agentId))
          .map(
            (t, i) =>
              `${i + 1}. ${t.title} → ${agents.find((a) => a.id === t.agentId)?.shortName}\n   ${t.brief}`,
          ),
        '',
        `Execution starts with: ${agents.find((a) => a.id === first)?.name}`,
        'Next: Data Transfer / Workflow Management.',
      ].join('\n'),
    })
  }

  function startTask(taskId: string) {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) return { ...t, status: 'In Progress' as OrchTaskStatus }
        if (t.status === 'In Progress') return { ...t, status: 'Assigned' as OrchTaskStatus }
        return t
      }),
    )
    const task = tasks.find((t) => t.id === taskId)
    pushLog(`Started ${task?.agentId} task`)
    setResult(
      `Task started\n${task?.title}\nAgent: ${task?.agentId}\n\nOpen the agent workspace to execute, then return here for validation.`,
    )
  }

  function transferArtifact(id: string) {
    setTransfers((prev) =>
      prev.map((x) =>
        x.id === id
          ? {
              ...x,
              status: (x.status === 'Held' || x.status === 'Ready'
                ? 'In Transit'
                : x.status === 'In Transit'
                  ? 'Delivered'
                  : x.status) as TransferStatus,
            }
          : x,
      ),
    )
    const item = transfers.find((x) => x.id === id)
    const next =
      item?.status === 'Held' || item?.status === 'Ready'
        ? 'In Transit'
        : item?.status === 'In Transit'
          ? 'Delivered'
          : item?.status
    pushLog(`Transfer ${item?.artifact} → ${next}`)
    setResult(
      `Data Transfer\n${item?.kind}: ${item?.artifact}\n${item?.from} → ${item?.to}\nStatus: ${item?.status} → ${next}`,
    )
  }

  function setExecutionOrder(firstId: SpecialistId) {
    const rest = specialistOrder.filter((id) => id !== firstId && identified.includes(id))
    const ordered = [firstId, ...rest]
    const stillNeeded = identified.filter((id) => !ordered.includes(id))
    const finalOrder = [...ordered, ...stillNeeded]

    setIdentified(finalOrder)
    setTasks((prev) => {
      const byAgent = new Map(prev.map((t) => [t.agentId, t]))
      return finalOrder.map((agentId, idx) => {
        const existing = byAgent.get(agentId)
        return {
          id: `t-${agentId}`,
          agentId,
          title: existing?.title ?? taskTitle(agentId),
          brief: existing?.brief ?? taskBrief(agentId),
          status: (idx === 0 ? 'Assigned' : 'Queued') as OrchTaskStatus,
          dependsOn: idx > 0 ? `t-${finalOrder[idx - 1]}` : undefined,
        }
      })
    })

    const stepFor: Record<SpecialistId, string> = {
      legal: 'w2',
      market: 'w3',
      architecture: 'w4',
      construction: 'w5',
    }
    setWorkflow(
      sample.workflow.map((s) => {
        if (s.id === stepFor[firstId]) return { ...s, status: 'In Progress' as const }
        if (finalOrder.some((id) => stepFor[id] === s.id) && s.id !== stepFor[firstId]) {
          return { ...s, status: 'Pending' as const }
        }
        return s
      }),
    )
    pushLog(`Workflow order set · first ${firstId}`)
    setResult(
      `Workflow Management\nFirst: ${agents.find((a) => a.id === firstId)?.name}\nNext: ${finalOrder
        .slice(1)
        .map((id) => agents.find((a) => a.id === id)?.shortName)
        .join(' → ') || '—'}\n\nShared dashboard workflow focus updated.`,
    )
  }

  function advanceWorkflow() {
    if (!focusStep) return
    const updated = sample.workflow.map((s) => {
      if (s.id !== focusStep.id) return s
      const next: WorkflowStep['status'] =
        s.status === 'Pending' || s.status === 'Blocked'
          ? 'In Progress'
          : s.status === 'In Progress'
            ? 'Completed'
            : 'Completed'
      return { ...s, status: next }
    })
    const idx = updated.findIndex((s) => s.id === focusStep.id)
    if (updated[idx]?.status === 'Completed') {
      const nextIdx = updated.findIndex((s, i) => i > idx && s.status === 'Pending')
      if (nextIdx >= 0) updated[nextIdx] = { ...updated[nextIdx], status: 'In Progress' }
      const agentId = focusStep.agentId as SpecialistId | undefined
      if (agentId && specialistOrder.includes(agentId)) {
        setTasks((prev) =>
          prev.map((t) => (t.agentId === agentId ? { ...t, status: 'Done' as OrchTaskStatus } : t)),
        )
      }
    }
    setWorkflow(updated)
    pushLog(`Advanced ${focusStep.label}`)
    setResult(`Workflow advanced\n${focusStep.label} → ${updated[idx]?.status}`)
  }

  function validateOutput(id: string, verdict: ValidationVerdict) {
    setChecks((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              verdict,
              note:
                verdict === 'Pass'
                  ? 'Accepted by Orchestrator.'
                  : verdict === 'Incomplete'
                    ? 'Returned to agent for missing evidence / incomplete sections.'
                    : 'Failed validation — rework required.',
            }
          : c,
      ),
    )
    const item = checks.find((c) => c.id === id)
    if (verdict === 'Incomplete' || verdict === 'Fail') {
      setTasks((prev) =>
        prev.map((t) =>
          t.agentId === item?.agentId ? { ...t, status: 'Returned' as OrchTaskStatus } : t,
        ),
      )
    }
    if (verdict === 'Pass') {
      setTasks((prev) =>
        prev.map((t) => (t.agentId === item?.agentId ? { ...t, status: 'Done' as OrchTaskStatus } : t)),
      )
    }
    pushLog(`Validation ${verdict}: ${item?.output}`)
    setResult(
      `Validation · ${item?.agentId}\nOutput: ${item?.output}\nVerdict: ${verdict}\n${
        verdict === 'Pass'
          ? 'Accepted into the project packet.'
          : `Sent back to ${item?.agentId} for review.`
      }`,
    )
  }

  function composeFinalReportText() {
    const passed = checks.filter((c) => c.verdict === 'Pass')
    const incomplete = checks.filter((c) => c.verdict !== 'Pass')
    const delivered = transfers.filter((t) => t.status === 'Delivered')
    return [
      'BuildPilot AI — Consolidated Project Report (sample)',
      `Run: ${orchestrationRun.id}`,
      `Parcel: ${orchestrationRun.parcel}`,
      `Generated: ${nowLabel()}`,
      '',
      '1. User request',
      requestText,
      '',
      '2. Agents engaged',
      ...identified.map((id) => `• ${agents.find((a) => a.id === id)?.name}`),
      '',
      '3. Task status',
      ...tasks.map((t) => `• ${t.title} [${t.status}]`),
      '',
      '4. Legal snapshot',
      legalSummary.feasibility,
      '',
      '5. Data transferred',
      ...delivered.map((t) => `• ${t.artifact} (${t.from} → ${t.to})`),
      delivered.length ? '' : '• No deliveries completed yet',
      '',
      '6. Validation',
      `Passed: ${passed.length} · Incomplete/Fail: ${incomplete.length}`,
      ...checks.map((c) => `• ${c.agentId}: ${c.output} — ${c.verdict}`),
      '',
      '7. Workflow progress',
      `${runProgress}% · focus ${focusStep?.label ?? '—'}`,
      '',
      incomplete.length
        ? 'Note: Final report marked DRAFT until incomplete outputs are returned and cleared.'
        : 'Note: All validated outputs accepted — report ready for stakeholder review.',
      '',
      'BuildPilot AI · Demo report — frontend walkthrough only.',
    ].join('\n')
  }

  function buildFinalReport() {
    const text = composeFinalReportText()
    setReportText(text)
    setReportReady(true)
    pushLog('Consolidated project report generated')
    setTab('report')
    return run('report', {
      successTitle: 'Final project report ready',
      resultText: text,
    })
  }

  function downloadFinalReport() {
    const text = reportText ?? composeFinalReportText()
    if (!reportText) setReportText(text)
    downloadTextFile(`BuildPilot_${orchestrationRun.id}_Final_Report.txt`, text)
    setResult(`Downloaded: BuildPilot_${orchestrationRun.id}_Final_Report.txt\n\n${text}`)
    pushLog('Final report downloaded')
  }

  return (
    <AgentPageShell
      agent={agent}
      howItWorks="Controls Legal, Market, Architecture, and Construction: receives the user request, assigns tasks, transfers data, manages execution order, validates outputs, and builds the final consolidated project report."
      actions={
        <>
          <Button variant="outline" loading={isLoading('parse')} onClick={() => parseRequest()}>
            Parse Request
          </Button>
          <Button loading={isLoading('report')} onClick={() => buildFinalReport()}>
            Build Final Report
          </Button>
        </>
      }
    >
      <div className="mb-4">
        <AgentTabs
          agentId="orchestration"
          active={tab}
          tabs={
            [
              { id: 'task', label: 'Task Mgmt' },
              { id: 'coord', label: 'Coordination' },
              { id: 'transfer', label: 'Data Transfer' },
              { id: 'workflow', label: 'Workflow' },
              { id: 'validate', label: 'Validation' },
              { id: 'report', label: 'Final Report' },
            ] as const
          }
          onChange={(id, label) => {
            setTab(id)
            const cap = orchestrationCapabilities.find((c) => c.id === id)
            setResult(`${label}\n${cap?.summary ?? ''}`)
          }}
        />
      </div>

      <div className="mb-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {orchestrationCapabilities.map((cap) => (
          <button
            key={cap.id}
            type="button"
            className={`rounded-xl border px-3 py-2.5 text-left transition ${
              tab === cap.id ? 'border-orange bg-orange-soft/50' : 'border-border bg-white hover:bg-canvas'
            }`}
            onClick={() => {
              setTab(cap.id as OrchTab)
              setResult(`${cap.name}\n\n${cap.summary}`)
            }}
          >
            <p className="text-sm font-semibold text-navy">{cap.name}</p>
            <p className="mt-0.5 line-clamp-2 text-xs text-steel">{cap.summary}</p>
          </button>
        ))}
      </div>

      {tab === 'task' ? (
        <Card>
          <CardHeader
            title="Task Management"
            description="Receive the user's request and identify the required agents."
          />
          <div className="mb-3 flex flex-wrap gap-2">
            {orchestrationRequestPresets.map((preset) => (
              <button
                key={preset.id}
                type="button"
                className="rounded-lg border border-border px-2.5 py-1.5 text-xs font-semibold text-steel hover:border-orange/40 hover:text-navy"
                onClick={() => {
                  setRequestText(preset.text)
                  setIdentified([...preset.agents])
                  setResult(`Preset loaded: ${preset.title}\nAgents: ${preset.agents.join(', ')}`)
                }}
              >
                {preset.title}
              </button>
            ))}
          </div>
          <label className="block text-sm">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-steel">
              User request
            </span>
            <textarea
              className="min-h-28 w-full rounded-xl border border-border bg-canvas px-3 py-2 text-sm outline-none focus:border-orange focus:bg-white"
              value={requestText}
              onChange={(e) => setRequestText(e.target.value)}
            />
          </label>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button loading={isLoading('parse')} onClick={() => parseRequest()}>
              Identify required agents
            </Button>
            <Button variant="outline" onClick={() => assignAllTasks()}>
              Continue to assign →
            </Button>
          </div>
          {identified.length ? (
            <div className="mt-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-steel">
                Required agents
              </p>
              <div className="flex flex-wrap gap-2">
                {identified.map((id) => (
                  <Link
                    key={id}
                    to={agentPaths[id]}
                    className="inline-flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm font-semibold text-navy hover:border-orange/40"
                  >
                    <img src={getAgentHero(id).src} alt="" className="size-7 rounded-md object-cover" />
                    {agents.find((a) => a.id === id)?.shortName}
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
        </Card>
      ) : null}

      {tab === 'coord' ? (
        <Card>
          <CardHeader
            title="Agent Coordination"
            description="Assign tasks to Legal, Market, Architecture, and Construction agents."
            action={
              <Button size="sm" loading={isLoading('assign')} onClick={() => assignAllTasks()}>
                Assign all
              </Button>
            }
          />
          <ProgressBar value={taskProgress} className="mb-4" />
          <ul className="space-y-2">
            {tasks.map((t) => {
              const spec = agents.find((a) => a.id === t.agentId)
              return (
                <li
                  key={t.id}
                  className="flex flex-col gap-3 rounded-xl border border-border px-3 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <button
                    type="button"
                    className="min-w-0 flex-1 text-left text-sm"
                    onClick={() =>
                      setResult(
                        `${t.title}\nAgent: ${spec?.name}\nStatus: ${t.status}\n${t.brief}${
                          t.dependsOn ? `\nDepends on: ${t.dependsOn}` : ''
                        }`,
                      )
                    }
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={statusToTone(t.status)}>{t.status}</Badge>
                      <span className="text-xs font-semibold text-steel">{spec?.shortName}</span>
                    </div>
                    <p className="mt-1 font-semibold text-navy">{t.title}</p>
                    <p className="text-xs text-steel">{t.brief}</p>
                  </button>
                  <div className="flex flex-wrap gap-2">
                    {t.status !== 'Done' && t.status !== 'In Progress' ? (
                      <Button size="sm" variant="secondary" onClick={() => startTask(t.id)}>
                        Start
                      </Button>
                    ) : null}
                    <Link
                      to={agentPaths[t.agentId]}
                      className="inline-flex h-9 items-center rounded-xl border border-border px-3 text-xs font-semibold text-navy hover:bg-canvas"
                    >
                      Open agent →
                    </Link>
                  </div>
                </li>
              )
            })}
          </ul>
        </Card>
      ) : null}

      {tab === 'transfer' ? (
        <Card>
          <CardHeader
            title="Data Transfer"
            description="Pass documents, reports, and outputs between agents."
          />
          <ul className="space-y-2">
            {transfers.map((x) => (
              <li
                key={x.id}
                className="flex flex-col gap-3 rounded-xl border border-border px-3 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <button
                  type="button"
                  className="min-w-0 flex-1 text-left text-sm"
                  onClick={() =>
                    setResult(
                      `${x.kind}\n${x.artifact}\n${x.from} → ${x.to}\nStatus: ${x.status}`,
                    )
                  }
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="info">{x.kind}</Badge>
                    <Badge tone={statusToTone(x.status)}>{x.status}</Badge>
                  </div>
                  <p className="mt-1 font-semibold text-navy">{x.artifact}</p>
                  <p className="text-xs text-steel">
                    {x.from} → {x.to}
                  </p>
                </button>
                {x.status !== 'Delivered' ? (
                  <Button size="sm" onClick={() => transferArtifact(x.id)}>
                    {x.status === 'In Transit' ? 'Mark delivered' : 'Send'}
                  </Button>
                ) : (
                  <span className="text-xs font-semibold text-success">Delivered</span>
                )}
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      {tab === 'workflow' ? (
        <div className="space-y-5">
          <Card>
            <CardHeader
              title="Workflow Management"
              description="Control which agent executes first and which executes next."
              action={
                <Button size="sm" onClick={advanceWorkflow}>
                  Advance current step
                </Button>
              }
            />
            <p className="mb-3 text-xs text-steel">
              Click an agent below to set it as first in the orchestration sequence.
            </p>
            <div className="mb-4 flex flex-wrap gap-2">
              {specialists.map((a) => (
                <Button
                  key={a.id}
                  size="sm"
                  variant={identified[0] === a.id ? 'primary' : 'outline'}
                  onClick={() => setExecutionOrder(a.id as SpecialistId)}
                >
                  First: {a.shortName}
                </Button>
              ))}
            </div>
            <ProgressBar value={runProgress} className="mb-3" />
            <ol className="space-y-2">
              {sample.workflow.map((step, idx) => {
                const linked = agents.find((a) => a.id === step.agentId)
                const isFocus = step.id === focusStep?.id
                return (
                  <li
                    key={step.id}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-3 text-sm ${
                      isFocus ? 'border-orange bg-orange-soft/40' : 'border-border'
                    }`}
                  >
                    <div>
                      <p className="font-semibold text-navy">
                        {idx + 1}. {step.label}
                        {isFocus ? ' · executing' : ''}
                      </p>
                      <p className="text-xs text-steel">{linked?.shortName ?? 'Intake'}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge tone={statusToTone(step.status)}>{step.status}</Badge>
                      {linked ? (
                        <Link to={linked.path} className="text-xs font-semibold text-orange hover:underline">
                          Open →
                        </Link>
                      ) : (
                        <Link
                          to="/agents/legal?tab=upload"
                          className="text-xs font-semibold text-orange hover:underline"
                        >
                          Intake →
                        </Link>
                      )}
                    </div>
                  </li>
                )
              })}
            </ol>
          </Card>
        </div>
      ) : null}

      {tab === 'validate' ? (
        <Card>
          <CardHeader
            title="Validation"
            description="Check agent outputs and send incomplete results back for review."
          />
          <ul className="space-y-2">
            {checks.map((c) => (
              <li
                key={c.id}
                className="flex flex-col gap-3 rounded-xl border border-border px-3 py-3 lg:flex-row lg:items-center lg:justify-between"
              >
                <button
                  type="button"
                  className="min-w-0 flex-1 text-left text-sm"
                  onClick={() =>
                    setResult(
                      `${c.output}\nAgent: ${c.agentId}\nVerdict: ${c.verdict}\n${c.note}`,
                    )
                  }
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={statusToTone(c.verdict === 'Pass' ? 'Passed' : c.verdict)}>{c.verdict}</Badge>
                    <span className="text-xs font-semibold uppercase tracking-wide text-steel">
                      {c.agentId}
                    </span>
                  </div>
                  <p className="mt-1 font-semibold text-navy">{c.output}</p>
                  <p className="text-xs text-steel">{c.note}</p>
                </button>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="secondary" onClick={() => validateOutput(c.id, 'Pass')}>
                    Accept
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => validateOutput(c.id, 'Incomplete')}>
                    Return
                  </Button>
                  <Link
                    to={agentPaths[c.agentId]}
                    className="inline-flex h-9 items-center rounded-xl border border-border px-3 text-xs font-semibold text-navy hover:bg-canvas"
                  >
                    Open →
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      {tab === 'report' ? (
        <Card>
          <CardHeader
            title="Final Reporting"
            description="Combine all agent outputs into one consolidated project report."
            action={
              <Button size="sm" loading={isLoading('report')} onClick={() => buildFinalReport()}>
                {reportReady ? 'Refresh report' : 'Generate report'}
              </Button>
            }
          />
          {!reportReady ? (
            <p className="rounded-xl border border-dashed border-border bg-canvas px-4 py-8 text-center text-sm text-steel">
              Generate the consolidated report after tasks, transfers, and validation have run.
            </p>
          ) : (
            <div className="space-y-3 text-sm">
              <div className="rounded-xl border border-orange/30 bg-orange-soft/40 px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-steel">Project report</p>
                <p className="mt-1 font-display text-lg font-semibold text-navy">{orchestrationRun.id}</p>
                <p className="mt-1 text-xs text-steel">{orchestrationRun.parcel}</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-border px-3 py-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-steel">Agents</p>
                  <p className="mt-1 font-semibold text-navy">{identified.length} engaged</p>
                </div>
                <div className="rounded-xl border border-border px-3 py-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-steel">Tasks done</p>
                  <p className="mt-1 font-semibold text-navy">{taskProgress}%</p>
                </div>
                <div className="rounded-xl border border-border px-3 py-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-steel">Transfers delivered</p>
                  <p className="mt-1 font-semibold text-navy">
                    {transfers.filter((t) => t.status === 'Delivered').length}/{transfers.length}
                  </p>
                </div>
                <div className="rounded-xl border border-border px-3 py-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-steel">Validations passed</p>
                  <p className="mt-1 font-semibold text-navy">
                    {checks.filter((c) => c.verdict === 'Pass').length}/{checks.length}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  leftIcon={<Eye className="size-3.5" />}
                  onClick={() => {
                    if (!reportText) setReportText(composeFinalReportText())
                    setReportPreviewOpen(true)
                    setResult(reportText ?? composeFinalReportText())
                  }}
                >
                  Preview report
                </Button>
                <Button
                  size="sm"
                  leftIcon={<Download className="size-3.5" />}
                  onClick={() => downloadFinalReport()}
                >
                  Download .txt
                </Button>
              </div>
            </div>
          )}

          <div className="mt-5">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-steel">
              Orchestration log
            </p>
            <ul className="space-y-1.5">
              {log.map((entry, i) => (
                <li key={`${entry}-${i}`} className="rounded-lg border border-border px-3 py-2 text-xs text-navy">
                  {entry}
                </li>
              ))}
            </ul>
          </div>
        </Card>
      ) : null}

      <Modal
        open={reportPreviewOpen}
        title="Consolidated project report"
        size="xl"
        onClose={() => setReportPreviewOpen(false)}
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setReportPreviewOpen(false)}>
              Close
            </Button>
            <Button size="sm" leftIcon={<Download className="size-3.5" />} onClick={() => downloadFinalReport()}>
              Download .txt
            </Button>
          </div>
        }
      >
        <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-navy">
          {reportText ?? 'Generate the report first.'}
        </pre>
      </Modal>
    </AgentPageShell>
  )
}
