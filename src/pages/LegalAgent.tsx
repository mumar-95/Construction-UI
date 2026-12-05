import { AgentPageShell } from '@/components/agents/AgentPageShell'
import { AgentTabs } from '@/components/common/AgentTabs'
import { Badge, statusToTone } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { Card, CardHeader } from '@/components/common/Card'
import { FileUpload } from '@/components/common/FileUpload'
import { useDemo } from '@/context/DemoContext'
import {
  agents,
  legalDocumentRequests,
  legalJargon,
  legalRequiredData,
  legalSummary,
} from '@/data/mockData'
import { useDemoAction } from '@/hooks/useDemoAction'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

type LegalTab = 'upload' | 'data' | 'requests' | 'jargon'

const legalTabs: LegalTab[] = ['upload', 'data', 'requests', 'jargon']

export function LegalAgent() {
  const agent = agents.find((a) => a.id === 'legal')!
  const { run, isLoading } = useDemoAction('legal')
  const { setResult: setResultRaw, sample, resetEpoch } = useDemo()
  const setResult = (text: string | null) => setResultRaw(text, 'legal')
  const [searchParams] = useSearchParams()
  const initialTab = useMemo(() => {
    const q = searchParams.get('tab')
    return q && legalTabs.includes(q as LegalTab) ? (q as LegalTab) : 'upload'
  }, [searchParams])
  const [tab, setTab] = useState<LegalTab>(initialTab)
  const [requested, setRequested] = useState(false)
  const docs = sample.legalDocs

  useEffect(() => {
    setTab(initialTab)
  }, [initialTab])

  useEffect(() => {
    if (resetEpoch === 0) return
    setTab('upload')
    setRequested(false)
  }, [resetEpoch])

  return (
    <AgentPageShell
      agent={agent}
      howItWorks="Pre-screen land proposals, segregate required data, request missing documents, and generate feasibility with pros/cons plus GPA / development-agreement guidance."
      actions={
        <>
          <Button
            variant="outline"
            loading={isLoading('prescreen')}
            onClick={() =>
              run('prescreen', {
                successTitle: 'Land proposal pre-screened',
                resultText: `Pre-screen complete (sample)\n\nDocuments in pack: ${docs.length}\nMissing / attention: ${docs.filter((d) => d.status === 'Missing' || d.status === 'Requires Attention').length}\n\nNext: segregate required data and request missing documents.`,
              }).then(() => setTab('data'))
            }
          >
            Pre-screen Proposal
          </Button>
          <Button
            loading={isLoading('feasibility')}
            onClick={() =>
              run('feasibility', {
                successTitle: 'Feasibility report generated',
                resultText: `Land acquisition feasibility (sample)\n\n${legalSummary.feasibility}\n\nPros:\n- ${legalSummary.pros.join('\n- ')}\n\nCons:\n- ${legalSummary.cons.join('\n- ')}`,
              })
            }
          >
            Generate Feasibility Report
          </Button>
        </>
      }
    >
      <div className="mb-4">
        <AgentTabs
          agentId="legal"
          active={tab}
          tabs={
            [
              { id: 'upload', label: 'Upload' },
              { id: 'data', label: 'Required data' },
              { id: 'requests', label: 'Requests' },
              { id: 'jargon', label: 'GPA / Agreement' },
            ] as const
          }
          onChange={(id, label) => {
            setTab(id)
            setResult(`${label} — Legal Agent sample workspace.`)
          }}
        />
      </div>

      {tab === 'upload' ? (
        <Card>
          <CardHeader title="1. Upload land proposal" description="UI-only upload for the demo." />
          <FileUpload label="Upload land proposal & legal docs" />
          <Button
            className="mt-3"
            size="sm"
            variant="secondary"
            loading={isLoading('upload')}
            onClick={() =>
              run('upload', {
                successTitle: 'Proposal received',
                resultText: 'Land proposal pack received (demo). Ready to segregate required data.',
              })
            }
          >
            Confirm Upload
          </Button>
        </Card>
      ) : null}

      {tab === 'data' ? (
        <Card>
          <CardHeader title="2. Segregated required data" description="Plus document checklist." />
          <Button
            size="sm"
            className="mb-3"
            loading={isLoading('segregate')}
            onClick={() =>
              run('segregate', {
                successTitle: 'Required data segregated',
                resultText:
                  'Required data segregated (sample).\nCaptured: ownership, survey refs, zoning\nPartial: development agreement\nMissing: GPA\nNeeds review: encumbrance',
              })
            }
          >
            Segregate Required Data
          </Button>
          <ul className="mb-4 space-y-2">
            {legalRequiredData.map((row) => (
              <li key={row.key}>
                <button
                  type="button"
                  className="flex w-full items-center justify-between rounded-lg border border-border px-3 py-2 text-left text-sm hover:bg-canvas"
                  onClick={() => setResult(`${row.label}\nStatus: ${row.status}`)}
                >
                  <span className="font-medium text-navy">{row.label}</span>
                  <Badge tone={statusToTone(row.status)}>{row.status}</Badge>
                </button>
              </li>
            ))}
          </ul>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-steel">Checklist</p>
          <ul className="space-y-2">
            {docs.map((doc) => (
              <li key={doc.id}>
                <button
                  type="button"
                  className="flex w-full items-center justify-between rounded-lg border border-border px-3 py-2 text-left text-sm hover:bg-canvas"
                  onClick={() =>
                    setResult(
                      `${doc.name}\nStatus: ${doc.status}\nRequired: ${doc.required ? 'Yes' : 'Optional'}`,
                    )
                  }
                >
                  <span className="font-medium text-navy">{doc.name}</span>
                  <Badge tone={statusToTone(doc.status)}>{doc.status}</Badge>
                </button>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      {tab === 'requests' ? (
        <Card>
          <CardHeader title="3. Request additional documents" />
          <Button
            size="sm"
            className="mb-3"
            variant="outline"
            loading={isLoading('request')}
            onClick={() =>
              run('request', {
                successTitle: 'Document requests sent',
                resultText:
                  'Additional document requests (sample)\n\n' +
                  legalDocumentRequests.map((r) => `• ${r.document}`).join('\n'),
              }).then(() => setRequested(true))
            }
          >
            Request Additional Documents
          </Button>
          <ul className="space-y-2">
            {(requested ? legalDocumentRequests : legalDocumentRequests.slice(0, 1)).map((r) => (
              <li key={r.id}>
                <button
                  type="button"
                  className="w-full rounded-lg border border-border px-3 py-2 text-left text-sm hover:bg-canvas"
                  onClick={() => setResult(`${r.document}\n${r.reason}`)}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-navy">{r.document}</span>
                    <Badge tone="pending">{r.status}</Badge>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      {tab === 'jargon' ? (
        <Card>
          <CardHeader title="4. Development agreement & GPA" />
          <ul className="space-y-2">
            {legalJargon.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className="w-full rounded-lg border border-border px-3 py-2 text-left text-sm hover:bg-canvas"
                  onClick={() => setResult(`${item.term}\n\n${item.meaning}`)}
                >
                  <p className="font-semibold text-navy">{item.term}</p>
                  <p className="mt-1 line-clamp-2 text-xs text-steel">{item.meaning}</p>
                </button>
              </li>
            ))}
          </ul>
          <Button
            className="mt-3"
            size="sm"
            variant="secondary"
            loading={isLoading('gpa')}
            onClick={() =>
              run('gpa', {
                successTitle: 'Agreement pack outlined',
                resultText:
                  'Development agreement + GPA outline (sample)\n\nInclude parties, consideration / built-up share, timelines, GPA scope, and EC warranties.\nDemo only — not a legal draft.',
              })
            }
          >
            Outline Agreement / GPA Pack
          </Button>
        </Card>
      ) : null}
    </AgentPageShell>
  )
}
