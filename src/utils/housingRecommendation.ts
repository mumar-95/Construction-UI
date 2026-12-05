import type { DesignOption } from '@/types'

export type HousingType = '1 BHK' | '2 BHK' | '3 BHK' | 'Villa'

export interface SurveySketchInput {
  plotAcres: number
  frontageM: number
  roadWidthM: number
  zone: 'Residential dense' | 'Residential mid' | 'Peri-urban / plotted' | 'Mixed-use'
  shape: 'Regular' | 'Narrow deep' | 'Irregular'
  /** Source sketch file name when derived from upload. */
  sketchName?: string
}

export interface HousingRecommendation {
  plan: DesignOption
  score: number
  reasons: string[]
  surveySummary: string
  ranked: { type: HousingType; score: number }[]
}

export const housingCatalog: DesignOption[] = [
  {
    id: 'h-1bhk',
    name: '1 BHK Compact Homes',
    type: '1 BHK',
    units: 96,
    floors: 8,
    summary:
      'Compact 1 BHK stack for higher unit count on smaller / denser parcels with strong rental absorption.',
    image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1400&q=80',
    imageAlt: 'Compact one-bedroom apartment interior for 1 BHK plan',
  },
  {
    id: 'h-2bhk',
    name: '2 BHK Family Residences',
    type: '2 BHK',
    units: 120,
    floors: 10,
    summary:
      'Balanced 2 BHK family product — dual bedrooms with utility niche suited to mid-density residential belts.',
    image: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1400&q=80',
    imageAlt: 'Spacious two-bedroom apartment living room for 2 BHK plan',
  },
  {
    id: 'h-3bhk',
    name: '3 BHK Premium Residences',
    type: '3 BHK',
    units: 72,
    floors: 9,
    summary:
      'Larger 3 BHK plates for family upgraders — wider frontage and mid-to-large plot support deeper unit modules.',
    image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1400&q=80',
    imageAlt: 'Premium three-bedroom apartment living space for 3 BHK plan',
  },
  {
    id: 'h-villa',
    name: 'Gated Villa Cluster',
    type: 'Villa',
    units: 36,
    floors: 2,
    summary:
      'Low-density villa cluster with private sit-outs — best when plot is larger and peri-urban / plotted zoning applies.',
    image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1400&q=80',
    imageAlt: 'Premium gated villa exterior with landscaped frontage',
  },
]

export const defaultSurveySketch: SurveySketchInput = {
  plotAcres: 2.4,
  frontageM: 28,
  roadWidthM: 12,
  zone: 'Residential mid',
  shape: 'Regular',
}

function hashString(input: string): number {
  let h = 0
  for (let i = 0; i < input.length; i++) h = (h * 31 + input.charCodeAt(i)) >>> 0
  return h
}

/**
 * Demo sketch analysis: derives parcel readings from the uploaded survey file
 * (name keywords + size) so different sketches produce different recommendations.
 */
export function analyzeSurveySketchFile(file: File): SurveySketchInput {
  const name = file.name.toLowerCase()
  const key = `${file.name}:${file.size}:${file.lastModified}`
  const h = hashString(key)

  let zone: SurveySketchInput['zone'] = 'Residential mid'
  let shape: SurveySketchInput['shape'] = 'Regular'
  let plotAcres = 1.5 + ((h % 45) / 10) // 1.5 – 5.9
  let frontageM = 16 + (h % 36) // 16 – 51
  let roadWidthM = 7 + (h % 13) // 7 – 19

  if (/villa|farm|plot|peri|shamshabad|gated/.test(name)) {
    zone = 'Peri-urban / plotted'
    plotAcres = Math.max(plotAcres, 3.6)
    shape = /irregular|odd/.test(name) ? 'Irregular' : 'Regular'
  } else if (/dense|urban|city|highrise|1bhk|studio/.test(name)) {
    zone = 'Residential dense'
    plotAcres = Math.min(plotAcres, 2.2)
    frontageM = Math.min(frontageM, 28)
    shape = /narrow|lane/.test(name) ? 'Narrow deep' : shape
  } else if (/3bhk|premium|wide|frontage/.test(name)) {
    zone = 'Residential mid'
    frontageM = Math.max(frontageM, 34)
    plotAcres = Math.max(plotAcres, 2.8)
  } else if (/mixed|commercial|retail/.test(name)) {
    zone = 'Mixed-use'
  } else if (/narrow|strip|lane/.test(name)) {
    shape = 'Narrow deep'
    frontageM = Math.min(frontageM, 22)
  } else if (/irregular|jagged|odd/.test(name)) {
    shape = 'Irregular'
  }

  // Nudge by file size so re-uploads of different scans vary
  const sizeBump = (file.size % 17) / 10
  plotAcres = Number((plotAcres + sizeBump * 0.15).toFixed(1))
  frontageM = Math.round(frontageM + (file.size % 5))
  roadWidthM = Math.round(roadWidthM)

  return {
    plotAcres,
    frontageM,
    roadWidthM,
    zone,
    shape,
    sketchName: file.name,
  }
}

