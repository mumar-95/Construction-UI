import type {
  AgentInfo,
  ConstructionStage,
  Delivery,
  DocumentItem,
  LegalDocument,
  MaterialItem,
  NotificationItem,
  ReportItem,
  TestCase,
  Vendor,
} from '@/types'

export const APP_NAME = 'BuildPilot AI'
export const DEMO_USER = {
  name: 'Priya Menon',
  role: 'Programme Director',
  initials: 'PM',
}

export const agents: AgentInfo[] = [
  {
    id: 'orchestration',
    name: 'Orchestration Agent',
    shortName: 'Orchestrator',
    description:
      'Controls all specialist agents: receives the user request, assigns tasks, transfers data, manages execution order, validates outputs, and produces the final consolidated project report.',
    availability: 'Available',
    tasksCompleted: 24,
    pendingTasks: 3,
    lastActivity: '3 min ago',
    path: '/agents/orchestration',
  },
  {
    id: 'legal',
    name: 'Legal Agent',
    shortName: 'Legal',
    description:
      'Pre-screens land proposals, segregates required data, requests missing documents, and issues feasibility reports with pros/cons plus development agreement / GPA guidance.',
    availability: 'Available',
    tasksCompleted: 48,
    pendingTasks: 5,
    lastActivity: '12 min ago',
    path: '/agents/legal',
  },
  {
    id: 'market',
    name: 'Market & Sales Agent',
    shortName: 'Market',
    description:
      'Analyses market rates and user-provided area analysis, recommends villa vs apartment vs commercial by profitability and zone fit, and drafts promotions — escalating to sales only when needed.',
    availability: 'Busy',
    tasksCompleted: 36,
    pendingTasks: 3,
    lastActivity: '4 min ago',
    path: '/agents/market',
  },
  {
    id: 'architecture',
    name: 'Architecture Agent',
    shortName: 'Architecture',
    description: 'Receives survey sketches and proposes housing plans for the parcel.',
    availability: 'Available',
    tasksCompleted: 29,
    pendingTasks: 4,
    lastActivity: '31 min ago',
    path: '/agents/architecture',
  },
  {
    id: 'construction',
    name: 'Construction & Operations Agent',
    shortName: 'Construction',
    description:
      'Coordinates vendors, tracks stock and work progress, and uses CCTV AI (demo) for deliveries, material movement, and daily stage reports.',
    availability: 'Available',
    tasksCompleted: 62,
    pendingTasks: 8,
    lastActivity: '8 min ago',
    path: '/agents/construction',
  },
  {
    id: 'testing',
    name: 'Testing Agent',
    shortName: 'Testing',
    description: 'Separate agent that tests and validates the performance of the other agents.',
    availability: 'Available',
    tasksCompleted: 112,
    pendingTasks: 2,
    lastActivity: '19 min ago',
    path: '/agents/testing',
  },
]

export const dashboardStats = {
  agentsAvailable: 6,
  pendingReviews: 11,
  completedWorkflows: 9,
}

/** Orchestration Agent — coordinates specialised agents for Indian construction runs. */
export const orchestrationRun = {
  id: 'RUN-HYD-2026-041',
  mode: 'Sequential + gated handoffs',
  parcel: 'Survey No. 128/A · Shamshabad peri-urban belt · Telangana (sample)',
  focus: 'Market analysis → Architecture once villa recommendation locks',
  currentStepId: 'w3',
}

export type HandoffStatus = 'Completed' | 'Queued' | 'Pending' | 'In Progress'

export const orchestrationHandoffs: {
  id: string
  from: string
  to: string
  payload: string
  status: HandoffStatus
  time: string
}[] = [
  {
    id: 'h1',
    from: 'Legal',
    to: 'Market',
    payload: 'Feasibility OK (GPA pending) · proceed with portal rate analysis',
    status: 'Completed',
    time: 'Today · 09:55',
  },
  {
    id: 'h2',
    from: 'Market',
    to: 'Architecture',
    payload: 'Recommend premium villa cluster · request survey sketch for plans',
    status: 'Queued',
    time: 'Today · 10:20',
  },
  {
    id: 'h3',
    from: 'Architecture',
    to: 'Construction',
    payload: 'Approved typology → stage plan + vendor / RMC schedule',
    status: 'Pending',
    time: '—',
  },
  {
    id: 'h4',
    from: 'Orchestrator',
    to: 'Testing',
    payload: 'Validate Legal → Market → Architecture handoff chain',
    status: 'Pending',
    time: '—',
  },
]

