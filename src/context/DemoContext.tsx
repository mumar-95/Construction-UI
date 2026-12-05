import { buildAgentResultSeed } from '@/data/agentResultSeeds'
import { agents } from '@/data/mockData'
import { workflowSample } from '@/data/workflowSample'
import type { WorkflowStep } from '@/types'
import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

type SampleState = Omit<typeof workflowSample, 'workflow'> & {
  workflow: WorkflowStep[]
}

interface DemoContextValue {
  sample: SampleState
  setWorkflow: (steps: WorkflowStep[]) => void
  /** Bumps whenever a full demo reset runs — agents remount local state from this. */
  resetEpoch: number
  /** Reset workflow, agent results, and notify all agent pages to start over. */
  resetAll: () => void
  resultScope: string
  setResultScope: (scope: string) => void
  result: string | null
  getResult: (scope: string) => string | null
  setResult: (text: string | null, scope?: string) => void
  refreshResultSeed: (scope?: string) => void
}

const DemoContext = createContext<DemoContextValue | null>(null)

/** Fresh run: Orchestration is focus; every later step waits. */
function freshWorkflow(): WorkflowStep[] {
  return workflowSample.workflow.map((s, idx) => ({
    ...s,
    status: idx === 0 ? 'In Progress' : 'Pending',
  }))
}

const resultScopes = [
  'dashboard',
  'documents',
  'reports',
  ...agents.map((a) => a.id),
]

function seedAllResults(): Record<string, string | null> {
  const next: Record<string, string | null> = {}
  for (const scope of resultScopes) {
    next[scope] = buildAgentResultSeed(scope)
  }
  next.dashboard = [
    'Workflow reset — all agents start from the beginning.',
    'Focus: Orchestration (In Progress).',
    'Land Proposal → Legal → Market → Architecture → Construction → Testing are Pending.',
    '',
    'Open Orchestration to parse a new request, or click a workflow step to begin.',
  ].join('\n')
  return next
}

export function DemoProvider({ children }: { children: ReactNode }) {
  const [workflow, setWorkflowState] = useState<WorkflowStep[]>(() => freshWorkflow())
  const [resetEpoch, setResetEpoch] = useState(0)
  const [resultScope, setResultScopeState] = useState('dashboard')
  const [results, setResults] = useState<Record<string, string | null>>(() => seedAllResults())

  const sample = useMemo<SampleState>(
    () => ({
      ...workflowSample,
      workflow,
    }),
    [workflow],
  )

  const setWorkflow = useCallback((steps: WorkflowStep[]) => {
    setWorkflowState(steps.map((s) => ({ ...s })))
  }, [])

  const ensureSeed = useCallback((scope: string) => {
    setResults((prev) => {
      if (prev[scope] != null) return prev
      return { ...prev, [scope]: buildAgentResultSeed(scope) }
    })
  }, [])

  const setResultScope = useCallback(
    (scope: string) => {
      setResultScopeState(scope)
      ensureSeed(scope)
    },
    [ensureSeed],
  )

  const setResult = useCallback(
    (text: string | null, scope?: string) => {
      const key = scope ?? resultScope
      setResults((prev) => ({ ...prev, [key]: text }))
    },
    [resultScope],
  )

  const getResult = useCallback((scope: string) => results[scope] ?? null, [results])

  const refreshResultSeed = useCallback(
    (scope?: string) => {
      const key = scope ?? resultScope
      setResults((prev) => ({ ...prev, [key]: buildAgentResultSeed(key) }))
    },
    [resultScope],
  )

  const resetAll = useCallback(() => {
    setWorkflowState(freshWorkflow())
    setResults(seedAllResults())
    setResetEpoch((n) => n + 1)
  }, [])

  const value = useMemo(
    () => ({
      sample,
      setWorkflow,
      resetEpoch,
      resetAll,
      resultScope,
      setResultScope,
      result: results[resultScope] ?? null,
      getResult,
      setResult,
      refreshResultSeed,
    }),
    [
      sample,
      setWorkflow,
      resetEpoch,
      resetAll,
      resultScope,
      setResultScope,
      results,
      getResult,
      setResult,
      refreshResultSeed,
    ],
  )

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>
}

export function useResultScope(scope: string) {
  const { setResultScope, getResult, setResult, refreshResultSeed, resultScope } = useDemo()

  useLayoutEffect(() => {
    setResultScope(scope)
  }, [scope, setResultScope])

  return {
    result: getResult(scope),
    setResult: (text: string | null) => setResult(text, scope),
    refreshResultSeed: () => refreshResultSeed(scope),
    isActiveScope: resultScope === scope,
  }
}

export function useDemo() {
  const ctx = useContext(DemoContext)
  if (!ctx) throw new Error('useDemo must be used within DemoProvider')
  return ctx
}
