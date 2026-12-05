import type { ReportItem } from '@/types'
import { getAgentName } from '@/data/mockData'

export interface ReportDocument {
  report: ReportItem
  agentName: string
  sections: { heading: string; body: string }[]
  footer: string
}

export function buildReportDocument(report: ReportItem): ReportDocument {
  const agentName = getAgentName(report.agent)
  const baseMeta = [
    `Report: ${report.title}`,
    `Type: ${report.type}`,
    `Agent: ${agentName}`,
    `Project: ${report.projectId}`,
    `Generated: ${report.generatedAt}`,
    `Status: ${report.status}`,
  ].join('\n')

  const byAgent: Record<string, { heading: string; body: string }[]> = {
    orchestration: [
      {
        heading: 'Executive summary',
        body: 'Orchestration coordinated Legal, Market, Architecture, and Construction for Survey No. 128/A Shamshabad. Handoffs completed for typology lock and vendor / RMC baseline.',
      },
      {
        heading: 'Agents engaged',
        body: 'Legal · Market & Sales · Architecture · Construction · Testing',
      },
      {
        heading: 'Key outcomes',
        body: 'Feasibility packet accepted · Market product tilt locked · Housing plan recommended from survey sketch · Vendor roster and stage plan staged for site start.',
      },
      {
        heading: 'Open items',
        body: 'Confirm final GPA / DA clauses before land closure. Refresh CCTV daily report after first pour window.',
      },
    ],
    legal: [
      {
        heading: 'Executive summary',
        body: 'Title chain for Survey No. 128/A is provisionally clear subject to mutation update and EC to date. Development agreement / GPA path recommended for acquisition.',
      },
      {
        heading: 'Pros',
        body: 'Clear survey sketch linkage · Approach road adequate · Zoning compatible with mid-rise residential · Seller cooperative on GPA draft.',
      },
      {
        heading: 'Cons / risks',
        body: 'Pending latest EC · One historical GPA still under verification · Setback confirmation needed against local building bye-laws.',
      },
      {
        heading: 'Recommended next actions',
        body: 'Obtain fresh EC · Complete mutation · Legal review of GPA / DA schedules · Flag missing affidavits before market handoff.',
      },
    ],
    market: [
      {
        heading: 'Executive summary',
        body: 'Area analysis for Shamshabad peri-urban belt favours mid-rise residential absorption over pure commercial for this parcel size and frontage.',
      },
      {
        heading: 'Demand signals',
        body: '2 BHK / 3 BHK family product shows strongest enquiry mix. Villa cluster viable only on larger plotted acreage with gated positioning.',
      },
      {
        heading: 'Pricing & absorption',
        body: 'Indicative ticket aligns with local mid-segment. Absorption assumed 18–24 months for a mid-rise stack; commercial yield thinner on this approach road class.',
      },
      {
        heading: 'Recommendation',
        body: 'Proceed with residential product tilt; feed typology into Architecture for sketch-based housing plan lock.',
      },
    ],
    architecture: [
      {
        heading: 'Executive summary',
        body: 'Housing recommendation is derived dynamically from the uploaded survey sketch (plot, frontage, ROW, zone, shape). Catalog limited to 1 BHK / 2 BHK / 3 BHK / Villa.',
      },
      {
        heading: 'Sketch-derived readings (sample)',
        body: 'Plot ~2.4 acres · frontage ~28 m · approach ~12 m · Residential mid · Regular parcel.',
      },
      {
        heading: 'Recommended plan',
        body: 'Top-ranked option from live scoring is locked after Confirm Sketch → Propose Housing Plan. Layout preview uses the selected product imagery.',
      },
      {
        heading: 'Next actions',
        body: 'Freeze typical floor plate · Issue BOQ seed to Construction · Share massing with Market for pricing packs.',
      },
    ],
    construction: [
      {
        heading: 'Executive summary',
        body: 'Indian vendor roster active for cement, TMT, RMC, AAC, and MEP. Deliveries board tracks PO lines; GRN updates site stock.',
      },
      {
        heading: 'Vendors & deliveries',
        body: 'Sample open lines include TMT Fe500D (in transit), OPC 53 (scheduled), RMC M25 (attention), AAC blocks (scheduled). Draft PO from vendor detail adds new delivery rows.',
      },
      {
        heading: 'Progress',
        body: 'RCC structural frame in progress. CCTV AI daily report (demo) covers gate deliveries, yard movement, and stage flags.',
      },
      {
        heading: 'Next actions',
        body: 'Clear RMC attention flag · Confirm next pour window · Refresh daily CCTV report after Level 9 formwork.',
      },
    ],
    testing: [
      {
        heading: 'Executive summary',
        body: 'Validation suite checks agent availability, handoff contracts, and sample output completeness across the workflow.',
      },
      {
        heading: 'Suite snapshot',
        body: 'Cases cover Orchestration parse/assign, Legal feasibility, Market recommendation, Architecture sketch lock, Construction vendor/CCTV path.',
      },
      {
        heading: 'Findings',
        body: 'Most paths pass in the demo cycle. Queued cases wait on unexecuted CCTV daily report or draft architecture pack.',
      },
      {
        heading: 'Next actions',
        body: 'Re-run failed/pending cases after agents refresh sample results · Attach suite summary to orchestration final report.',
      },
    ],
  }

  const sections = byAgent[report.agent] ?? [
    {
      heading: 'Executive summary',
      body: `${report.title} — sample findings and recommended next actions from ${agentName}.`,
    },
  ]

  return {
    report,
    agentName,
    sections: [{ heading: 'Document control', body: baseMeta }, ...sections],
    footer: 'BuildPilot AI · Demo report — generated for frontend walkthrough only.',
  }
}

export function reportToPlainText(doc: ReportDocument): string {
  const lines = [
    'BuildPilot AI',
    doc.report.title,
    '='.repeat(Math.min(48, doc.report.title.length + 14)),
    '',
    ...doc.sections.flatMap((s) => [s.heading.toUpperCase(), s.body, '']),
    doc.footer,
  ]
  return lines.join('\n')
}

/** Trigger a real browser download of the report as a .txt file. */
export function downloadReportFile(doc: ReportDocument) {
  const text = reportToPlainText(doc)
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const safe = doc.report.title.replace(/[^\w\-]+/g, '_').replace(/_+/g, '_')
  const a = document.createElement('a')
  a.href = url
  a.download = `${safe || 'BuildPilot_Report'}.txt`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

export function downloadTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename.endsWith('.txt') ? filename : `${filename}.txt`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
