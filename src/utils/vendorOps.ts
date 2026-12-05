import type { Delivery, DeliveryStatus, Vendor } from '@/types'

const unitForMaterial = (material: string): string => {
  const m = material.toLowerCase()
  if (/rmc|concrete|cum/.test(m)) return 'cum'
  if (/tmt|steel|wire|scrap/.test(m)) return 'MT'
  if (/cement|opc|ppc|psc/.test(m)) return 'bags'
  if (/aac|block/.test(m)) return 'nos'
  if (/pipe|cpvc|upvc|swr|conduit|wire/.test(m)) return 'lengths'
  if (/helmet|harness|prop|mcb/.test(m)) return 'nos'
  return 'units'
}

const defaultQty = (material: string): number => {
  const m = material.toLowerCase()
  if (/rmc/.test(m)) return 30
  if (/tmt|steel/.test(m)) return 12
  if (/cement|opc|ppc/.test(m)) return 250
  if (/aac|block/.test(m)) return 800
  if (/pipe|cpvc/.test(m)) return 60
  return 40
}

export function nextDeliveryStatus(status: DeliveryStatus): DeliveryStatus | null {
  if (status === 'Scheduled') return 'In Transit'
  if (status === 'In Transit' || status === 'Attention') return 'Delivered'
  return null
}

export function advanceEtaLabel(status: DeliveryStatus): string {
  if (status === 'Scheduled') return 'Dispatched · ETA today PM'
  if (status === 'In Transit') return 'Arrived at gate'
  if (status === 'Attention') return 'Recovered · Arrived at gate'
  return 'Received'
}

let poSeq = 4900

export function createDeliveriesFromPo(
  vendor: Vendor,
  materials: string[],
  qtys: Record<string, number>,
): Delivery[] {
  const stamp = Date.now()
  return materials.map((material, i) => {
    poSeq += 1
    const lead = vendor.leadDays ?? 1 + (i % 3)
    const eta =
      lead <= 1 ? 'Tomorrow 10:00' : lead === 2 ? 'Day after tomorrow' : `In ${lead} days · morning`
    return {
      id: `po-${stamp}-${i}`,
      vendorId: vendor.id,
      vendor: vendor.name,
      material,
      qty: qtys[material] ?? defaultQty(material),
      unit: unitForMaterial(material),
      eta,
      status: 'Scheduled' as const,
      poNumber: `PO-${poSeq}`,
    }
  })
}

export function vendorDeliverySummary(deliveries: Delivery[], vendorId?: string) {
  const list = vendorId ? deliveries.filter((d) => d.vendorId === vendorId) : deliveries
  return {
    total: list.length,
    open: list.filter((d) => d.status !== 'Delivered').length,
    attention: list.filter((d) => d.status === 'Attention').length,
    inTransit: list.filter((d) => d.status === 'In Transit').length,
    delivered: list.filter((d) => d.status === 'Delivered').length,
  }
}

export function describeDelivery(d: Delivery): string {
  return [
    `${d.material} · ${d.qty} ${d.unit}`,
    `Vendor: ${d.vendor}`,
    `PO: ${d.poNumber}`,
    `ETA: ${d.eta}`,
    `Status: ${d.status}`,
  ].join('\n')
}
