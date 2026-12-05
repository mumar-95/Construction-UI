import { AgentPageShell } from '@/components/agents/AgentPageShell'
import { AgentTabs } from '@/components/common/AgentTabs'
import { Badge } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { Card, CardHeader } from '@/components/common/Card'
import { FileUpload } from '@/components/common/FileUpload'
import { useDemo } from '@/context/DemoContext'
import { agents } from '@/data/mockData'
import { useDemoAction } from '@/hooks/useDemoAction'
import {
  analyzeSurveySketchFile,
  defaultSurveySketch,
  recommendHousingFromSurvey,
  type HousingRecommendation,
  type SurveySketchInput,
} from '@/utils/housingRecommendation'
import { useEffect, useMemo, useState } from 'react'

export function ArchitectureAgent() {
  const agent = agents.find((a) => a.id === 'architecture')!
  const { run, isLoading } = useDemoAction('architecture')
  const { setResult: setResultRaw, resetEpoch } = useDemo()
  const setResult = (text: string | null) => setResultRaw(text, 'architecture')

  const [sketchFile, setSketchFile] = useState<File | null>(null)
  const [sketchReady, setSketchReady] = useState(false)
  const [survey, setSurvey] = useState<SurveySketchInput>(defaultSurveySketch)
  const [recommendation, setRecommendation] = useState<HousingRecommendation | null>(null)
  const [showPlan, setShowPlan] = useState(false)
  const [tab, setTab] = useState<'sketch' | 'plans' | 'preview'>('sketch')

  /** Live recommendation always tracks the current sketch-derived survey. */
  const liveRecommendation = useMemo(() => recommendHousingFromSurvey(survey), [survey])

  useEffect(() => {
    if (resetEpoch === 0) return
    setSketchFile(null)
    setSketchReady(false)
    setSurvey(defaultSurveySketch)
    setRecommendation(null)
    setShowPlan(false)
    setTab('sketch')
  }, [resetEpoch])

  function applySketchFile(files: File[]) {
    const file = files[0]
    if (!file) {
      setSketchFile(null)
      setSketchReady(false)
      setSurvey(defaultSurveySketch)
      setRecommendation(null)
      setShowPlan(false)
      return
    }
    const derived = analyzeSurveySketchFile(file)
    setSketchFile(file)
    setSurvey(derived)
    setSketchReady(false)
    setRecommendation(null)
    setShowPlan(false)
    setResult(
      [
        'Survey sketch analysed (demo)',
        `File: ${file.name}`,
        '',
        `Derived plot: ${derived.plotAcres} acres`,
        `Frontage: ${derived.frontageM} m · Road: ${derived.roadWidthM} m`,
        `Zone: ${derived.zone} · Shape: ${derived.shape}`,
        '',
        `Live tip → ${recommendHousingFromSurvey(derived).plan.type} currently scores highest`,
        'Confirm sketch, then Propose Housing Plan to lock the recommendation.',
      ].join('\n'),
    )
  }

  function updateSurvey<K extends keyof SurveySketchInput>(key: K, value: SurveySketchInput[K]) {
    setSurvey((prev) => ({ ...prev, [key]: value }))
    setRecommendation(null)
    setShowPlan(false)
  }

  function proposeFromSketch() {
    const result = recommendHousingFromSurvey(survey)
    setRecommendation(result)
    setShowPlan(false)
    return run('propose', {
      successTitle: `Recommended: ${result.plan.type}`,
      successDescription: `Dynamic fit score ${result.score} from this survey sketch.`,
      resultText: [
        'Housing recommendation from survey sketch (dynamic)',
        '',
        result.surveySummary,
        '',
        `Recommended: ${result.plan.name} (${result.plan.type})`,
        `Units: ${result.plan.units} · Floors: ${result.plan.floors}`,
        `Fit score: ${result.score}`,
        '',
        'Scoreboard from this sketch:',
        ...result.ranked.map((r) => `• ${r.type}: ${r.score}`),
        '',
        'Why this plan:',
        ...result.reasons.map((r) => `• ${r}`),
        '',
        result.plan.summary,
      ].join('\n'),
    }).then(() => setTab('plans'))
  }

  return (
    <AgentPageShell
      agent={agent}
      howItWorks="Upload a survey sketch — parcel readings are derived from that file, and the recommended housing plan (1 BHK / 2 BHK / 3 BHK / Villa) updates dynamically."
      actions={
        <>
          <Button
            variant="outline"
            loading={isLoading('propose')}
            disabled={!sketchReady}
            onClick={() => proposeFromSketch()}
          >
            Propose Housing Plan
          </Button>
          <Button
            loading={isLoading('preview')}
            disabled={!recommendation}
            onClick={() => {
              if (!recommendation) return
              return run('preview', {
                successTitle: 'Layout preview ready',
                resultText: `Layout preview: ${recommendation.plan.name}\nType: ${recommendation.plan.type}\nFrom sketch: ${survey.sketchName ?? 'sample readings'}\n${recommendation.plan.summary}`,
              }).then(() => {
                setShowPlan(true)
                setTab('preview')
              })
            }}
          >
            Generate Layout Preview
          </Button>
        </>
      }
    >
      <div className="mb-4">
        <AgentTabs
          agentId="architecture"
          active={tab}
          tabs={
            [
              { id: 'sketch', label: 'Survey sketch' },
              { id: 'plans', label: 'Recommended plan' },
              { id: 'preview', label: 'Preview' },
            ] as const
          }
          onChange={(id, label) => {
            setTab(id)
            setResult(`${label} — Architecture Agent sample workspace.`)
          }}
        />
      </div>

      {tab === 'sketch' ? (
        <div className="space-y-5">
          <Card>
            <CardHeader
              title="1. Provide survey sketch"
              description="Upload a sketch file. Different files (name / size) derive different parcel readings and recommendations."
            />
            <FileUpload
              label="Upload survey sketch"
              accept=".png,.jpg,.jpeg,.pdf"
              multiple={false}
              onFiles={applySketchFile}
            />
            <p className="mt-2 text-xs text-steel">
              Tip: try filenames like <span className="font-semibold text-navy">villa-plot.pdf</span>,{' '}
              <span className="font-semibold text-navy">dense-1bhk.png</span>,{' '}
              <span className="font-semibold text-navy">wide-3bhk-frontage.jpg</span>, or{' '}
              <span className="font-semibold text-navy">narrow-lane-survey.pdf</span> to see different outcomes.
            </p>
            <Button
              className="mt-4"
              size="sm"
              variant="secondary"
              disabled={!sketchFile}
              loading={isLoading('sketch')}
              onClick={() =>
                run('sketch', {
                  successTitle: 'Survey sketch locked',
                  resultText: [
                    'Survey sketch confirmed — recommendation will use these derived readings',
                    survey.sketchName ? `File: ${survey.sketchName}` : '',
                    `Plot ${survey.plotAcres} acres · frontage ${survey.frontageM} m · road ${survey.roadWidthM} m`,
                    `Zone: ${survey.zone} · Shape: ${survey.shape}`,
                    '',
                    `Current dynamic tip: ${liveRecommendation.plan.type} (score ${liveRecommendation.score})`,
                  ]
                    .filter(Boolean)
                    .join('\n'),
                }).then(() => setSketchReady(true))
              }
            >
              Confirm Sketch Received
            </Button>
          </Card>

          <Card>
            <CardHeader
              title="Readings derived from sketch"
              description="Auto-filled from the uploaded survey. Adjust if needed — the live tip updates immediately."
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-sm">
                <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-steel">
                  Plot size (acres)
                </span>
                <input
                  type="number"
                  min={0.5}
                  step={0.1}
                  className="h-10 w-full rounded-xl border border-border bg-canvas px-3 text-sm outline-none focus:border-orange focus:bg-white"
                  value={survey.plotAcres}
                  onChange={(e) => updateSurvey('plotAcres', Math.max(0.5, Number(e.target.value) || 0.5))}
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-steel">
                  Frontage (m)
                </span>
                <input
                  type="number"
                  min={8}
                  className="h-10 w-full rounded-xl border border-border bg-canvas px-3 text-sm outline-none focus:border-orange focus:bg-white"
                  value={survey.frontageM}
                  onChange={(e) => updateSurvey('frontageM', Math.max(8, Number(e.target.value) || 8))}
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-steel">
                  Approach road (m)
                </span>
                <input
                  type="number"
                  min={6}
                  className="h-10 w-full rounded-xl border border-border bg-canvas px-3 text-sm outline-none focus:border-orange focus:bg-white"
                  value={survey.roadWidthM}
                  onChange={(e) => updateSurvey('roadWidthM', Math.max(6, Number(e.target.value) || 6))}
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-steel">
                  Zoning from sketch
                </span>
                <select
                  className="h-10 w-full rounded-xl border border-border bg-white px-3 text-sm"
                  value={survey.zone}
                  onChange={(e) => updateSurvey('zone', e.target.value as SurveySketchInput['zone'])}
                >
                  <option>Residential dense</option>
                  <option>Residential mid</option>
                  <option>Peri-urban / plotted</option>
                  <option>Mixed-use</option>
                </select>
              </label>
              <label className="block text-sm sm:col-span-2">
                <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-steel">
                  Parcel shape
                </span>
                <select
                  className="h-10 w-full rounded-xl border border-border bg-white px-3 text-sm"
                  value={survey.shape}
                  onChange={(e) => updateSurvey('shape', e.target.value as SurveySketchInput['shape'])}
                >
                  <option>Regular</option>
                  <option>Narrow deep</option>
                  <option>Irregular</option>
                </select>
              </label>
            </div>

            <div className="mt-4 rounded-xl border border-border bg-canvas px-4 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-steel">
                Live recommendation from current sketch
              </p>
              <p className="mt-1 font-display text-lg font-semibold text-navy">
                {liveRecommendation.plan.type}
                <span className="ml-2 text-sm font-medium text-steel">score {liveRecommendation.score}</span>
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {liveRecommendation.ranked.map((r) => (
                  <Badge key={r.type} tone={r.type === liveRecommendation.plan.type ? 'success' : 'neutral'}>
                    {r.type} · {r.score}
                  </Badge>
                ))}
              </div>
            </div>
          </Card>
        </div>
      ) : null}

      {tab === 'plans' ? (
        <Card>
          <CardHeader
            title="2. Recommended housing plan"
            description="Only the top recommendation for this survey sketch is shown."
          />
          {!sketchReady ? (
            <p className="rounded-xl border border-dashed border-border bg-canvas px-4 py-8 text-center text-sm text-steel">
              Upload and confirm a survey sketch first.
            </p>
          ) : !recommendation ? (
            <div className="rounded-xl border border-dashed border-border bg-canvas px-4 py-8 text-center">
              <p className="text-sm text-steel">
                Sketch is ready. Live tip: <span className="font-semibold text-navy">{liveRecommendation.plan.type}</span>
              </p>
              <Button className="mt-3" size="sm" loading={isLoading('propose')} onClick={() => proposeFromSketch()}>
                Lock recommendation from sketch
              </Button>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-orange/40 bg-orange-soft/30">
              <div className="flex flex-col sm:flex-row">
                <img
                  src={recommendation.plan.image}
                  alt={recommendation.plan.imageAlt}
                  className="h-44 w-full object-cover sm:h-auto sm:w-56"
                />
                <div className="flex-1 px-4 py-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-orange">
                    Recommended from survey sketch
                  </p>
                  <p className="mt-1 font-display text-xl font-semibold text-navy">{recommendation.plan.type}</p>
                  <p className="mt-0.5 text-sm font-medium text-navy">{recommendation.plan.name}</p>
                  <p className="mt-2 text-xs text-steel">
                    {recommendation.plan.units} units · {recommendation.plan.floors} floors · fit score{' '}
                    {recommendation.score}
                  </p>
                  <p className="mt-2 text-sm text-steel">{recommendation.plan.summary}</p>
                  <ul className="mt-3 space-y-1">
                    {recommendation.reasons.map((reason) => (
                      <li key={reason} className="text-xs text-navy">
                        • {reason}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 whitespace-pre-wrap text-[11px] text-steel">{recommendation.surveySummary}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {recommendation.ranked.map((r) => (
                      <Badge key={r.type} tone={r.type === recommendation.plan.type ? 'success' : 'neutral'}>
                        {r.type} · {r.score}
                      </Badge>
                    ))}
                  </div>
                  <Button
                    className="mt-4"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setShowPlan(true)
                      setTab('preview')
                    }}
                  >
                    Open preview
                  </Button>
                </div>
              </div>
            </div>
          )}
        </Card>
      ) : null}

      {tab === 'preview' ? (
        <Card>
          <CardHeader
            title="3. Housing plan preview"
            description={
              recommendation
                ? `Preview for ${recommendation.plan.type} recommended from ${survey.sketchName ?? 'sketch readings'}`
                : 'Lock a recommendation from the survey sketch first.'
            }
          />
          {showPlan && recommendation ? (
            <div className="overflow-hidden rounded-xl border border-border">
              <img
                key={recommendation.plan.id}
                src={recommendation.plan.image}
                alt={recommendation.plan.imageAlt}
                className="h-56 w-full object-cover sm:h-72"
              />
              <div className="bg-white px-4 py-3">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-navy">{recommendation.plan.name}</p>
                  <Badge tone="info">{recommendation.plan.type}</Badge>
                </div>
                <p className="mt-1 text-xs text-steel">
                  {recommendation.plan.units} units · {recommendation.plan.floors} floors · {recommendation.plan.summary}
                </p>
              </div>
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-border bg-canvas px-4 py-8 text-center text-sm text-steel">
              {recommendation
                ? 'Generate Layout Preview to show the recommended plan image.'
                : 'Upload a sketch, confirm it, and propose a plan first.'}
            </p>
          )}
        </Card>
      ) : null}
    </AgentPageShell>
  )
}
