import { AgentPageShell } from '@/components/agents/AgentPageShell'
import { AgentTabs } from '@/components/common/AgentTabs'
import { Badge } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { Card, CardHeader } from '@/components/common/Card'
import { useDemo } from '@/context/DemoContext'
import { agents } from '@/data/mockData'
import { useDemoAction } from '@/hooks/useDemoAction'
import {
  defaultAreaAnalysis,
  recommendFromAreaAnalysis,
  type AreaAnalysisInput,
  type AreaDemand,
  type AreaZone,
  type ProjectScenario,
} from '@/utils/projectRecommendation'
import { useEffect, useMemo, useState } from 'react'
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

type MarketTab = 'rates' | 'area' | 'compare' | 'promo'

export function MarketSalesAgent() {
  const agent = agents.find((a) => a.id === 'market')!
  const { run, isLoading } = useDemoAction('market')
  const { setResult: setResultRaw, sample, resetEpoch } = useDemo()
  const setResult = (text: string | null) => setResultRaw(text, 'market')
  const [fetched, setFetched] = useState(false)
  const [tab, setTab] = useState<MarketTab>('area')
  const [areaInput, setAreaInput] = useState<AreaAnalysisInput>(defaultAreaAnalysis)
  const [recommendation, setRecommendation] = useState<{
    scenarios: ProjectScenario[]
    recommended: ProjectScenario
    summary: string
  } | null>(null)

  useEffect(() => {
    if (resetEpoch === 0) return
    setFetched(false)
    setTab('area')
    setAreaInput(defaultAreaAnalysis)
    setRecommendation(null)
  }, [resetEpoch])

  const scenarios = recommendation?.scenarios ?? null
  const chartData = useMemo(() => {
    const rows = scenarios ?? sample.comparisons
    return rows.map((p) => ({ name: p.type, profit: p.profitPct }))
  }, [scenarios, sample.comparisons])

  const recommended = recommendation?.recommended ?? sample.comparisons.find((p) => p.recommended) ?? sample.comparisons[0]

  function updateField<K extends keyof AreaAnalysisInput>(key: K, value: AreaAnalysisInput[K]) {
    setAreaInput((prev) => ({ ...prev, [key]: value }))
    setRecommendation(null)
  }

  function applyPortalRates() {
    const villa = sample.marketRates.find((r) => r.listingType === 'Villa')?.ratePerSqft
    const apt = sample.marketRates.find((r) => r.listingType === 'Apartment')?.ratePerSqft
    const comm = sample.marketRates.find((r) => r.listingType === 'Commercial')?.ratePerSqft
    setAreaInput((prev) => ({
      ...prev,
      villaRate: villa ?? prev.villaRate,
      apartmentRate: apt ?? prev.apartmentRate,
      commercialRate: comm ?? prev.commercialRate,
    }))
    setRecommendation(null)
    setResult(
      `Portal sample rates applied to area analysis\nVilla ₹${(villa ?? 0).toLocaleString('en-IN')}/sq.ft\nApartment ₹${(apt ?? 0).toLocaleString('en-IN')}/sq.ft\nCommercial ₹${(comm ?? 0).toLocaleString('en-IN')}/sq.ft`,
    )
  }

  function runRecommendation() {
    const result = recommendFromAreaAnalysis(areaInput)
    setRecommendation(result)
    return run('recommend', {
      successTitle: `Recommend ${result.recommended.type}`,
      successDescription: `${result.recommended.profitPct}% estimated profitability from your area inputs.`,
      resultText: result.summary,
    }).then(() => setTab('compare'))
  }

  return (
    <AgentPageShell
      agent={agent}
      howItWorks="Enter area analysis (plot, zone, demand, rates). The agent ranks villa vs apartment vs commercial by profitability and zone fit, then drafts promotions."
      actions={
        <>
          <Button
            variant="outline"
            loading={isLoading('rates')}
            onClick={() =>
              run('rates', {
                successTitle: 'Market rates loaded',
                resultText: `Sample market rates loaded\n\nSources: 99acres / Magicbricks style listings (mock)\nListings: ${sample.marketRates.length}\nNo live scrape ran.\n\nUse “Apply portal rates” on Area analysis to feed recommendation.`,
              }).then(() => {
                setFetched(true)
                setTab('rates')
              })
            }
          >
            Analyse Market Rates
          </Button>
          <Button loading={isLoading('recommend')} onClick={() => runRecommendation()}>
            Recommend Project Type
          </Button>
        </>
      }
    >
      <div className="mb-4">
        <AgentTabs
          agentId="market"
          active={tab}
          tabs={
            [
              { id: 'area', label: 'Area analysis' },
              { id: 'rates', label: 'Rates' },
              { id: 'compare', label: 'Recommend' },
              { id: 'promo', label: 'Promotion' },
            ] as const
          }
          onChange={(id, label) => {
            setTab(id)
            setResult(`${label} — Market & Sales sample workspace.`)
          }}
        />
      </div>

      {tab === 'area' ? (
        <Card>
          <CardHeader
            title="1. Your area analysis"
            description="Provide parcel and market context. Recommendation uses profitability + zone / demand fit (demo model)."
            action={
              <Button size="sm" variant="outline" onClick={applyPortalRates}>
                Apply portal rates
              </Button>
            }
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm sm:col-span-2">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-steel">
                Area / locality
              </span>
              <input
                className="h-10 w-full rounded-xl border border-border bg-canvas px-3 text-sm outline-none focus:border-orange focus:bg-white"
                value={areaInput.areaName}
                onChange={(e) => updateField('areaName', e.target.value)}
                placeholder="e.g. Shamshabad ORR belt"
              />
            </label>

            <label className="block text-sm">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-steel">
                Plot size (acres)
              </span>
              <input
                type="number"
                min={0.5}
                step={0.1}
                className="h-10 w-full rounded-xl border border-border bg-canvas px-3 text-sm outline-none focus:border-orange focus:bg-white"
                value={areaInput.plotAcres}
                onChange={(e) => updateField('plotAcres', Math.max(0.5, Number(e.target.value) || 0.5))}
              />
            </label>

            <label className="block text-sm">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-steel">
                Saleable share (%)
              </span>
              <input
                type="number"
                min={40}
                max={90}
                className="h-10 w-full rounded-xl border border-border bg-canvas px-3 text-sm outline-none focus:border-orange focus:bg-white"
                value={Math.round(areaInput.saleableRatio * 100)}
                onChange={(e) =>
                  updateField('saleableRatio', Math.min(0.9, Math.max(0.4, (Number(e.target.value) || 65) / 100)))
                }
              />
            </label>

            <label className="block text-sm">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-steel">
                Zoning / land-use
              </span>
              <select
                className="h-10 w-full rounded-xl border border-border bg-white px-3 text-sm"
                value={areaInput.zone}
                onChange={(e) => updateField('zone', e.target.value as AreaZone)}
              >
                <option>Residential</option>
                <option>Mixed-use</option>
                <option>Commercial corridor</option>
                <option>Peri-urban / plotted</option>
              </select>
            </label>

            <label className="block text-sm">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-steel">
                Local demand
              </span>
              <select
                className="h-10 w-full rounded-xl border border-border bg-white px-3 text-sm"
                value={areaInput.demand}
                onChange={(e) => updateField('demand', e.target.value as AreaDemand)}
              >
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
            </label>

            <label className="block text-sm">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-steel">
                Preference (optional)
              </span>
              <select
                className="h-10 w-full rounded-xl border border-border bg-white px-3 text-sm"
                value={areaInput.preference}
                onChange={(e) =>
                  updateField('preference', e.target.value as AreaAnalysisInput['preference'])
                }
              >
                <option>Any</option>
                <option>Villa</option>
                <option>Apartment</option>
                <option>Commercial</option>
              </select>
            </label>

            <label className="block text-sm">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-steel">
                Villa rate ₹/sq.ft
              </span>
              <input
                type="number"
                className="h-10 w-full rounded-xl border border-border bg-canvas px-3 text-sm outline-none focus:border-orange focus:bg-white"
                value={areaInput.villaRate}
                onChange={(e) => updateField('villaRate', Number(e.target.value) || 0)}
              />
            </label>

            <label className="block text-sm">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-steel">
                Apartment rate ₹/sq.ft
              </span>
              <input
                type="number"
                className="h-10 w-full rounded-xl border border-border bg-canvas px-3 text-sm outline-none focus:border-orange focus:bg-white"
                value={areaInput.apartmentRate}
                onChange={(e) => updateField('apartmentRate', Number(e.target.value) || 0)}
              />
            </label>

            <label className="block text-sm">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-steel">
                Commercial rate ₹/sq.ft
              </span>
              <input
                type="number"
                className="h-10 w-full rounded-xl border border-border bg-canvas px-3 text-sm outline-none focus:border-orange focus:bg-white"
                value={areaInput.commercialRate}
                onChange={(e) => updateField('commercialRate', Number(e.target.value) || 0)}
              />
            </label>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              onClick={() => {
                const preview = recommendFromAreaAnalysis(areaInput)
                setRecommendation(preview)
                setResult(preview.summary)
                setTab('compare')
              }}
            >
              Score from my inputs
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setAreaInput(defaultAreaAnalysis)
                setRecommendation(null)
                setResult('Area analysis reset to Shamshabad peri-urban sample defaults.')
              }}
            >
              Reset sample defaults
            </Button>
          </div>
          <p className="mt-3 text-xs text-steel">
            Demo model: revenue = built-up × your rates; cost uses typical Indian construction ₹/sq.ft by
            typology; score blends profit %, zone fit, and demand.
          </p>
        </Card>
      ) : null}

      {tab === 'rates' ? (
        <Card>
          <CardHeader title="2. Market rates" description="Sample portal-style listings — apply them into Area analysis." />
          <ul className="space-y-2">
            {(fetched ? sample.marketRates : sample.marketRates.slice(0, 2)).map((row) => (
              <li key={row.id}>
                <button
                  type="button"
                  className="flex w-full items-center justify-between rounded-lg border border-border px-3 py-2 text-left text-sm hover:bg-canvas"
                  onClick={() => {
                    if (row.listingType === 'Villa') updateField('villaRate', row.ratePerSqft)
                    if (row.listingType === 'Apartment') updateField('apartmentRate', row.ratePerSqft)
                    if (row.listingType === 'Commercial') updateField('commercialRate', row.ratePerSqft)
                    setResult(
                      `${row.listingType}\nSource: ${row.source}\nRate: ₹${row.ratePerSqft.toLocaleString('en-IN')} / sq.ft\nTrend: ${row.trend}\n\nApplied to your area analysis inputs where type matches.`,
                    )
                  }}
                >
                  <div>
                    <p className="font-semibold text-navy">{row.listingType}</p>
                    <p className="text-xs text-steel">{row.source}</p>
                  </div>
                  <p className="font-semibold text-navy">₹{row.ratePerSqft.toLocaleString('en-IN')}</p>
                </button>
              </li>
            ))}
          </ul>
          <Button size="sm" variant="outline" className="mt-3" onClick={applyPortalRates}>
            Apply all portal rates to analysis
          </Button>
        </Card>
      ) : null}

      {tab === 'compare' ? (
        <Card>
          <CardHeader
            title="3. Project type recommendation"
            description={
              recommendation
                ? `Based on your area analysis for ${areaInput.areaName}`
                : 'Run Recommend Project Type or Score from my inputs to rank villa vs commercial using your area data.'
            }
          />
          {!recommendation ? (
            <div className="mb-4 rounded-xl border border-dashed border-border bg-canvas px-4 py-6 text-center text-sm text-steel">
              No live recommendation yet. Fill Area analysis, then click{' '}
              <span className="font-semibold text-navy">Recommend Project Type</span>.
            </div>
          ) : (
            <div className="mb-4 rounded-xl border border-orange/30 bg-orange-soft/40 px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-steel">Best fit</p>
              <p className="mt-1 text-lg font-semibold text-navy">
                {recommended?.name}{' '}
                <span className="text-sm font-medium text-steel">({recommended?.type})</span>
              </p>
              <p className="mt-1 text-sm text-navy">
                Profitability <span className="font-semibold text-success">{recommended?.profitPct}%</span>
                {recommendation.recommended.score != null ? (
                  <>
                    {' '}
                    · Score <span className="font-semibold">{recommendation.recommended.score}</span>
                  </>
                ) : null}
              </p>
              {'rationale' in (recommendation.recommended as ProjectScenario) ? (
                <ul className="mt-2 space-y-1 text-xs text-steel">
                  {(recommendation.recommended as ProjectScenario).rationale.slice(0, 3).map((line) => (
                    <li key={line}>• {line}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          )}

          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar
                  dataKey="profit"
                  fill="#F28C28"
                  radius={[6, 6, 0, 0]}
                  onClick={(data) => {
                    const row = data as { name?: string; profit?: number }
                    if (row.name != null && row.profit != null) {
                      setResult(`${row.name} profitability: ${row.profit}%`)
                    }
                  }}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 space-y-2">
            {(scenarios ?? sample.comparisons).map((p) => (
              <button
                key={p.id}
                type="button"
                className="flex w-full items-center justify-between rounded-xl border border-border px-3 py-2 text-left text-sm hover:bg-canvas"
                onClick={() => {
                  const scenario = p as ProjectScenario
                  setResult(
                    `${p.name} (${p.type})\nRate ₹${p.rate.toLocaleString('en-IN')} / sq.ft\nRevenue ${p.revenue} · Cost ${p.cost}\nProfit ${p.profitPct}%${
                      'score' in scenario && scenario.score != null ? `\nScore ${scenario.score}` : ''
                    }${
                      'rationale' in scenario && scenario.rationale
                        ? `\n\n${scenario.rationale.map((r) => `• ${r}`).join('\n')}`
                        : ''
                    }`,
                  )
                }}
              >
                <span className="font-semibold text-navy">{p.type}</span>
                <span className="flex items-center gap-2">
                  <span className="font-semibold text-success">{p.profitPct}%</span>
                  {p.recommended ? <Badge tone="pending">Best</Badge> : null}
                </span>
              </button>
            ))}
          </div>
        </Card>
      ) : null}

      {tab === 'promo' ? (
        <Card>
          <CardHeader title="4. Promotion drafts" description="Auto-post vs escalate to sales." />
          <div className="grid gap-3 md:grid-cols-2">
            {sample.promotions.map((promo) => (
              <button
                key={promo.id}
                type="button"
                className="rounded-xl border border-border p-4 text-left hover:bg-canvas"
                onClick={() =>
                  setResult(
                    `${promo.headline}\nChannel: ${promo.channel}\nEscalate to sales: ${promo.escalateToSales ? 'YES' : 'NO'}${
                      recommendation
                        ? `\n\nTied to recommended type: ${recommendation.recommended.type}`
                        : ''
                    }`,
                  )
                }
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold text-navy">{promo.headline}</p>
                  <Badge tone={promo.escalateToSales ? 'warning' : 'success'}>
                    {promo.escalateToSales ? 'Escalate' : 'Auto-post'}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-steel">{promo.channel}</p>
              </button>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="secondary"
              loading={isLoading('promo')}
              onClick={() =>
                run('promo', {
                  successTitle: 'Promotion posted (demo)',
                  resultText: `Promotion draft posted (sample)${
                    recommendation ? ` for ${recommendation.recommended.type}` : ''
                  }. Nothing was published publicly.`,
                })
              }
            >
              Post Promotion Draft
            </Button>
            <Button
              size="sm"
              variant="outline"
              loading={isLoading('escalate')}
              onClick={() =>
                run('escalate', {
                  successTitle: 'Escalated to sales',
                  resultText: 'Escalated high-intent lead to sales / telecall team (demo).',
                })
              }
            >
              Escalate to Sales
            </Button>
          </div>
        </Card>
      ) : null}
    </AgentPageShell>
  )
}
