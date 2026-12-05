export type StatusTone =
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'neutral'
  | 'pending'

export type AgentId =
  | 'orchestration'
  | 'legal'
  | 'market'
  | 'architecture'
  | 'construction'
  | 'testing'

export type AgentAvailability = 'Available' | 'Busy' | 'Offline'

export interface Project {
  id: string
  name: string
  location: string
  state: string
  district: string
  type: string
  stage: string
  agents: AgentId[]
  progress: number
  updatedAt: string
  budget: string
  status: 'Active' | 'Planning' | 'On Hold' | 'Completed'
}

export interface AgentInfo {
  id: AgentId
  name: string
  shortName: string
  description: string
  availability: AgentAvailability
  tasksCompleted: number
  pendingTasks: number
  lastActivity: string
  path: string
}

export interface ActivityItem {
  id: string
  text: string
  time: string
  agent?: AgentId
  tone?: StatusTone
}

export interface WorkflowStep {
  id: string
  label: string
  agentId?: AgentId
  status: 'Completed' | 'In Progress' | 'Pending' | 'Blocked'
}

export interface DocumentItem {
  id: string
  name: string
  projectId: string
  category: string
  uploadedAt: string
  status: 'Verified' | 'Pending Review' | 'Missing' | 'Requires Attention'
  agent: AgentId
}

export interface ReportItem {
  id: string
  title: string
  type: string
  projectId: string
  agent: AgentId
  generatedAt: string
  status: 'Ready' | 'Draft' | 'Queued'
}

export interface LegalDocument {
  id: string
  name: string
  status: 'Verified' | 'Pending Review' | 'Missing' | 'Requires Attention'
  required: boolean
}

export interface MarketAreaInsight {
  area: string
  ratePerSqft: number
  trend: number
  demand: 'High' | 'Medium' | 'Low'
}

export interface PropertyComparison {
  id: string
  name: string
  type: string
  rate: number
  revenue: string
  cost: string
  profitPct: number
  recommended?: boolean
}

export interface DesignOption {
  id: string
  name: string
  type: '1 BHK' | '2 BHK' | '3 BHK' | 'Villa'
  units: number
  floors: number
  status?: 'Draft' | 'In Review' | 'Approved'
  summary: string
  /** Preview / plan imagery for this housing typology. */
  image: string
  imageAlt: string
}

export interface ConstructionStage {
  id: string
  name: string
  progress: number
  status: 'Completed' | 'In Progress' | 'Pending'
}

export interface MaterialItem {
  id: string
  name: string
  unit: string
  stock: number
  reorderLevel: number
  status: 'Healthy' | 'Low' | 'Critical'
}

export interface Vendor {
  id: string
  name: string
  category: string
  city: string
  state: string
  gstin: string
  materials: string[]
  rating: string
  status: 'Active' | 'Onboarding' | 'Inactive'
  contact: string
  leadDays?: number
}

export type DeliveryStatus = 'Scheduled' | 'In Transit' | 'Delivered' | 'Attention'

export interface Delivery {
  id: string
  vendorId: string
  vendor: string
  material: string
  qty: number
  unit: string
  eta: string
  status: DeliveryStatus
  poNumber: string
}

export interface TestCase {
  id: string
  name: string
  agent: AgentId
  status: 'Passed' | 'Failed' | 'Pending'
  duration: string
}

export interface NotificationItem {
  id: string
  title: string
  body: string
  time: string
  unread: boolean
}