/** Stage gates the Orchestrator must clear before advancing the Indian construction run. */
export type GateStatus = 'Cleared' | 'Open' | 'Blocked'

export const orchestrationGates: {
  id: string
  stage: string
  agentId: 'legal' | 'market' | 'architecture' | 'construction' | 'testing'
  requirement: string
  status: GateStatus
  evidence: string
}[] = [
  {
    id: 'g1',
    stage: 'Legal → Market',
    agentId: 'legal',
    requirement: 'Feasibility issued; EC annotation cleared or waived',
    status: 'Cleared',
    evidence: 'Feasibility draft Ready · EC release requested (non-blocking)',
  },
  {
    id: 'g2',
    stage: 'Legal → Market',
    agentId: 'legal',
    requirement: 'Registered GPA lodged (or escrow path approved)',
    status: 'Open',
    evidence: 'GPA still Missing in document pack',
  },
  {
    id: 'g3',
    stage: 'Market → Architecture',
    agentId: 'market',
    requirement: 'Project type recommended from area analysis (villa / apt / commercial)',
    status: 'Open',
    evidence: 'Awaiting user area inputs + Recommend Project Type',
  },
  {
    id: 'g4',
    stage: 'Architecture → Construction',
    agentId: 'architecture',
    requirement: 'Survey sketch accepted + housing plan selected',
    status: 'Blocked',
    evidence: 'No sketch confirmed yet',
  },
  {
    id: 'g5',
    stage: 'Construction → Testing',
    agentId: 'construction',
    requirement: 'Vendor roster + RCC stage baseline logged',
    status: 'Blocked',
    evidence: 'Construction not started for this parcel',
  },
  {
    id: 'g6',
    stage: 'Orchestrator → Testing',
    agentId: 'testing',
    requirement: 'Handoff chain Legal → Market → Architecture validated',
    status: 'Open',
    evidence: 'Suite queued after Architecture handoff completes',
  },
]

export const orchestrationPlaybook = [
  {
    id: 'pb1',
    title: 'Task Management',
    detail: 'Receive the user request and identify which agents are required.',
  },
  {
    id: 'pb2',
    title: 'Agent Coordination',
    detail: 'Assign concrete tasks to Legal, Market, Architecture, and Construction.',
  },
  {
    id: 'pb3',
    title: 'Data Transfer',
    detail: 'Pass documents, reports, and outputs between agents.',
  },
  {
    id: 'pb4',
    title: 'Workflow Management',
    detail: 'Control which agent executes first and which executes next.',
  },
  {
    id: 'pb5',
    title: 'Validation',
    detail: 'Check agent outputs and send incomplete results back for review.',
  },
  {
    id: 'pb6',
    title: 'Final Reporting',
    detail: 'Combine all agent outputs into one consolidated project report.',
  },
]

export type OrchTaskStatus = 'Queued' | 'Assigned' | 'In Progress' | 'Done' | 'Returned'

export const orchestrationCapabilities = [
  {
    id: 'task',
    name: 'Task Management',
    summary: 'Receives the user request and identifies the required agents.',
  },
  {
    id: 'coord',
    name: 'Agent Coordination',
    summary: 'Assigns tasks to Legal, Market, Architecture, and Construction agents.',
  },
  {
    id: 'transfer',
    name: 'Data Transfer',
    summary: 'Passes documents, reports, and outputs between agents.',
  },
  {
    id: 'workflow',
    name: 'Workflow Management',
    summary: 'Controls which agent executes first and which executes next.',
  },
  {
    id: 'validate',
    name: 'Validation',
    summary: 'Checks agent outputs and sends incomplete results back for review.',
  },
  {
    id: 'report',
    name: 'Final Reporting',
    summary: 'Combines all agent outputs into one consolidated project report.',
  },
] as const

