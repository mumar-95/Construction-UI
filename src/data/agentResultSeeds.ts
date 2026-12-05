import {
  agents,
  constructionStages,
  legalDocuments,
  materials,
  orchestrationHandoffs,
  orchestrationRun,
  testCases,
  vendors,
} from '@/data/mockData'
import { workflowSample } from '@/data/workflowSample'

/** Fresh, agent-specific sample result text derived from current mock data. */
export function buildAgentResultSeed(scope: string): string {
  switch (scope) {
    case 'orchestration': {
      const open = orchestrationHandoffs.filter((h) => h.status !== 'Completed').length
      const focus = workflowSample.workflow.find((s) => s.status === 'In Progress')
      return [
        `${agents.find((a) => a.id === 'orchestration')?.name ?? 'Orchestration'} — live sample`,
        `Run: ${orchestrationRun.id}`,
        `Parcel: ${orchestrationRun.parcel}`,
        `Focus: ${focus?.label ?? orchestrationRun.focus}`,
        `Open handoffs: ${open}`,
        '',
        'Click Refresh Sequence or a workflow step to update this panel.',
      ].join('\n')
    }
    case 'legal': {
      const docs = workflowSample.legalDocs
      const missing = docs.filter((d) => d.status === 'Missing' || d.status === 'Requires Attention')
      return [
        'Legal Agent — live sample',
        `Docs in pack: ${docs.length} (canonical list: ${legalDocuments.length})`,
        `Needs attention: ${missing.length}`,
        missing.length ? `• ${missing.map((d) => d.name).join('\n• ')}` : '• Pack clear',
        '',
        'Run Pre-screen Proposal or open Required data to refresh this result.',
      ].join('\n')
    }
    case 'market': {
      const rates = workflowSample.marketRates
      const best = workflowSample.comparisons.find((c) => c.recommended) ?? workflowSample.comparisons[0]
      return [
        'Market & Sales Agent — live sample',
        `Portal listings loaded: ${rates.length}`,
        `Default tip: ${best?.type} @ ${best?.profitPct}% profit (before your area inputs)`,
        '',
        'Enter Area analysis and click Recommend Project Type for a dynamic ranking.',
      ].join('\n')
    }
    case 'architecture': {
      const designs = workflowSample.designs
      return [
        'Architecture Agent — live sample',
        `Catalog: ${designs.map((d) => d.type).join(', ')}`,
        '',
        'Confirm survey sketch parameters, then Propose Housing Plan.',
        'Recommendation is dynamic (1 BHK / 2 BHK / 3 BHK / Villa) from the sketch.',
      ].join('\n')
    }
    case 'construction': {
      const active = constructionStages.filter((s) => s.status === 'In Progress')
      const low = materials.filter((m) => m.status === 'Low' || m.status === 'Critical')
      return [
        'Construction Agent — live sample',
        `Vendors on roster: ${vendors.length} · Active: ${vendors.filter((v) => v.status === 'Active').length}`,
        `Stages in progress: ${active.map((s) => s.name).join(', ') || 'none'}`,
        `Stock alerts: ${low.length ? low.map((m) => m.name).join(', ') : 'none'}`,
        '',
        'Open Vendors or Generate CCTV Daily Report to refresh this result.',
      ].join('\n')
    }
    case 'testing': {
      const passed = testCases.filter((t) => t.status === 'Passed').length
      const failed = testCases.filter((t) => t.status === 'Failed').length
      const pending = testCases.filter((t) => t.status === 'Pending').length
      return [
        'Testing Agent — live sample',
        `Suite: ${testCases.length} cases · Pass ${passed} · Fail ${failed} · Pending ${pending}`,
        '',
        'Choose an agent and run Validate Selected Agent to update this panel.',
      ].join('\n')
    }
    case 'dashboard': {
      const steps = workflowSample.workflow
      const inProgress = steps.filter((s) => s.status === 'In Progress').length
      return [
        'Dashboard — live sample',
        `Agents: ${agents.length} · Workflow steps: ${steps.length} (${inProgress} in progress)`,
        `Latest: ${workflowSample.activities[0]?.text ?? '—'}`,
        '',
        'Click a workflow step or agent card to update this result.',
      ].join('\n')
    }
    case 'documents':
      return [
        'Documents — live sample',
        'Filter or preview a document to see agent-linked sample output here.',
      ].join('\n')
    case 'reports':
      return [
        'Reports — live sample',
        'Preview opens a full on-screen report. Download saves a .txt file to your device.',
      ].join('\n')
    default:
      return 'Sample workspace ready. Click an action to see dynamic output here.'
  }
}
