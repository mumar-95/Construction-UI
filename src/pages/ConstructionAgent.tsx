import { AgentPageShell } from '@/components/agents/AgentPageShell'
import { AgentTabs } from '@/components/common/AgentTabs'
import { Badge, statusToTone } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { Card, CardHeader } from '@/components/common/Card'
import { ProgressBar } from '@/components/common/ProgressBar'
import { useDemo } from '@/context/DemoContext'
import {
  agents,
  cctvEvents,
  constructionStages,
  deliveries as seedDeliveries,
  materials as seedMaterials,
  vendorCategories,
  vendors as seedVendors,
} from '@/data/mockData'
import { useDemoAction } from '@/hooks/useDemoAction'
import type { Delivery, DeliveryStatus, MaterialItem, Vendor } from '@/types'
import {
  advanceEtaLabel,
  createDeliveriesFromPo,
  describeDelivery,
  nextDeliveryStatus,
  vendorDeliverySummary,
} from '@/utils/vendorOps'
import { Camera } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'

type ConstructionTab = 'vendors' | 'stock' | 'progress' | 'cctv'

function cloneVendors(): Vendor[] {
  return seedVendors.map((v) => ({ ...v, materials: [...v.materials] }))
}

function cloneDeliveries(): Delivery[] {
  return seedDeliveries.map((d) => ({ ...d }))
}

function cloneMaterials(): MaterialItem[] {
  return seedMaterials.map((m) => ({ ...m }))
}

