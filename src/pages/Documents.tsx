import { Badge, statusToTone } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { DemoBanner } from '@/components/common/DemoBanner'
import { PageHeader } from '@/components/common/PageHeader'
import { ResultPanel } from '@/components/common/ResultPanel'
import { AgentHeroBanner } from '@/components/common/TabMedia'
import { useResultScope } from '@/context/DemoContext'
import { getAgentHero } from '@/data/agentMedia'
import { documents, getAgentName } from '@/data/mockData'
import { useDemoAction } from '@/hooks/useDemoAction'
import { useMemo, useState } from 'react'

const docsHero = {
  src: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=1400&q=80',
  alt: 'Construction project documents and contracts archive',
  caption: 'Shared document library across the agent workflow',
}

export function Documents() {
  const { result, setResult } = useResultScope('documents')
  const { run, isLoading } = useDemoAction('documents')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')

  const categories = ['All', ...Array.from(new Set(documents.map((d) => d.category)))]

  const filtered = useMemo(() => {
    return documents.filter((d) => {
      const q = query.toLowerCase()
      const matchQ = !q || d.name.toLowerCase().includes(q) || d.category.toLowerCase().includes(q)
      const matchC = category === 'All' || d.category === category
      return matchQ && matchC
    })
  }, [query, category])

  return (
    <div className="animate-fade-in space-y-5">
      <PageHeader title="Documents" description="Sample documents used across the construction workflow agents." />
      <AgentHeroBanner media={docsHero} eyebrow="Library" title="Project documents" />
      <DemoBanner>Filter and open sample documents — no files are stored on a server.</DemoBanner>

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search documents…"
          className="h-10 flex-1 rounded-xl border border-border bg-white px-3 text-sm outline-none focus:border-orange"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-10 rounded-xl border border-border bg-white px-3 text-sm"
        >
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        {filtered.map((doc) => {
          const hero = getAgentHero(doc.agent)
          return (
            <div
              key={doc.id}
              className="flex flex-col gap-3 overflow-hidden rounded-xl border border-border bg-white shadow-card sm:flex-row sm:items-center"
            >
              <img src={hero.src} alt="" className="h-24 w-full object-cover sm:h-20 sm:w-28" loading="lazy" />
              <button
                type="button"
                className="min-w-0 flex-1 px-4 py-3 text-left sm:px-2"
                onClick={() =>
                  setResult(
                    `${doc.name}\nCategory: ${doc.category}\nStatus: ${doc.status}\nAgent: ${getAgentName(doc.agent)}`,
                  )
                }
              >
                <p className="font-semibold text-navy">{doc.name}</p>
                <p className="text-xs text-steel">
                  {doc.category} · {getAgentName(doc.agent)}
                </p>
              </button>
              <div className="flex items-center gap-2 px-4 pb-3 sm:px-4 sm:pb-0">
                <Badge tone={statusToTone(doc.status)}>{doc.status}</Badge>
                <Button
                  size="sm"
                  variant="outline"
                  loading={isLoading(`view-${doc.id}`)}
                  onClick={() =>
                    run(`view-${doc.id}`, {
                      successTitle: 'Document opened',
                      resultText: `Previewing “${doc.name}” (sample).`,
                    })
                  }
                >
                  View
                </Button>
              </div>
            </div>
          )
        })}
        {filtered.length === 0 ? <p className="text-sm text-steel">No sample documents match.</p> : null}
      </div>

      <ResultPanel title="Sample result · Documents" text={result} />
    </div>
  )
}
