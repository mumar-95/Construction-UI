import type {
  ActivityItem,
  DesignOption,
  LegalDocument,
  PropertyComparison,
  WorkflowStep,
} from '@/types'

/** Fixed sample dataset for the Indian construction multi-agent workflow demo. */
export const workflowSample = {
  workflow: [
    { id: 'w0', label: 'Orchestration', agentId: 'orchestration', status: 'In Progress' },
    { id: 'w1', label: 'Land Proposal', status: 'Pending' },
    { id: 'w2', label: 'Legal Review', agentId: 'legal', status: 'Pending' },
    { id: 'w3', label: 'Market Analysis', agentId: 'market', status: 'Pending' },
    { id: 'w4', label: 'Architecture Planning', agentId: 'architecture', status: 'Pending' },
    { id: 'w5', label: 'Construction Operations', agentId: 'construction', status: 'Pending' },
    { id: 'w6', label: 'Testing & Validation', agentId: 'testing', status: 'Pending' },
  ] as WorkflowStep[],

  activities: [
    {
      id: 'a0',
      text: 'Orchestration Agent sequenced Legal → Market and queued Architecture handoff.',
      time: 'Today · 10:05',
      agent: 'orchestration' as const,
      tone: 'info' as const,
    },
    {
      id: 'a1',
      text: 'Legal Agent completed land-proposal pre-screen and requested registered GPA.',
      time: 'Today · 09:40',
      agent: 'legal' as const,
      tone: 'warning' as const,
    },
    {
      id: 'a2',
      text: 'Market Agent compared villa vs commercial using sample ₹/sq.ft portal rates.',
      time: 'Today · 08:55',
      agent: 'market' as const,
      tone: 'info' as const,
    },
    {
      id: 'a3',
      text: 'Architecture Agent waiting on survey sketch for housing-plan options.',
      time: 'Yesterday · 17:20',
      agent: 'architecture' as const,
      tone: 'pending' as const,
    },
    {
      id: 'a4',
      text: 'Construction Agent ready for Indian vendors, TMT/RMC stock, and CCTV daily report.',
      time: 'Yesterday · 14:05',
      agent: 'construction' as const,
      tone: 'info' as const,
    },
  ] as ActivityItem[],

  marketRates: [
    { id: 'r1', source: '99acres.com (sample · Hyderabad ORR)', listingType: 'Villa', ratePerSqft: 9800, trend: '+2.6%' },
    { id: 'r2', source: 'magicbricks.com (sample · Gachibowli)', listingType: 'Apartment', ratePerSqft: 8200, trend: '+3.2%' },
    { id: 'r3', source: '99acres.com (sample · HITEC / Financial Dist.)', listingType: 'Commercial', ratePerSqft: 11200, trend: '+1.9%' },
    { id: 'r4', source: 'housing.com (sample · Shamshabad belt)', listingType: 'Plotted', ratePerSqft: 4500, trend: '+4.1%' },
  ],

  comparisons: [
    {
      id: 'c1',
      name: 'Premium Villa Cluster',
      type: 'Villa',
      rate: 9800,
      revenue: '₹96 Cr',
      cost: '₹74 Cr',
      profitPct: 22.9,
      recommended: true,
    },
    {
      id: 'c2',
      name: 'G+11 Mid-rise Apartments',
      type: 'Apartment',
      rate: 8200,
      revenue: '₹168 Cr',
      cost: '₹138 Cr',
      profitPct: 17.8,
    },
    {
      id: 'c3',
      name: 'Neighbourhood Retail + Office',
      type: 'Commercial',
      rate: 11200,
      revenue: '₹42 Cr',
      cost: '₹34 Cr',
      profitPct: 19.0,
    },
  ] as PropertyComparison[],

  promotions: [
    {
      id: 'p1',
      channel: 'Site + WhatsApp Business',
      headline: 'RERA-ready early bird launch — sample campaign',
      status: 'Ready to post',
      escalateToSales: false,
    },
    {
      id: 'p2',
      channel: 'Portal boost (99acres / Magicbricks sample)',
      headline: 'High-intent lead needs telecall follow-up',
      status: 'Needs sales call',
      escalateToSales: true,
    },
  ],

  legalDocs: [
    { id: 'ld1', name: 'Sale deed / title deed extract', status: 'Verified', required: true },
    { id: 'ld2', name: 'Patta / Khata / mutation extract', status: 'Verified', required: true },
    { id: 'ld3', name: '7/12 / RTC / village survey map', status: 'Pending Review', required: true },
    { id: 'ld4', name: 'Encumbrance Certificate (EC) — 30 yrs', status: 'Requires Attention', required: true },
    { id: 'ld5', name: 'Development agreement draft', status: 'Pending Review', required: true },
    { id: 'ld6', name: 'GPA / Power of Attorney', status: 'Missing', required: true },
    { id: 'ld7', name: 'Local body / DTCP / HMDA NOC', status: 'Missing', required: false },
  ] as LegalDocument[],

  /** Catalog used when Architecture recommends from survey sketch (1/2/3 BHK, Villa). */
  designs: [
    {
      id: 'h-1bhk',
      name: '1 BHK Compact Homes',
      type: '1 BHK',
      units: 96,
      floors: 8,
      summary:
        'Compact 1 BHK stack for higher unit count on smaller / denser parcels.',
      image:
        'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1400&q=80',
      imageAlt: 'Compact one-bedroom apartment interior for 1 BHK plan',
    },
    {
      id: 'h-2bhk',
      name: '2 BHK Family Residences',
      type: '2 BHK',
      units: 120,
      floors: 10,
      summary:
        'Balanced 2 BHK family product with dual bedrooms and utility niche.',
      image:
        'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1400&q=80',
      imageAlt: 'Spacious two-bedroom apartment living room for 2 BHK plan',
    },
    {
      id: 'h-3bhk',
      name: '3 BHK Premium Residences',
      type: '3 BHK',
      units: 72,
      floors: 9,
      summary:
        'Larger 3 BHK plates for family upgraders on wider frontage parcels.',
      image:
        'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1400&q=80',
      imageAlt: 'Premium three-bedroom apartment living space for 3 BHK plan',
    },
    {
      id: 'h-villa',
      name: 'Gated Villa Cluster',
      type: 'Villa',
      units: 36,
      floors: 2,
      summary:
        'Low-density villa cluster with private sit-outs for larger peri-urban plots.',
      image:
        'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1400&q=80',
      imageAlt: 'Premium gated villa exterior with landscaped frontage',
    },
  ] as DesignOption[],
}