/** Sample user requests the Orchestrator can parse into an agent plan. */
export const orchestrationRequestPresets = [
  {
    id: 'req1',
    title: 'Full land-to-build cycle',
    text: 'Evaluate Survey No. 128/A Shamshabad for a mid-rise residential project. Run legal diligence, recommend villa vs commercial by profitability, propose housing plans from survey sketch, and prepare construction vendor / RMC plan.',
    agents: ['legal', 'market', 'architecture', 'construction'] as const,
  },
  {
    id: 'req2',
    title: 'Legal + market only',
    text: 'Pre-screen land proposal pack for title / EC / GPA risks and recommend the most profitable project type for this peri-urban belt using portal rates.',
    agents: ['legal', 'market'] as const,
  },
  {
    id: 'req3',
    title: 'Design + site ops',
    text: 'Accept survey sketch, propose apartment vs villa plans, then coordinate Indian cement / TMT / RMC vendors for foundation start.',
    agents: ['architecture', 'construction'] as const,
  },
]

export const initialOrchestrationTasks: {
  id: string
  agentId: 'legal' | 'market' | 'architecture' | 'construction'
  title: string
  brief: string
  status: OrchTaskStatus
  dependsOn?: string
}[] = [
  {
    id: 't-legal',
    agentId: 'legal',
    title: 'Land diligence & feasibility',
    brief: 'Pre-screen proposal, segregate EC / Patta / GPA, issue feasibility with pros & cons.',
    status: 'Queued',
  },
  {
    id: 't-market',
    agentId: 'market',
    title: 'Area analysis & type recommendation',
    brief: 'Score villa vs apartment vs commercial from user area inputs and portal ₹/sq.ft rates.',
    status: 'Queued',
    dependsOn: 't-legal',
  },
  {
    id: 't-arch',
    agentId: 'architecture',
    title: 'Housing plans from survey sketch',
    brief: 'Accept sketch and propose typology options aligned to Market recommendation.',
    status: 'Queued',
    dependsOn: 't-market',
  },
  {
    id: 't-const',
    agentId: 'construction',
    title: 'Vendor / stock / RCC baseline',
    brief: 'Coordinate Indian vendors, materials, and stage plan once typology is approved.',
    status: 'Queued',
    dependsOn: 't-arch',
  },
]

export type TransferStatus = 'Ready' | 'In Transit' | 'Delivered' | 'Held'

export const initialDataTransfers: {
  id: string
  from: string
  to: string
  artifact: string
  kind: 'Document' | 'Report' | 'Output'
  status: TransferStatus
}[] = [
  {
    id: 'x1',
    from: 'Legal',
    to: 'Market',
    artifact: 'Land acquisition feasibility (sample)',
    kind: 'Report',
    status: 'Held',
  },
  {
    id: 'x2',
    from: 'Legal',
    to: 'Orchestrator',
    artifact: 'GPA / EC document pack status',
    kind: 'Document',
    status: 'Held',
  },
  {
    id: 'x3',
    from: 'Market',
    to: 'Architecture',
    artifact: 'Villa cluster recommendation + area rates',
    kind: 'Output',
    status: 'Held',
  },
  {
    id: 'x4',
    from: 'Architecture',
    to: 'Construction',
    artifact: 'Selected housing layout package',
    kind: 'Output',
    status: 'Held',
  },
  {
    id: 'x5',
    from: 'Construction',
    to: 'Orchestrator',
    artifact: 'CCTV daily / vendor stock snapshot',
    kind: 'Report',
    status: 'Held',
  },
]

export type ValidationVerdict = 'Pass' | 'Incomplete' | 'Fail'

export const initialValidationChecks: {
  id: string
  agentId: 'legal' | 'market' | 'architecture' | 'construction'
  output: string
  verdict: ValidationVerdict
  note: string
}[] = [
  {
    id: 'v1',
    agentId: 'legal',
    output: 'Feasibility report',
    verdict: 'Incomplete',
    note: 'Not started — await Legal Agent output.',
  },
  {
    id: 'v2',
    agentId: 'market',
    output: 'Project type recommendation',
    verdict: 'Incomplete',
    note: 'Not started — await Market Agent recommendation.',
  },
  {
    id: 'v3',
    agentId: 'architecture',
    output: 'Housing plan options',
    verdict: 'Incomplete',
    note: 'Not started — await survey sketch and plans.',
  },
  {
    id: 'v4',
    agentId: 'construction',
    output: 'Vendor + stage baseline',
    verdict: 'Incomplete',
    note: 'Not started — await Construction Agent baseline.',
  },
]

