'use client'

import React from 'react'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { FiTrendingUp, FiDatabase, FiGlobe, FiBarChart2, FiGrid, FiList, FiClock } from 'react-icons/fi'
import OpportunityCard from './OpportunityCard'

interface CompetitorData {
  company_name: string
  pricing_model: string
  estimated_revenue: string
  review_sentiment: string
  key_gaps: string[]
}

interface OpportunityData {
  opportunity_name: string
  problem_statement: string
  target_persona: string
  category: string
  scores: {
    market_demand: number
    demand_validation: number
    revenue_potential: number
    competitive_gap: number
    ease_of_entry: number
    composite_score: number
  }
  tam_estimate: string
  sam_estimate: string
  revenue_model: string
  pricing_strategy: string
  gtm_strategy: string
  mvp_features: string[]
  revenue_projections: {
    year1_best: string
    year1_realistic: string
    year1_conservative: string
    year3_best: string
    year3_realistic: string
    year3_conservative: string
  }
  demand_evidence: string[]
  competitors: CompetitorData[]
  competitive_intensity: string
  dev_blueprint: string
}

interface AgentResponseData {
  executive_summary: string
  opportunities: OpportunityData[]
  emerging_trends: string[]
  scan_metadata: {
    query: string
    sources_scanned: string[]
    total_opportunities_found: number
    timestamp: string
  }
}

interface OutputPanelProps {
  data: AgentResponseData | null
  loading: boolean
  detailed: boolean
  onToggleDetailed: (val: boolean) => void
  useSample: boolean
  onToggleSample: (val: boolean) => void
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-xs mt-2 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-sm mt-2 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-base mt-3 mb-1">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-xs">{line.slice(2)}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-xs">{line.replace(/^\d+\.\s/, '')}</li>
        if (!line.trim()) return <div key={i} className="h-0.5" />
        return <p key={i} className="text-xs">{line}</p>
      })}
    </div>
  )
}

export default function OutputPanel({
  data,
  loading,
  detailed,
  onToggleDetailed,
  useSample,
  onToggleSample,
}: OutputPanelProps) {
  const opportunities = Array.isArray(data?.opportunities) ? data.opportunities : []
  const sortedOpportunities = [...opportunities].sort((a, b) => (b?.scores?.composite_score ?? 0) - (a?.scores?.composite_score ?? 0))
  const trends = Array.isArray(data?.emerging_trends) ? data.emerging_trends : []
  const metadata = data?.scan_metadata
  const sourcesList = Array.isArray(metadata?.sources_scanned) ? metadata.sources_scanned : []
  const summary = data?.executive_summary ?? ''

  return (
    <div className="flex flex-col h-full bg-background">
      <div className="flex items-center justify-between px-4 h-14 border-b border-border flex-shrink-0">
        <div className="flex items-center gap-2">
          <FiBarChart2 className="w-4 h-4 text-accent" />
          <h2 className="font-serif text-sm font-semibold text-foreground">Intelligence Report</h2>
          {opportunities.length > 0 && (
            <Badge variant="outline" className="text-[10px] border-accent/30 text-accent">{opportunities.length} found</Badge>
          )}
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Label htmlFor="sample-toggle" className="text-[10px] text-muted-foreground cursor-pointer">Sample Data</Label>
            <Switch id="sample-toggle" checked={useSample} onCheckedChange={onToggleSample} className="scale-75" />
          </div>
          <div className="flex items-center gap-2">
            <FiList className="w-3 h-3 text-muted-foreground" />
            <Switch checked={detailed} onCheckedChange={onToggleDetailed} className="scale-75" />
            <FiGrid className="w-3 h-3 text-muted-foreground" />
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {loading && (
          <div className="space-y-4">
            <Skeleton className="h-20 w-full rounded-lg" />
            <Skeleton className="h-40 w-full rounded-lg" />
            <Skeleton className="h-40 w-full rounded-lg" />
          </div>
        )}

        {!loading && !data && (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 rounded-2xl bg-secondary/50 flex items-center justify-center mb-4">
              <FiDatabase className="w-8 h-8 text-muted-foreground/40" />
            </div>
            <h3 className="font-serif text-lg text-foreground mb-1">No Reports Yet</h3>
            <p className="text-xs text-muted-foreground max-w-[300px]">Start a conversation in the Research Console to generate intelligence reports with opportunity scoring.</p>
          </div>
        )}

        {!loading && data && (
          <>
            {summary && (
              <div className="bg-card rounded-lg border border-border p-4">
                <div className="flex items-center gap-1.5 mb-2">
                  <FiTrendingUp className="w-3.5 h-3.5 text-accent" />
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Executive Summary</h3>
                </div>
                <div className="text-foreground">{renderMarkdown(summary)}</div>
              </div>
            )}

            {trends.length > 0 && (
              <div className="bg-card rounded-lg border border-border p-4">
                <div className="flex items-center gap-1.5 mb-2">
                  <FiGlobe className="w-3.5 h-3.5 text-accent" />
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Emerging Trends</h3>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {trends.map((t, i) => (
                    <Badge key={i} variant="secondary" className="text-[10px] bg-accent/10 text-accent border-accent/20">{t}</Badge>
                  ))}
                </div>
              </div>
            )}

            {metadata && (
              <div className="flex items-center gap-4 text-[10px] text-muted-foreground px-1">
                <div className="flex items-center gap-1">
                  <FiDatabase className="w-3 h-3" />
                  <span>{metadata?.total_opportunities_found ?? 0} opportunities found</span>
                </div>
                {sourcesList.length > 0 && (
                  <div className="flex items-center gap-1">
                    <FiGlobe className="w-3 h-3" />
                    <span>{sourcesList.join(', ')}</span>
                  </div>
                )}
                {metadata?.timestamp && (
                  <div className="flex items-center gap-1">
                    <FiClock className="w-3 h-3" />
                    <span>{metadata.timestamp}</span>
                  </div>
                )}
              </div>
            )}

            <Separator />

            <div className="space-y-3">
              {sortedOpportunities.map((opp, i) => (
                <OpportunityCard key={`${opp?.opportunity_name ?? ''}-${i}`} opportunity={opp} index={i} detailed={detailed} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