function scoreType(type: HousingType, survey: SurveySketchInput): { score: number; reasons: string[] } {
  let score = 40
  const reasons: string[] = []

  if (type === '1 BHK') {
    if (survey.plotAcres < 2) {
      score += 28
      reasons.push('Smaller plot from sketch favours compact 1 BHK stacking')
    } else if (survey.plotAcres < 3.5) {
      score += 12
      reasons.push('Mid-size sketch parcel can support 1 BHK but mid homes often absorb better')
    } else {
      score -= 8
      reasons.push('Larger sketch acreage under-uses density if locked only to 1 BHK')
    }
    if (survey.zone === 'Residential dense') {
      score += 22
      reasons.push('Sketch zoning reads dense residential — fits high-count 1 BHK')
    }
    if (survey.roadWidthM < 10) {
      score += 8
      reasons.push('Narrower approach on sketch still works for compact flats')
    }
    if (survey.shape === 'Narrow deep') {
      score += 10
      reasons.push('Narrow-deep sketch boundary suits slim 1 BHK floor plates')
    }
  }

  if (type === '2 BHK') {
    if (survey.plotAcres >= 1.5 && survey.plotAcres <= 4) {
      score += 26
      reasons.push('Sketch plot size aligns with balanced 2 BHK mid-rise absorption')
    }
    if (survey.zone === 'Residential mid' || survey.zone === 'Mixed-use') {
      score += 20
      reasons.push(`Sketch zone (${survey.zone}) commonly absorbs 2 BHK family units`)
    }
    if (survey.frontageM >= 24 && survey.frontageM < 40) {
      score += 14
      reasons.push('Sketch frontage supports efficient 2 BHK dual-core wings')
    }
    if (survey.roadWidthM >= 12) {
      score += 10
      reasons.push('Sketch ROW ≥12m supports mid-rise 2 BHK access')
    }
    if (survey.shape === 'Regular') {
      score += 8
      reasons.push('Regular sketch shape simplifies 2 BHK typical floors')
    }
  }

  if (type === '3 BHK') {
    if (survey.plotAcres >= 2.5) {
      score += 24
      reasons.push('Larger sketch parcel supports deeper 3 BHK modules')
    } else {
      score -= 10
      reasons.push('Sketch plot may be tight for efficient 3 BHK plates')
    }
    if (survey.frontageM >= 32) {
      score += 18
      reasons.push('Wide sketch frontage suits premium 3 BHK living depth')
    }
    if (survey.zone === 'Residential mid' || survey.zone === 'Mixed-use') {
      score += 12
      reasons.push('Upgrader demand for 3 BHK fits this sketch zone class')
    }
    if (survey.roadWidthM >= 12) {
      score += 10
      reasons.push('Adequate ROW on sketch for premium mid-rise')
    }
  }

  if (type === 'Villa') {
    if (survey.plotAcres >= 3.5) {
      score += 30
      reasons.push('Larger sketch acreage enables low-density villa clustering')
    } else if (survey.plotAcres >= 2.5) {
      score += 10
      reasons.push('Borderline sketch plot — villa possible at lower unit count')
    } else {
      score -= 20
      reasons.push('Sketch plot too small for viable villa cluster economics')
    }
    if (survey.zone === 'Peri-urban / plotted') {
      score += 28
      reasons.push('Sketch zoning peri-urban / plotted strongly favours villa')
    }
    if (survey.roadWidthM >= 9) {
      score += 8
      reasons.push('Approach on sketch adequate for gated villa access')
    }
    if (survey.shape === 'Irregular') {
      score += 6
      reasons.push('Irregular sketch edges can fold into villa landscaping / setbacks')
    }
  }

  return { score: Math.max(0, score), reasons }
}

export function recommendHousingFromSurvey(survey: SurveySketchInput): HousingRecommendation {
  const rankedFull = housingCatalog
    .map((plan) => {
      const { score, reasons } = scoreType(plan.type as HousingType, survey)
      return { plan, score, reasons }
    })
    .sort((a, b) => b.score - a.score)

  const best = rankedFull[0]
  const surveySummary = [
    survey.sketchName ? `Sketch file: ${survey.sketchName}` : 'Sketch: manual / sample readings',
    `Plot ${survey.plotAcres} acres · frontage ${survey.frontageM} m · road ${survey.roadWidthM} m`,
    `Zone: ${survey.zone} · Shape: ${survey.shape}`,
  ].join('\n')

  return {
    plan: best.plan,
    score: best.score,
    reasons: best.reasons.length
      ? best.reasons
      : ['Best overall fit from the provided survey sketch'],
    surveySummary,
    ranked: rankedFull.map((r) => ({ type: r.plan.type as HousingType, score: r.score })),
  }
}