export const legalDocuments: LegalDocument[] = [
  { id: 'ld1', name: 'Sale deed / title deed extract', status: 'Verified', required: true },
  { id: 'ld2', name: 'Patta / Khata / mutation extract', status: 'Verified', required: true },
  { id: 'ld3', name: '7/12 / RTC / village survey map', status: 'Pending Review', required: true },
  { id: 'ld4', name: 'Encumbrance Certificate (EC) — 30 yrs', status: 'Requires Attention', required: true },
  { id: 'ld5', name: 'RERA / layout sanction status note', status: 'Pending Review', required: true },
  { id: 'ld6', name: 'Development agreement draft', status: 'Pending Review', required: true },
  { id: 'ld7', name: 'GPA / Power of Attorney', status: 'Missing', required: true },
  { id: 'ld8', name: 'Local body / DTCP / HMDA NOC', status: 'Missing', required: false },
]

export const legalSummary = {
  feasibility:
    'Land acquisition feasibility (sample — India): Parcel appears suitable for mid-rise residential under current land-use. Proceed only after GPA is registered, EC clarifications are closed, and local planning NOC path is clear. Illustrative — not a legal opinion.',
  pros: [
    'Clear sale-deed chain for the primary survey number (sample)',
    'Patta / Khata matches owner name on proposal',
    'Approach road and electricity / water stubs documented',
  ],
  cons: [
    'GPA not yet executed / registered',
    'EC shows one unresolved charge annotation',
    'Planning NOC / layout sanction still pending',
  ],
}

/** Required docs the Legal Agent segregates from a land proposal (Construction notes). */
export const legalRequiredData = [
  { key: 'ownership', label: 'Ownership / sale-deed chain', status: 'Captured' },
  { key: 'survey', label: 'Survey no. / village map / 7-12', status: 'Captured' },
  { key: 'revenue', label: 'Patta / Khata / mutation', status: 'Captured' },
  { key: 'encumbrance', label: 'EC / charge history', status: 'Needs review' },
  { key: 'planning', label: 'DTCP / ULB / RERA notes', status: 'Partial' },
  { key: 'agreements', label: 'Development agreement terms', status: 'Partial' },
  { key: 'gpa', label: 'GPA / Power of Attorney', status: 'Missing' },
]

export const legalDocumentRequests = [
  {
    id: 'req1',
    document: 'Registered GPA (executed)',
    reason: 'Required to complete land acquisition / development authority chain',
    status: 'Requested',
  },
  {
    id: 'req2',
    document: 'Updated EC with release deed for annotation #2',
    reason: 'EC segregate flagged an open charge without discharge',
    status: 'Requested',
  },
  {
    id: 'req3',
    document: 'Local planning / DTCP acknowledgement',
    reason: 'Layout sanction path not yet evidenced in the pack',
    status: 'Requested',
  },
]

/** Sample legal jargon for Indian development agreements / GPA. */
export const legalJargon = [
  {
    id: 'j1',
    term: 'GPA (General Power of Attorney)',
    meaning:
      'Authorises a nominated attorney for sale, development, or registration steps; preferably registered for Indian land transactions.',
  },
  {
    id: 'j2',
    term: 'Development Agreement (JD / DA)',
    meaning:
      'Contract between landowner and developer covering cash + built-up share (area share), timelines, and handover.',
  },
  {
    id: 'j3',
    term: 'Encumbrance Certificate (EC)',
    meaning: 'Sub-registrar record of registered transactions / charges on the property for a stated period.',
  },
  {
    id: 'j4',
    term: 'Patta / Khata',
    meaning: 'Revenue / municipal ownership record used with title documents during due diligence.',
  },
  {
    id: 'j5',
    term: 'RERA',
    meaning: 'Real Estate (Regulation and Development) Act compliance for marketing and project registration.',
  },
]

