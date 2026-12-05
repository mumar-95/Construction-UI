import type { AgentId } from '@/types'

export interface MediaShot {
  src: string
  alt: string
  caption: string
  credit?: string
}

/** Curated Unsplash photography — Indian / construction / real-estate oriented. */
const u = (id: string, w = 1400) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`

export const agentHeroes: Record<AgentId, MediaShot> = {
  orchestration: {
    src: u('photo-1552664730-d307ca884978'),
    alt: 'Programme leadership reviewing construction workflow boards',
    caption: 'Orchestrating the full development lifecycle',
  },
  legal: {
    src: u('photo-1450101499163-c8848c66ca85'),
    alt: 'Legal due diligence documents and contracts on a desk',
    caption: 'Land due diligence · title, EC & GPA',
  },
  market: {
    src: u('photo-1486406146926-c627a92ad1ab'),
    alt: 'Modern Indian city skyline representing real-estate market',
    caption: 'Area analysis · villa vs commercial profitability',
  },
  architecture: {
    src: u('photo-1503387762-592deb58ef4e'),
    alt: 'Architect reviewing building plans and elevations',
    caption: 'Survey sketches to housing plan options',
  },
  construction: {
    src: u('photo-1541888946425-d81bb19240f5'),
    alt: 'Active reinforced concrete construction site',
    caption: 'Vendors, materials & RCC site operations',
  },
  testing: {
    src: u('photo-1581091226825-a6a2a5aee158'),
    alt: 'Engineer validating systems on a laptop at site office',
    caption: 'Validating every agent in the workflow',
  },
}

export const agentTabMedia: Record<string, Record<string, MediaShot>> = {
  legal: {
    upload: {
      src: u('photo-1560518883-ce09059eeffa'),
      alt: 'Residential property documents for land proposal upload',
      caption: 'Land proposal pack intake',
    },
    data: {
      src: u('photo-1454165804606-c3d57bc86b40'),
      alt: 'Analyst segregating required legal data',
      caption: 'Segregate ownership, survey & EC data',
    },
    requests: {
      src: u('photo-1589829545856-d10d557cf95f'),
      alt: 'Legal correspondence and document request files',
      caption: 'Request missing GPA & clarifications',
    },
    jargon: {
      src: '/media/legal-gpa-agreement.jpg',
      alt: 'GPA and development agreement documents with stamp and deed folder',
      caption: 'GPA & development agreement guidance',
    },
  },
  market: {
    area: {
      src: u('photo-1449824913935-59a10b8d2000'),
      alt: 'Aerial view of developing urban residential area',
      caption: 'Your area · plot, zone & demand inputs',
    },
    rates: {
      src: u('photo-1560518883-ce09059eeffa'),
      alt: 'For-sale residential property reflecting market rates',
      caption: 'Portal-style ₹/sq.ft market rates',
    },
    compare: {
      src: u('photo-1600596542815-ffad4c1539a9'),
      alt: 'Premium villa exterior for project type comparison',
      caption: 'Villa vs apartment vs commercial ranking',
    },
    promo: {
      src: u('photo-1560520653-9e0e4c89eb11'),
      alt: 'Real estate marketing launch for residential project',
      caption: 'Promotion drafts & sales escalation',
    },
  },
  architecture: {
    sketch: {
      src: u('photo-1503387762-592deb58ef4e'),
      alt: 'Architectural survey drawings and sketch rolls',
      caption: 'Survey sketch intake',
    },
    plans: {
      src: u('photo-1487958449943-2429e8be8625'),
      alt: 'Modern residential building massing study',
      caption: 'Proposed housing plan typologies',
    },
    preview: {
      src: u('photo-1600585154340-be6161a56a0c'),
      alt: 'Finished villa layout preview exterior',
      caption: 'Layout preview for selected option',
    },
  },
  construction: {
    vendors: {
      src: u('photo-1581094794329-c8112a89af12'),
      alt: 'Construction materials yard and vendor supply',
      caption: 'Indian vendors · cement, TMT, RMC',
    },
    stock: {
      src: u('photo-1504307651254-35680f356dfd'),
      alt: 'Steel reinforcement and construction materials stock',
      caption: 'Site stock · OPC, TMT, AAC & MEP',
    },
    progress: {
      src: u('photo-1541888946425-d81bb19240f5'),
      alt: 'RCC structural frame under construction',
      caption: 'RCC & masonry stage progress',
    },
    cctv: {
      src: u('photo-1557597774-9d273605dfa9'),
      alt: 'Site security and monitoring cameras concept',
      caption: 'CCTV AI deliveries & stage monitoring',
    },
  },
  orchestration: {
    task: {
      src: u('photo-1552664730-d307ca884978'),
      alt: 'Programme lead reviewing a user construction request',
      caption: 'Task Management · identify required agents',
    },
    coord: {
      src: u('photo-1600880292203-757bb62b4baf'),
      alt: 'Assigning work to specialist construction agents',
      caption: 'Agent Coordination · Legal to Construction',
    },
    transfer: {
      src: u('photo-1568992687947-868a62a9f521'),
      alt: 'Passing project documents and reports between teams',
      caption: 'Data Transfer · documents & outputs',
    },
    workflow: {
      src: u('photo-1454165804606-c3d57bc86b40'),
      alt: 'Workflow sequence board for agent execution order',
      caption: 'Workflow Management · first then next',
    },
    validate: {
      src: u('photo-1581091226825-a6a2a5aee158'),
      alt: 'Reviewing agent outputs for completeness',
      caption: 'Validation · return incomplete results',
    },
    report: {
      src: u('photo-1460925895917-afdab827c52f'),
      alt: 'Consolidated project report across all agents',
      caption: 'Final Reporting · one project report',
    },
  },
  testing: {
    suite: {
      src: u('photo-1516321318423-f06f85e504b3'),
      alt: 'Digital checklist and validation workspace',
      caption: 'Choose an agent to validate',
    },
    cases: {
      src: u('photo-1460925895917-afdab827c52f'),
      alt: 'Analytics dashboard for test performance',
      caption: 'Performance checks mapped to the workflow',
    },
  },
}

export function getTabMedia(agentId: string, tabId: string): MediaShot | undefined {
  return agentTabMedia[agentId]?.[tabId]
}

export function getAgentHero(agentId: AgentId): MediaShot {
  return agentHeroes[agentId]
}