export function ConstructionAgent() {
  const agent = agents.find((a) => a.id === 'construction')!
  const { run, isLoading } = useDemoAction('construction')
  const { setResult: setResultRaw, resetEpoch } = useDemo()
  const setResult = (text: string | null) => setResultRaw(text, 'construction')

  const [roster, setRoster] = useState<Vendor[]>(cloneVendors)
  const [deliveryBoard, setDeliveryBoard] = useState<Delivery[]>(cloneDeliveries)
  const [stock, setStock] = useState<MaterialItem[]>(cloneMaterials)
  const [stages, setStages] = useState(() => constructionStages.map((s) => ({ ...s })))
  const [cctvOn, setCctvOn] = useState(false)
  const [tab, setTab] = useState<ConstructionTab>('vendors')
  const [category, setCategory] = useState('All')
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Onboarding' | 'Inactive'>('All')
  const [query, setQuery] = useState('')
  const [selectedVendorId, setSelectedVendorId] = useState(seedVendors[0]?.id)
  const [deliveryScope, setDeliveryScope] = useState<'selected' | 'all'>('selected')
  const [poMaterials, setPoMaterials] = useState<string[]>([])
  const [poQtys, setPoQtys] = useState<Record<string, number>>({})

  useEffect(() => {
    if (resetEpoch === 0) return
    setRoster(cloneVendors())
    setDeliveryBoard(cloneDeliveries())
    setStock(cloneMaterials())
    setStages(constructionStages.map((s) => ({ ...s })))
    setCctvOn(false)
    setTab('vendors')
    setCategory('All')
    setStatusFilter('All')
    setQuery('')
    setSelectedVendorId(seedVendors[0]?.id)
    setDeliveryScope('selected')
    setPoMaterials([])
    setPoQtys({})
  }, [resetEpoch])

  const filteredVendors = useMemo(() => {
    const q = query.trim().toLowerCase()
    return roster.filter((v) => {
      if (category !== 'All' && v.category !== category) return false
      if (statusFilter !== 'All' && v.status !== statusFilter) return false
      if (!q) return true
      return (
        v.name.toLowerCase().includes(q) ||
        v.city.toLowerCase().includes(q) ||
        v.materials.some((m) => m.toLowerCase().includes(q)) ||
        v.gstin.toLowerCase().includes(q)
      )
    })
  }, [roster, category, statusFilter, query])

  useEffect(() => {
    if (!filteredVendors.length) return
    if (!filteredVendors.some((v) => v.id === selectedVendorId)) {
      setSelectedVendorId(filteredVendors[0].id)
      setPoMaterials([])
      setPoQtys({})
    }
  }, [filteredVendors, selectedVendorId])

  const selectedVendor = roster.find((v) => v.id === selectedVendorId) ?? filteredVendors[0]

  const visibleDeliveries = useMemo(() => {
    const list =
      deliveryScope === 'all' || !selectedVendor
        ? deliveryBoard
        : deliveryBoard.filter((d) => d.vendorId === selectedVendor.id)
    const rank: Record<DeliveryStatus, number> = {
      Attention: 0,
      'In Transit': 1,
      Scheduled: 2,
      Delivered: 3,
    }
    return [...list].sort((a, b) => rank[a.status] - rank[b.status])
  }, [deliveryBoard, deliveryScope, selectedVendor])

  const vendorStats = useMemo(() => vendorDeliverySummary(deliveryBoard, selectedVendor?.id), [deliveryBoard, selectedVendor])
  const boardStats = useMemo(() => vendorDeliverySummary(deliveryBoard), [deliveryBoard])

  function selectVendor(v: Vendor) {
    setSelectedVendorId(v.id)
    setDeliveryScope('selected')
    setPoMaterials([])
    setPoQtys({})
    const summary = vendorDeliverySummary(deliveryBoard, v.id)
    setResult(
      [
        v.name,
        `${v.category} · ${v.city}, ${v.state}`,
        `GSTIN: ${v.gstin}`,
        `Contact: ${v.contact}`,
        `Rating: ${v.rating} · ${v.status}`,
        `Supplies: ${v.materials.join(', ')}`,
        '',
        `Linked deliveries: ${summary.total} · open ${summary.open} · attention ${summary.attention}`,
      ].join('\n'),
    )
  }

  function togglePoMaterial(material: string) {
    setPoMaterials((prev) => {
      if (prev.includes(material)) {
        setPoQtys((q) => {
          const next = { ...q }
          delete next[material]
          return next
        })
        return prev.filter((m) => m !== material)
      }
      setPoQtys((q) => ({ ...q, [material]: q[material] ?? 40 }))
      return [...prev, material]
    })
  }

  function cycleVendorStatus(vendor: Vendor) {
    const order: Vendor['status'][] = ['Active', 'Onboarding', 'Inactive']
    const next = order[(order.indexOf(vendor.status) + 1) % order.length]
    setRoster((prev) => prev.map((v) => (v.id === vendor.id ? { ...v, status: next } : v)))
    setResult(`${vendor.name}\nStatus updated: ${vendor.status} → ${next}`)
  }

  function draftPo() {
    if (!selectedVendor || poMaterials.length === 0) return
    const created = createDeliveriesFromPo(selectedVendor, poMaterials, poQtys)
    setDeliveryBoard((prev) => [...created, ...prev])
    setDeliveryScope('selected')
    setPoMaterials([])
    setPoQtys({})
    return run('po', {
      successTitle: `PO drafted · ${created.length} line(s)`,
      resultText: [
        'Purchase order drafted (demo) — deliveries added to board',
        `Vendor: ${selectedVendor.name}`,
        `GSTIN: ${selectedVendor.gstin}`,
        '',
        ...created.map((d) => `• ${d.poNumber}: ${d.material} · ${d.qty} ${d.unit} · ${d.eta}`),
        '',
        'Payment: 45-day credit · Delivery: site store · Block A',
      ].join('\n'),
    })
  }

  function bumpStockForDelivery(d: Delivery) {
    const key = d.material.toLowerCase()
    setStock((prev) =>
      prev.map((m) => {
        const name = m.name.toLowerCase()
        const hit =
          key.includes('tmt') && name.includes('tmt')
            ? true
            : key.includes('opc') && name.includes('opc')
              ? true
              : key.includes('rmc') && name.includes('rmc')
                ? true
                : key.includes('aac') && name.includes('aac')
                  ? true
                  : key.includes('cpvc') && name.includes('cpvc')
                    ? true
                    : name.includes(key.slice(0, 8))
        if (!hit) return m
        const nextStock = m.stock + d.qty
        const status: MaterialItem['status'] =
          nextStock <= m.reorderLevel * 0.5 ? 'Critical' : nextStock <= m.reorderLevel ? 'Low' : 'Healthy'
        return { ...m, stock: nextStock, status }
      }),
    )
  }

  function updateDelivery(id: string, action: 'advance' | 'flag' | 'clear') {
    const current = deliveryBoard.find((d) => d.id === id)
    if (!current) return

    let updated: Delivery | null = null
    if (action === 'flag') {
      updated = { ...current, status: 'Attention', eta: 'Delayed — reschedule needed' }
    } else if (action === 'clear') {
      updated = { ...current, status: 'In Transit', eta: 'Recovered · ETA today PM' }
    } else {
      const next = nextDeliveryStatus(current.status)
      if (!next) return
      updated = { ...current, status: next, eta: advanceEtaLabel(current.status) }
    }

    setDeliveryBoard((prev) => prev.map((d) => (d.id === id && updated ? updated : d)))
    if (updated.status === 'Delivered') bumpStockForDelivery(updated)
    setResult(
      [
        describeDelivery(updated),
        updated.status === 'Delivered' ? '\nSite stock refreshed from this GRN (demo).' : '',
      ]
        .filter(Boolean)
        .join('\n'),
    )
  }

  return (
    <AgentPageShell
      agent={agent}
      howItWorks="Coordinate Indian vendors (cement, TMT, RMC, AAC, MEP), draft POs that create live deliveries, track site stock and RCC progress, and use CCTV AI (demo) for daily stage reports."
      actions={
        <>
          <Button
            variant="outline"
            loading={isLoading('progress')}
            onClick={() => {
              setStages((prev) =>
                prev.map((s) =>
                  s.name === 'RCC structural frame'
                    ? { ...s, progress: Math.min(100, s.progress + 5), status: 'In Progress' as const }
                    : s,
                ),
              )
              setTab('progress')
              return run('progress', {
                successTitle: 'Work progress updated',
                resultText:
                  'Stock / work progress updated (sample)\nRCC structural frame +5%\nRMC plant & Deccan Steel notified of pour window (demo).',
              })
            }}
          >
            Update Stock / Progress
          </Button>
          <Button
            loading={isLoading('daily')}
            onClick={() => {
              setTab('cctv')
              const open = deliveryBoard.filter((d) => d.status !== 'Delivered')
              const attn = deliveryBoard.filter((d) => d.status === 'Attention')
              return run('daily', {
                successTitle: 'CCTV daily report ready',
                resultText: [
                  'Daily construction report (sample)',
                  '',
                  'From CCTV AI analysis (demo):',
                  `• Open deliveries on board: ${open.length} (${attn.length} attention)`,
                  `• Active vendors: ${roster.filter((v) => v.status === 'Active').length}/${roster.length}`,
                  '• Stage: RCC structural frame — Level 9 formwork active',
                  '• Flag: unscheduled vehicle dwell at gate',
                  '',
                  'No live cameras connected in this frontend demo.',
                ].join('\n'),
              })
            }}
          >
            Generate CCTV Daily Report
          </Button>
        </>
      }
    >
      <div className="mb-4">
        <AgentTabs
          agentId="construction"
          active={tab}
          tabs={
            [
              { id: 'vendors', label: 'Vendors' },
              { id: 'stock', label: 'Materials' },
              { id: 'progress', label: 'Progress' },
              { id: 'cctv', label: 'CCTV' },
            ] as const
          }
          onChange={(id, label) => {
            setTab(id)
            setResult(`${label} — Construction Agent sample workspace (India).`)
          }}
        />
      </div>

      {tab === 'vendors' ? (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            <Badge tone="info">{roster.filter((v) => v.status === 'Active').length} active vendors</Badge>
            <Badge tone="pending">{boardStats.open} open deliveries</Badge>
            <Badge tone={boardStats.attention ? 'warning' : 'neutral'}>
              {boardStats.attention} attention
            </Badge>
            <Badge tone="success">{boardStats.delivered} delivered</Badge>
          </div>

          <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
            <Card>
              <CardHeader
                title="1. Indian vendors"
                description="Filter and select a vendor — detail and deliveries update from that selection."
              />
              <div className="mb-3 flex flex-col gap-2 sm:flex-row">
                <input
                  className="h-10 flex-1 rounded-xl border border-border bg-canvas px-3 text-sm outline-none focus:border-orange focus:bg-white"
                  placeholder="Search name, city, material, GSTIN…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <select
                  className="h-10 rounded-xl border border-border bg-white px-3 text-sm"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
                >
                  <option value="All">All statuses</option>
                  <option value="Active">Active</option>
                  <option value="Onboarding">Onboarding</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
              <div className="mb-3 flex flex-wrap gap-2">
                {vendorCategories.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                      category === c
                        ? 'border-orange bg-orange-soft text-navy'
                        : 'border-border bg-white text-steel'
                    }`}
                    onClick={() => setCategory(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <ul className="max-h-[440px] space-y-2 overflow-y-auto">
                {filteredVendors.map((v) => {
                  const linked = deliveryBoard.filter((d) => d.vendorId === v.id && d.status !== 'Delivered').length
                  return (
                    <li key={v.id}>
                      <button
                        type="button"
                        className={`w-full rounded-xl border px-3 py-3 text-left text-sm transition ${
                          selectedVendorId === v.id
                            ? 'border-orange bg-orange-soft/40'
                            : 'border-border hover:bg-canvas'
                        }`}
                        onClick={() => selectVendor(v)}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-semibold text-navy">{v.name}</p>
                            <p className="mt-0.5 text-xs text-steel">
                              {v.category} · {v.city}, {v.state}
                              {linked ? ` · ${linked} open delivery${linked === 1 ? '' : 'ies'}` : ''}
                            </p>
                          </div>
                          <Badge tone={statusToTone(v.status)}>{v.status}</Badge>
                        </div>
                      </button>
                    </li>
                  )
                })}
                {filteredVendors.length === 0 ? (
                  <li className="rounded-xl border border-dashed border-border px-3 py-6 text-center text-sm text-steel">
                    No vendors match this filter.
                  </li>
                ) : null}
              </ul>
            </Card>

            <div className="space-y-5">
              <Card>
                <CardHeader
                  title="Vendor detail"
                  description="Toggle status, pick supply lines, and draft a PO — new deliveries appear on the board."
                />
                {selectedVendor ? (
                  <div className="space-y-3 text-sm">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <p className="font-semibold text-navy">{selectedVendor.name}</p>
                      <button
                        type="button"
                        className="rounded-lg border border-border px-2 py-1 text-[11px] font-semibold text-navy hover:bg-canvas"
                        onClick={() => cycleVendorStatus(selectedVendor)}
                      >
                        Cycle status
                      </button>
                    </div>
                    <dl className="grid gap-2 text-xs">
                      <div className="flex justify-between gap-2">
                        <dt className="text-steel">Category</dt>
                        <dd className="font-medium text-navy">{selectedVendor.category}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-steel">Location</dt>
                        <dd className="font-medium text-navy">
                          {selectedVendor.city}, {selectedVendor.state}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-steel">GSTIN</dt>
                        <dd className="font-mono text-[11px] font-medium text-navy">{selectedVendor.gstin}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-steel">Contact</dt>
                        <dd className="font-medium text-navy">{selectedVendor.contact}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-steel">Rating / status</dt>
                        <dd className="font-medium text-navy">
                          {selectedVendor.rating} · {selectedVendor.status}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-steel">Open deliveries</dt>
                        <dd className="font-medium text-navy">
                          {vendorStats.open} ({vendorStats.attention} attention)
                        </dd>
                      </div>
                    </dl>

                    <div>
                      <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-steel">
                        Materials for PO
                      </p>
                      <div className="space-y-2">
                        {selectedVendor.materials.map((m) => {
                          const checked = poMaterials.includes(m)
                          return (
                            <label
                              key={m}
                              className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-xs ${
                                checked ? 'border-orange bg-orange-soft/30' : 'border-border bg-canvas'
                              }`}
                            >
                              <span className="flex items-center gap-2 font-medium text-navy">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => togglePoMaterial(m)}
                                />
                                {m}
                              </span>
                              {checked ? (
                                <input
                                  type="number"
                                  min={1}
                                  className="h-8 w-20 rounded-lg border border-border bg-white px-2 text-right"
                                  value={poQtys[m] ?? 40}
                                  onClick={(e) => e.stopPropagation()}
                                  onChange={(e) =>
                                    setPoQtys((q) => ({
                                      ...q,
                                      [m]: Math.max(1, Number(e.target.value) || 1),
                                    }))
                                  }
                                />
                              ) : null}
                            </label>
                          )
                        })}
                      </div>
                    </div>

                    <Button
                      size="sm"
                      variant="outline"
                      loading={isLoading('po')}
                      disabled={poMaterials.length === 0 || selectedVendor.status === 'Inactive'}
                      onClick={() => draftPo()}
                    >
                      Draft PO → add deliveries
                    </Button>
                    {selectedVendor.status === 'Inactive' ? (
                      <p className="text-[11px] text-danger">Activate vendor before drafting a PO.</p>
                    ) : null}
                  </div>
                ) : (
                  <p className="text-sm text-steel">Select a vendor from the list.</p>
                )}
              </Card>

              <Card>
                <CardHeader
                  title="Deliveries"
                  description="Board updates from the selected vendor and any POs you draft. Advance, flag, or clear each line."
                />
                <div className="mb-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                      deliveryScope === 'selected'
                        ? 'border-orange bg-orange-soft text-navy'
                        : 'border-border bg-white text-steel'
                    }`}
                    onClick={() => setDeliveryScope('selected')}
                  >
                    This vendor
                  </button>
                  <button
                    type="button"
                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                      deliveryScope === 'all'
                        ? 'border-orange bg-orange-soft text-navy'
                        : 'border-border bg-white text-steel'
                    }`}
                    onClick={() => setDeliveryScope('all')}
                  >
                    All vendors
                  </button>
                </div>
                <ul className="max-h-[360px] space-y-2 overflow-y-auto">
                  {visibleDeliveries.map((d) => {
                    const next = nextDeliveryStatus(d.status)
                    return (
                      <li key={d.id} className="rounded-xl border border-border px-3 py-2.5">
                        <button
                          type="button"
                          className="w-full text-left"
                          onClick={() => setResult(describeDelivery(d))}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-medium text-navy">{d.material}</p>
                              <p className="text-xs text-steel">
                                {d.qty} {d.unit} · {d.poNumber} · {d.eta}
                              </p>
                              {deliveryScope === 'all' ? (
                                <p className="mt-0.5 text-[11px] text-steel">{d.vendor}</p>
                              ) : null}
                            </div>
                            <Badge tone={statusToTone(d.status)}>{d.status}</Badge>
                          </div>
                        </button>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {next ? (
                            <Button size="sm" variant="secondary" onClick={() => updateDelivery(d.id, 'advance')}>
                              {d.status === 'Scheduled'
                                ? 'Mark in transit'
                                : d.status === 'Attention'
                                  ? 'Receive anyway'
                                  : 'Mark delivered'}
                            </Button>
                          ) : (
                            <span className="text-[11px] font-semibold text-success">Received</span>
                          )}
                          {d.status !== 'Delivered' && d.status !== 'Attention' ? (
                            <Button size="sm" variant="outline" onClick={() => updateDelivery(d.id, 'flag')}>
                              Flag delay
                            </Button>
                          ) : null}
                          {d.status === 'Attention' ? (
                            <Button size="sm" variant="outline" onClick={() => updateDelivery(d.id, 'clear')}>
                              Clear flag
                            </Button>
                          ) : null}
                        </div>
                      </li>
                    )
                  })}
                  {visibleDeliveries.length === 0 ? (
                    <li className="rounded-xl border border-dashed border-border px-3 py-6 text-center text-sm text-steel">
                      No deliveries for this view. Draft a PO from vendor detail to add lines.
                    </li>
                  ) : null}
                </ul>
              </Card>
            </div>
          </div>
        </div>
      ) : null}

      {tab === 'stock' ? (
        <Card>
          <CardHeader
            title="2. Site materials (India)"
            description="Stock updates when you mark a delivery as received. Click a row for detail."
          />
          <ul className="space-y-2">
            {stock.map((m) => (
              <li key={m.id}>
                <button
                  type="button"
                  className="flex w-full items-center justify-between rounded-lg border border-border px-3 py-2 text-left text-sm hover:bg-canvas"
                  onClick={() =>
                    setResult(
                      `${m.name}\nStock: ${m.stock} ${m.unit}\nReorder level: ${m.reorderLevel}\nStatus: ${m.status}`,
                    )
                  }
                >
                  <div>
                    <span className="font-medium text-navy">{m.name}</span>
                    <p className="text-xs text-steel">
                      {m.stock} {m.unit} · reorder {m.reorderLevel}
                    </p>
                  </div>
                  <Badge tone={statusToTone(m.status)}>{m.status}</Badge>
                </button>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      {tab === 'progress' ? (
        <Card>
          <CardHeader title="3. Work progress by stage" description="Typical Indian RCC / masonry sequence — click a stage." />
          <div className="space-y-3">
            {stages.map((stage) => (
              <button
                key={stage.id}
                type="button"
                className="w-full text-left"
                onClick={() =>
                  setResult(`${stage.name}\nProgress: ${stage.progress}%\nStatus: ${stage.status}`)
                }
              >
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-navy">{stage.name}</span>
                  <Badge tone={statusToTone(stage.status)}>{stage.status}</Badge>
                </div>
                <ProgressBar value={stage.progress} />
              </button>
            ))}
          </div>
        </Card>
      ) : null}

      {tab === 'cctv' ? (
        <Card>
          <CardHeader
            title="4. CCTV AI monitoring (demo)"
            description="Analyses deliveries, material movement, and RCC stage — sample events only."
          />
          <div className="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
            <button
              type="button"
              className="flex min-h-48 flex-col items-center justify-center rounded-xl bg-navy text-center text-white"
              onClick={() => {
                setCctvOn(true)
                setResult(
                  'CCTV AI feed unlocked (demo)\nCameras: Gate 01, Yard 03, Block A 02\nClick sample findings on the right — no live video stream.',
                )
              }}
            >
              <Camera className="mb-2 size-8 text-orange" />
              <p className="font-semibold">Site Monitoring Preview – Demo</p>
              <p className="mt-1 px-4 text-xs text-white/60">
                {cctvOn ? 'Sample findings active — click events →' : 'Click to simulate CCTV AI analysis'}
              </p>
            </button>

            <ul className="space-y-2">
              {cctvEvents.map((ev) => (
                <li key={ev.id}>
                  <button
                    type="button"
                    className="w-full rounded-xl border border-border px-3 py-3 text-left text-sm hover:bg-canvas disabled:opacity-40"
                    disabled={!cctvOn}
                    onClick={() =>
                      setResult(
                        `${ev.category} · ${ev.time}\nCamera: ${ev.camera}\n\n${ev.finding}\n\nFeeds the daily construction report (Construction notes).`,
                      )
                    }
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone="info">{ev.category}</Badge>
                      <span className="text-xs text-steel">{ev.time}</span>
                    </div>
                    <p className="mt-2 font-medium text-navy">{ev.finding}</p>
                    <p className="mt-1 text-xs text-steel">{ev.camera}</p>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          {!cctvOn ? (
            <p className="mt-2 text-xs text-steel">Unlock the demo CCTV panel first to inspect sample AI findings.</p>
          ) : null}
        </Card>
      ) : null}
    </AgentPageShell>
  )
}