export const marketTrendSeries = [
  { month: 'Jul', villa: 112, commercial: 104, apartment: 100 },
  { month: 'Aug', villa: 114, commercial: 106, apartment: 101 },
  { month: 'Sep', villa: 118, commercial: 105, apartment: 103 },
  { month: 'Oct', villa: 121, commercial: 108, apartment: 105 },
  { month: 'Nov', villa: 124, commercial: 110, apartment: 107 },
  { month: 'Dec', villa: 128, commercial: 112, apartment: 109 },
]

export const salesLeads = [
  { id: 'sl1', name: 'Ananya Reddy', interest: '3BHK unit', stage: 'Qualified', value: '₹1.8 Cr' },
  { id: 'sl2', name: 'Ravi Teja', interest: 'Villa plot', stage: 'Proposal', value: '₹95 L' },
  { id: 'sl3', name: 'Deccan Realty', interest: 'Commercial floor plate', stage: 'Negotiation', value: '₹22 Cr' },
  { id: 'sl4', name: 'Sneha Rao', interest: '2BHK unit', stage: 'New', value: '₹72 L' },
]

export const constructionStages: ConstructionStage[] = [
  { id: 'cs1', name: 'Site clearing & marking', progress: 100, status: 'Completed' },
  { id: 'cs2', name: 'Foundation / PCC & footing', progress: 100, status: 'Completed' },
  { id: 'cs3', name: 'RCC structural frame', progress: 72, status: 'In Progress' },
  { id: 'cs4', name: 'Block / brick masonry', progress: 38, status: 'In Progress' },
  { id: 'cs5', name: 'Electrical, plumbing & HVAC rough-in', progress: 18, status: 'Pending' },
  { id: 'cs6', name: 'Plaster, flooring & finishing', progress: 5, status: 'Pending' },
]

/** Typical Indian site materials (sample stock). */
export const materials: MaterialItem[] = [
  { id: 'm1', name: 'OPC 53 / PPC cement', unit: 'bags (50 kg)', stock: 820, reorderLevel: 300, status: 'Healthy' },
  { id: 'm2', name: 'TMT Fe500D — 12 mm', unit: 'MT', stock: 28, reorderLevel: 15, status: 'Healthy' },
  { id: 'm3', name: 'TMT Fe500D — 16/20 mm', unit: 'MT', stock: 14, reorderLevel: 12, status: 'Healthy' },
  { id: 'm4', name: 'RMC M25 / M30', unit: 'm³', stock: 55, reorderLevel: 80, status: 'Low' },
  { id: 'm5', name: 'M-sand / river sand', unit: 'brass / m³', stock: 40, reorderLevel: 50, status: 'Low' },
  { id: 'm6', name: '20 mm / 40 mm aggregate', unit: 'm³', stock: 95, reorderLevel: 40, status: 'Healthy' },
  { id: 'm7', name: 'Fly-ash / AAC blocks', unit: 'nos', stock: 12000, reorderLevel: 5000, status: 'Healthy' },
  { id: 'm8', name: 'Shuttering plywood + props', unit: 'sets', stock: 180, reorderLevel: 80, status: 'Healthy' },
  { id: 'm9', name: 'Electrical PVC conduit & wires', unit: 'coils / coils', stock: 35, reorderLevel: 50, status: 'Critical' },
  { id: 'm10', name: 'CPVC / UPVC plumbing pipes', unit: 'lengths', stock: 220, reorderLevel: 100, status: 'Healthy' },
]

