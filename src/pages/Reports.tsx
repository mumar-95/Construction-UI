import { Badge, statusToTone } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { DemoBanner } from '@/components/common/DemoBanner'
import { Modal } from '@/components/common/Modal'
import { PageHeader } from '@/components/common/PageHeader'
import { ResultPanel } from '@/components/common/ResultPanel'
import { AgentHeroBanner } from '@/components/common/TabMedia'
import { useResultScope } from '@/context/DemoContext'
import { getAgentHero } from '@/data/agentMedia'
import { getAgentName, reports } from '@/data/mockData'
import { useDemoAction } from '@/hooks/useDemoAction'
import type { ReportItem } from '@/types'
import {
  buildReportDocument,
  downloadReportFile,
  reportToPlainText,
  type ReportDocument,
} from '@/utils/reportContent'
import { Download, Eye } from 'lucide-react'
import { useState } from 'react'

const reportsHero = {
  src: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1400&q=80',
  alt: 'Executive reporting dashboard for construction programme',
  caption: 'Feasibility, market, architecture, site & validation reports',
}

export function Reports() {
  const { result, setResult } = useResultScope('reports')
  const { run, isLoading } = useDemoAction('reports')
  const [previewDoc, setPreviewDoc] = useState<ReportDocument | null>(null)

  function openPreview(report: ReportItem) {
    const doc = buildReportDocument(report)
    setPreviewDoc(doc)
    return run(`preview-${report.id}`, {
      successTitle: 'Report preview open',
      successDescription: report.title,
      resultText: reportToPlainText(doc),
    })
  }

  function downloadReport(report: ReportItem) {
    const doc = buildReportDocument(report)
    downloadReportFile(doc)
    return run(`dl-${report.id}`, {
      successTitle: 'Download started',
      successDescription: `${report.title}.txt`,
      resultText: [
        `Downloaded: ${report.title}.txt`,
        '',
        reportToPlainText(doc),
      ].join('\n'),
    })
  }

  return (
    <div className="animate-fade-in space-y-5">
      <PageHeader
        title="Reports"
        description="Preview full sample reports in a modal, or download them as .txt files."
      />
      <AgentHeroBanner media={reportsHero} eyebrow="Library" title="Agent reports" />
      <DemoBanner>
        Preview opens an on-screen report. Download saves a real .txt file to your device (demo content).
      </DemoBanner>

      <div className="grid gap-3 md:grid-cols-2">
        {reports.map((report) => {
          const hero = getAgentHero(report.agent)
          const canUse = report.status !== 'Queued'
          return (
            <div key={report.id} className="overflow-hidden rounded-xl border border-border bg-white shadow-card">
              <img src={hero.src} alt={hero.alt} className="h-36 w-full object-cover" loading="lazy" />
              <div className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    className="text-left"
                    onClick={() =>
                      setResult(
                        `${report.title}\nType: ${report.type}\nAgent: ${getAgentName(report.agent)}\nStatus: ${report.status}\nGenerated: ${report.generatedAt}`,
                      )
                    }
                  >
                    <h3 className="font-semibold text-navy">{report.title}</h3>
                    <p className="mt-1 text-sm text-steel">
                      {report.type} · {report.generatedAt}
                    </p>
                  </button>
                  <Badge tone={statusToTone(report.status)}>{report.status}</Badge>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    leftIcon={<Eye className="size-3.5" />}
                    loading={isLoading(`preview-${report.id}`)}
                    disabled={!canUse}
                    onClick={() => openPreview(report)}
                  >
                    Preview
                  </Button>
                  <Button
                    size="sm"
                    leftIcon={<Download className="size-3.5" />}
                    loading={isLoading(`dl-${report.id}`)}
                    disabled={!canUse}
                    onClick={() => downloadReport(report)}
                  >
                    Download
                  </Button>
                </div>
                {!canUse ? (
                  <p className="mt-2 text-[11px] text-steel">Queued — available after the validation suite runs.</p>
                ) : null}
              </div>
            </div>
          )
        })}
      </div>

      <ResultPanel title="Sample result · Reports" text={result} />

      <Modal
        open={!!previewDoc}
        title={previewDoc?.report.title ?? 'Report preview'}
        size="xl"
        onClose={() => setPreviewDoc(null)}
        footer={
          previewDoc ? (
            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setPreviewDoc(null)}>
                Close
              </Button>
              <Button
                size="sm"
                leftIcon={<Download className="size-3.5" />}
                onClick={() => {
                  downloadReportFile(previewDoc)
                  setResult(
                    [`Downloaded: ${previewDoc.report.title}.txt`, '', reportToPlainText(previewDoc)].join(
                      '\n',
                    ),
                  )
                }}
              >
                Download .txt
              </Button>
            </div>
          ) : null
        }
      >
        {previewDoc ? (
          <div className="space-y-5 text-left">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={statusToTone(previewDoc.report.status)}>{previewDoc.report.status}</Badge>
              <Badge tone="info">{previewDoc.agentName}</Badge>
              <span className="text-xs text-steel">{previewDoc.report.type}</span>
            </div>
            {previewDoc.sections.map((section) => (
              <section key={section.heading}>
                <h4 className="font-display text-sm font-semibold text-navy">{section.heading}</h4>
                <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-steel">{section.body}</p>
              </section>
            ))}
            <p className="border-t border-border pt-3 text-[11px] text-steel">{previewDoc.footer}</p>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
