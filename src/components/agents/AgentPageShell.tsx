import { AgentHeroBanner } from '@/components/common/TabMedia'
import { DemoBanner } from '@/components/common/DemoBanner'
import { PageHeader } from '@/components/common/PageHeader'
import { ResultPanel } from '@/components/common/ResultPanel'
import { useResultScope } from '@/context/DemoContext'
import { getAgentHero } from '@/data/agentMedia'
import type { AgentInfo } from '@/types'
import type { ReactNode } from 'react'

export function AgentPageShell({
  agent,
  howItWorks,
  actions,
  children,
}: {
  agent: AgentInfo
  howItWorks: string
  actions?: ReactNode
  children: ReactNode
}) {
  const { result } = useResultScope(agent.id)
  const hero = getAgentHero(agent.id)

  return (
    <div className="animate-fade-in space-y-5">
      <PageHeader title={agent.name} description={howItWorks} actions={actions} />

      <AgentHeroBanner media={hero} eyebrow="BuildPilot AI · Agent workspace" title={agent.name} />

      <DemoBanner>
        Interactive construction-workflow demo with sample data. Click actions and rows to update this
        agent&apos;s sample result (other agents keep their own).
      </DemoBanner>

      {children}

      <ResultPanel
        title={`Sample result · ${agent.shortName}`}
        text={result}
        emptyHint={`Run a ${agent.shortName} action to generate a sample result for this agent.`}
      />
    </div>
  )
}