/** Sample Indian construction vendors — used dynamically in Construction Agent. */
export const vendors: Vendor[] = [
  {
    id: 'v1',
    name: 'Tata Tiscon Distributors — Deccan Steel',
    category: 'TMT / structural steel',
    city: 'Hyderabad',
    state: 'Telangana',
    gstin: '36AABCD1234A1Z5',
    materials: ['TMT Fe500D 8–32 mm', 'Binding wire'],
    rating: 'A',
    status: 'Active',
    contact: '+91 98765 41001',
  },
  {
    id: 'v2',
    name: 'UltraTech Cement Stockist — Sri Sai Traders',
    category: 'Cement',
    city: 'Rangareddy',
    state: 'Telangana',
    gstin: '36BBCDE2345B1Z6',
    materials: ['OPC 53', 'PPC', 'PSC'],
    rating: 'A',
    status: 'Active',
    contact: '+91 98765 41002',
  },
  {
    id: 'v3',
    name: 'RMC India — Plant #4',
    category: 'Ready-mix concrete',
    city: 'Hyderabad',
    state: 'Telangana',
    gstin: '36CCDEF3456C1Z7',
    materials: ['RMC M20–M40', 'Pumping'],
    rating: 'A-',
    status: 'Active',
    contact: '+91 98765 41003',
  },
  {
    id: 'v4',
    name: 'AAC Blocks — Biltech / local yard',
    category: 'Masonry blocks',
    city: 'Sangareddy',
    state: 'Telangana',
    gstin: '36DDEFG4567D1Z8',
    materials: ['AAC blocks', 'Thin-bed mortar'],
    rating: 'B+',
    status: 'Active',
    contact: '+91 98765 41004',
  },
  {
    id: 'v5',
    name: 'Polycab / Havells Electricals — Metro Electricals',
    category: 'Electrical MEP',
    city: 'Hyderabad',
    state: 'Telangana',
    gstin: '36EEFGH5678E1Z9',
    materials: ['Wires', 'MCB DB', 'PVC conduit'],
    rating: 'A-',
    status: 'Onboarding',
    contact: '+91 98765 41005',
  },
  {
    id: 'v6',
    name: 'Astral / Supreme Plumbing — Jalflow',
    category: 'Plumbing MEP',
    city: 'Warangal',
    state: 'Telangana',
    gstin: '36FFGHI6789F1Z0',
    materials: ['CPVC', 'UPVC', 'SWR pipes'],
    rating: 'A',
    status: 'Active',
    contact: '+91 98765 41006',
  },
  {
    id: 'v7',
    name: 'JSW Neosteel / local scrap yard',
    category: 'Steel accessories',
    city: 'Karimnagar',
    state: 'Telangana',
    gstin: '36GGHIJ7890G1Z1',
    materials: ['Stirrups', 'Cover blocks', 'Chairs'],
    rating: 'B',
    status: 'Inactive',
    contact: '+91 98765 41007',
  },
  {
    id: 'v8',
    name: 'SiteSafe Bharat PPE',
    category: 'Safety & scaffolding',
    city: 'Hyderabad',
    state: 'Telangana',
    gstin: '36HHIJK8901H1Z2',
    materials: ['Helmets', 'Harness', 'Cuplock props'],
    rating: 'A',
    status: 'Active',
    contact: '+91 98765 41008',
  },
]

export const vendorCategories = [
  'All',
  'TMT / structural steel',
  'Cement',
  'Ready-mix concrete',
  'Masonry blocks',
  'Electrical MEP',
  'Plumbing MEP',
  'Steel accessories',
  'Safety & scaffolding',
]

export const deliveries: Delivery[] = [
  {
    id: 'd1',
    vendorId: 'v1',
    vendor: 'Tata Tiscon Distributors — Deccan Steel',
    material: 'TMT Fe500D 12 mm',
    qty: 18,
    unit: 'MT',
    eta: 'Today 16:00',
    status: 'In Transit',
    poNumber: 'PO-4821',
  },
  {
    id: 'd2',
    vendorId: 'v2',
    vendor: 'UltraTech Cement Stockist — Sri Sai Traders',
    material: 'OPC 53 cement',
    qty: 400,
    unit: 'bags',
    eta: 'Tomorrow 09:30',
    status: 'Scheduled',
    poNumber: 'PO-4822',
  },
  {
    id: 'd3',
    vendorId: 'v3',
    vendor: 'RMC India — Plant #4',
    material: 'RMC M25',
    qty: 45,
    unit: 'cum',
    eta: 'Delayed +90 min',
    status: 'Attention',
    poNumber: 'PO-4823',
  },
  {
    id: 'd4',
    vendorId: 'v4',
    vendor: 'AAC Blocks — Biltech / local yard',
    material: 'AAC blocks',
    qty: 1200,
    unit: 'nos',
    eta: 'Day after tomorrow',
    status: 'Scheduled',
    poNumber: 'PO-4824',
  },
  {
    id: 'd5',
    vendorId: 'v1',
    vendor: 'Tata Tiscon Distributors — Deccan Steel',
    material: 'Binding wire',
    qty: 2,
    unit: 'MT',
    eta: 'Friday 11:00',
    status: 'Scheduled',
    poNumber: 'PO-4825',
  },
  {
    id: 'd6',
    vendorId: 'v6',
    vendor: 'Astral / Supreme Plumbing — Jalflow',
    material: 'CPVC pipes',
    qty: 80,
    unit: 'lengths',
    eta: 'Monday 10:00',
    status: 'Scheduled',
    poNumber: 'PO-4826',
  },
]

