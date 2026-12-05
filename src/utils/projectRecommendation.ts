import type { PropertyComparison } from '@/types'

export type AreaDemand = 'High' | 'Medium' | 'Low'
export type AreaZone = 'Residential' | 'Mixed-use' | 'Commercial corridor' | 'Peri-urban / plotted'

export interface AreaAnalysisInput {
  areaName: string
  plotAcres: number
  /** Saleable / developable share of plot (0–1). */
  saleableRatio: number
  zone: AreaZone
  demand: AreaDemand
  /** Optional user override of achievable sale rate ₹/sq.ft by type. */
  villaRate: number
  apartmentRate: number
  commercialRate: number
  /** Soft preference — does not override profitability, only breaks ties / notes. */
  preference: 'Any' | 'Villa' | 'Apartment' | 'Commercial'
}

export interface ProjectScenario extends PropertyComparison {
  rationale: string[]
  score: number
  builtUpSqft: number
  costPerSqft: number
}

const FAR_BY_ZONE: Record<AreaZone, { villa: number; apartment: number; commercial: number }> = {
  Residential: { villa: 1.2, apartment: 2.4, commercial: 1.5 },
  'Mixed-use': { villa: 1.0, apartment: 2.75, commercial: 2.2 },
  'Commercial corridor': { villa: 0.8, apartment: 2.0, commercial: 3.0 },
  'Peri-urban / plotted': { villa: 1.5, apartment: 1.8, commercial: 1.2 },
}

const COST_PSF: Record<string, number> = {
  Villa: 5200,
  Apartment: 4800,
  Commercial: 6100,
}

const DEMAND_BOOST: Record<AreaDemand, Record<string, number>> = {
  High: { Villa: 1.6, Apartment: 1.4, Commercial: 1.5 },
  Medium: { Villa: 1.0, Apartment: 1.0, Commercial: 1.0 },
  Low: { Villa: 0.7, Apartment: 0.85, Commercial: 0.75 },
}

const ZONE_FIT: Record<AreaZone, Record<string, number>> = {
  Residential: { Villa: 2.2, Apartment: 1.8, Commercial: 0.6 },
  'Mixed-use': { Villa: 1.2, Apartment: 1.6, Commercial: 1.8 },
  'Commercial corridor': { Villa: 0.5, Apartment: 1.0, Commercial: 2.4 },
  'Peri-urban / plotted': { Villa: 2.4, Apartment: 1.1, Commercial: 0.7 },
}

/** ~43,560 sq.ft per acre. */
const SQFT_PER_ACRE = 43560

function formatCr(inr: number): string {
  const cr = inr / 1e7
  return `₹${cr.toFixed(cr >= 10 ? 0 : 1)} Cr`
}

function buildScenario(
  type: 'Villa' | 'Apartment' | 'Commercial',
  name: string,
  rate: number,
  input: AreaAnalysisInput,
): ProjectScenario {
  const far = FAR_BY_ZONE[input.zone][type.toLowerCase() as 'villa' | 'apartment' | 'commercial']
  const plotSqft = input.plotAcres * SQFT_PER_ACRE
  const builtUpSqft = Math.round(plotSqft * input.saleableRatio * far)
  const costPerSqft = COST_PSF[type]
  const revenue = builtUpSqft * rate
  const cost = builtUpSqft * costPerSqft
  const profitPct = cost > 0 ? Number((((revenue - cost) / cost) * 100).toFixed(1)) : 0

  const demandBoost = DEMAND_BOOST[input.demand][type]
  const zoneFit = ZONE_FIT[input.zone][type]
  const prefBoost = input.preference === type ? 1.5 : input.preference === 'Any' ? 0 : -0.3
  const score = Number((profitPct * 0.55 + zoneFit * 8 + demandBoost * 6 + prefBoost * 4).toFixed(1))

  const rationale: string[] = [
    `${input.areaName || 'Area'}: ${input.zone} · demand ${input.demand}`,
    `Plot ${input.plotAcres} acre(s) · saleable ${Math.round(input.saleableRatio * 100)}% · FAR≈${far}`,
    `Built-up ~${builtUpSqft.toLocaleString('en-IN')} sq.ft @ ₹${rate.toLocaleString('en-IN')}/sq.ft`,
    `Est. construction ₹${costPerSqft.toLocaleString('en-IN')}/sq.ft → profit ${profitPct}%`,
  ]

  if (zoneFit >= 2) rationale.push(`Strong zone fit for ${type.toLowerCase()} in this belt`)
  if (zoneFit < 1) rationale.push(`Weaker zoning fit — absorption risk for ${type.toLowerCase()}`)
  if (input.demand === 'High') rationale.push('High local demand lifts absorption assumptions')
  if (input.preference === type) rationale.push('Aligned with your stated preference')

  return {
    id: `scenario-${type.toLowerCase()}`,
    name,
    type,
    rate,
    revenue: formatCr(revenue),
    cost: formatCr(cost),
    profitPct,
    score,
    builtUpSqft,
    costPerSqft,
    rationale,
  }
}

export const defaultAreaAnalysis: AreaAnalysisInput = {
  areaName: 'Shamshabad peri-urban belt',
  plotAcres: 4.5,
  saleableRatio: 0.65,
  zone: 'Peri-urban / plotted',
  demand: 'High',
  villaRate: 9800,
  apartmentRate: 8200,
  commercialRate: 11200,
  preference: 'Any',
}

export function recommendFromAreaAnalysis(input: AreaAnalysisInput): {
  scenarios: ProjectScenario[]
  recommended: ProjectScenario
  summary: string
} {
  const scenarios = [
    buildScenario('Villa', 'Premium Villa Cluster', input.villaRate, input),
    buildScenario('Apartment', 'G+11 Mid-rise Apartments', input.apartmentRate, input),
    buildScenario('Commercial', 'Neighbourhood Retail + Office', input.commercialRate, input),
  ]
    .map((s) => ({ ...s }))
    .sort((a, b) => b.score - a.score)

  const recommended = { ...scenarios[0], recommended: true }
  const ranked = scenarios.map((s, i) => (i === 0 ? recommended : { ...s, recommended: false }))

  const summary = [
    `Area analysis: ${input.areaName || 'Unnamed area'}`,
    `Zone: ${input.zone} · Demand: ${input.demand} · Plot: ${input.plotAcres} acres`,
    '',
    `Recommended: ${recommended.name} (${recommended.type})`,
    `Profitability: ${recommended.profitPct}% · Score: ${recommended.score}`,
    `Revenue ${recommended.revenue} · Cost ${recommended.cost}`,
    '',
    'Why this wins:',
    ...recommended.rationale.map((r) => `• ${r}`),
    '',
    'Full ranking:',
    ...ranked.map(
      (s, i) =>
        `${i + 1}. ${s.type} — profit ${s.profitPct}% · score ${s.score} · ${s.revenue} rev`,
    ),
  ].join('\n')

  return { scenarios: ranked, recommended, summary }
}