export const siteTimeline = [
  { time: '07:30', text: 'Toolbox talk completed — 52 workers.' },
  { time: '09:15', text: 'Block A Level 9 pour started (east wing).' },
  { time: '11:40', text: 'Electrical rough-in — Block B L3–L4.' },
  { time: '14:05', text: 'RMC delay flagged (+90 min); no critical-path impact.' },
  { time: '16:20', text: 'Safety walkthrough — scaffolding zone C cleared.' },
]

/** Sample CCTV AI findings (Construction notes) — demo only, no live cameras. */
export const cctvEvents = [
  {
    id: 'cam1',
    camera: 'Gate cam 01',
    finding: 'TMT truck checked in — matches Deccan Steel PO #4821 (GST e-way bill verified)',
    category: 'Deliveries',
    time: '09:05',
  },
  {
    id: 'cam2',
    camera: 'Yard cam 03',
    finding: 'Material movement: TMT Fe500D transferred from bay B → Block A tower crane',
    category: 'Material movement',
    time: '10:42',
  },
  {
    id: 'cam3',
    camera: 'Block A cam 02',
    finding: 'Stage detected: RCC structural frame — Level 9 formwork / slab casting prep',
    category: 'Construction stage',
    time: '11:18',
  },
  {
    id: 'cam4',
    camera: 'Gate cam 01',
    finding: 'Unscheduled vehicle dwell > 12 min — flagged for site office review',
    category: 'Deliveries',
    time: '13:50',
  },
]

export const testCases: TestCase[] = [
  {
    id: 't0',
    name: 'Orchestration: sequence Legal → Market → Architecture → Construction',
    agent: 'orchestration',
    status: 'Passed',
    duration: '0.7s',
  },
  {
    id: 't1',
    name: 'Legal: pre-screen land proposal & segregate EC / Patta / GPA data',
    agent: 'legal',
    status: 'Passed',
    duration: '1.2s',
  },
  {
    id: 't2',
    name: 'Legal: request missing registered GPA / EC release',
    agent: 'legal',
    status: 'Passed',
    duration: '0.9s',
  },
  {
    id: 't3',
    name: 'Legal: feasibility report with pros & cons (Indian land pack)',
    agent: 'legal',
    status: 'Passed',
    duration: '1.4s',
  },
  {
    id: 't4',
    name: 'Market: ingest sample rates (99acres / Magicbricks style)',
    agent: 'market',
    status: 'Passed',
    duration: '1.1s',
  },
  {
    id: 't5',
    name: 'Market: villa vs commercial profitability recommendation',
    agent: 'market',
    status: 'Passed',
    duration: '1.3s',
  },
  {
    id: 't6',
    name: 'Market: promotion draft + sales escalation rule',
    agent: 'market',
    status: 'Failed',
    duration: '1.5s',
  },
  {
    id: 't7',
    name: 'Architecture: accept survey sketch & propose housing plan',
    agent: 'architecture',
    status: 'Passed',
    duration: '2.1s',
  },
  {
    id: 't8',
    name: 'Construction: Indian vendor + cement/TMT/RMC stock tracking',
    agent: 'construction',
    status: 'Passed',
    duration: '1.0s',
  },
  {
    id: 't9',
    name: 'Construction: CCTV AI daily report (deliveries / RCC stage)',
    agent: 'construction',
    status: 'Pending',
    duration: '—',
  },
  {
    id: 't10',
    name: 'Orchestration handoff: Legal → Market → Architecture',
    agent: 'testing',
    status: 'Passed',
    duration: '0.8s',
  },
]

export const documents: DocumentItem[] = [
  {
    id: 'doc1',
    name: 'Sale Deed / Title Extract',
    projectId: 'workflow',
    category: 'Legal',
    uploadedAt: '2026-11-12',
    status: 'Verified',
    agent: 'legal',
  },
  {
    id: 'doc2',
    name: 'Market Comps Pack (₹/sq.ft)',
    projectId: 'workflow',
    category: 'Market',
    uploadedAt: '2026-12-01',
    status: 'Pending Review',
    agent: 'market',
  },
  {
    id: 'doc3',
    name: 'Survey Sketch + Village Map Rev B',
    projectId: 'workflow',
    category: 'Architecture',
    uploadedAt: '2026-11-26',
    status: 'Verified',
    agent: 'architecture',
  },
  {
    id: 'doc4',
    name: 'GPA Draft (unregistered)',
    projectId: 'workflow',
    category: 'Legal',
    uploadedAt: '2026-12-03',
    status: 'Requires Attention',
    agent: 'legal',
  },
  {
    id: 'doc5',
    name: 'Daily Site Report (RCC Level 9)',
    projectId: 'workflow',
    category: 'Construction',
    uploadedAt: '2026-12-04',
    status: 'Verified',
    agent: 'construction',
  },
  {
    id: 'doc6',
    name: 'Housing Layout Preview',
    projectId: 'workflow',
    category: 'Architecture',
    uploadedAt: '2026-12-02',
    status: 'Pending Review',
    agent: 'architecture',
  },
  {
    id: 'doc7',
    name: 'Land Proposal Pack (Patta / EC)',
    projectId: 'workflow',
    category: 'Legal',
    uploadedAt: '2026-11-30',
    status: 'Missing',
    agent: 'legal',
  },
  {
    id: 'doc8',
    name: 'Orchestration Run Log',
    projectId: 'workflow',
    category: 'Orchestration',
    uploadedAt: '2026-12-05',
    status: 'Verified',
    agent: 'orchestration',
  },
]

export const reports: ReportItem[] = [
  {
    id: 'r0',
    title: 'Orchestration Run Summary',
    type: 'Orchestration',
    projectId: 'workflow',
    agent: 'orchestration',
    generatedAt: '2026-12-05',
    status: 'Ready',
  },
  {
    id: 'r1',
    title: 'Land Acquisition Feasibility',
    type: 'Legal feasibility',
    projectId: 'workflow',
    agent: 'legal',
    generatedAt: '2026-12-04',
    status: 'Ready',
  },
  {
    id: 'r2',
    title: 'Market Analysis Report',
    type: 'Market analysis',
    projectId: 'workflow',
    agent: 'market',
    generatedAt: '2026-12-03',
    status: 'Ready',
  },
  {
    id: 'r3',
    title: 'Architecture Options Pack',
    type: 'Architecture',
    projectId: 'workflow',
    agent: 'architecture',
    generatedAt: '2026-12-02',
    status: 'Draft',
  },
  {
    id: 'r4',
    title: 'Construction Progress Report',
    type: 'Construction progress',
    projectId: 'workflow',
    agent: 'construction',
    generatedAt: '2026-12-05',
    status: 'Ready',
  },
  {
    id: 'r5',
    title: 'Agent Validation Suite',
    type: 'Agent testing',
    projectId: 'workflow',
    agent: 'testing',
    generatedAt: '2026-12-05',
    status: 'Queued',
  },
]

export const notifications: NotificationItem[] = [
  {
    id: 'n0',
    title: 'Orchestrator handoff queued',
    body: 'Market → Architecture handoff ready once villa recommendation locks.',
    time: '3 min ago',
    unread: true,
  },
  {
    id: 'n1',
    title: 'Legal review ready',
    body: 'Land acquisition feasibility draft is ready to preview.',
    time: '12 min ago',
    unread: true,
  },
  {
    id: 'n2',
    title: 'Low stock alert',
    body: 'RMC M25 / M30 is below reorder level on Block A.',
    time: '41 min ago',
    unread: true,
  },
  {
    id: 'n3',
    title: 'Design approval requested',
    body: 'Garden villa typology submitted for stakeholder review.',
    time: '2 hrs ago',
    unread: false,
  },
]

export function getAgentName(id: string) {
  return agents.find((a) => a.id === id)?.name ?? id
}
