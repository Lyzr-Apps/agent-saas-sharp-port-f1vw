'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { FiChevronDown, FiChevronRight, FiCopy, FiCheck, FiTarget, FiDollarSign, FiUsers, FiBarChart2, FiBookOpen, FiZap, FiGlobe, FiStar, FiLayers, FiAward } from 'react-icons/fi'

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

interface OpportunityCardProps {
  opportunity: OpportunityData
  index: number
  detailed: boolean
}

function scoreColor(score: number): string {
  if (score >= 7) return 'bg-accent text-accent-foreground'
  if (score >= 5) return 'bg-[hsl(30,50%,40%)] text-white'
  return 'bg-muted text-muted-foreground'
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-xs mt-2 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-sm mt-2 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-base mt-3 mb-1">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-xs">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-xs">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-0.5" />
        return <p key={i} className="text-xs">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part)
}

export default function OpportunityCard({ opportunity, index, detailed }: OpportunityCardProps) {
  const [expanded, setExpanded] = useState(false)
  const [copied, setCopied] = useState(false)
  const o = opportunity
  const scores = o?.scores
  const compositeScore = scores?.composite_score ?? 0

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(o, null, 2))
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch { /* silent */ }
  }

  const scoreItems = [
    { label: 'Market', value: scores?.market_demand ?? 0 },
    { label: 'Validation', value: scores?.demand_validation ?? 0 },
    { label: 'Revenue', value: scores?.revenue_potential ?? 0 },
    { label: 'Gap', value: scores?.competitive_gap ?? 0 },
    { label: 'Entry', value: scores?.ease_of_entry ?? 0 },
  ]

  const competitors = Array.isArray(o?.competitors) ? o.competitors : []
  const mvpFeatures = Array.isArray(o?.mvp_features) ? o.mvp_features : []
  const demandEvidence = Array.isArray(o?.demand_evidence) ? o.demand_evidence : []
  const projections = o?.revenue_projections

  return (
    <Card className="bg-card border-border overflow-hidden">
      <CardHeader className="p-4 pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="outline" className="text-[10px] border-accent/30 text-accent">{o?.category ?? 'N/A'}</Badge>
              <span className="text-[10px] text-muted-foreground">#{index + 1}</span>
            </div>
            <h3 className="font-serif text-base font-semibold text-foreground leading-tight">{o?.opportunity_name ?? 'Untitled'}</h3>
            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{o?.problem_statement ?? ''}</p>
          </div>
          <div className={`flex-shrink-0 w-12 h-12 rounded-lg flex flex-col items-center justify-center ${scoreColor(compositeScore)}`}>
            <span className="text-lg font-bold leading-none">{compositeScore.toFixed(1)}</span>
            <span className="text-[8px] uppercase tracking-wider opacity-70">Score</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 mt-3">
          {scoreItems.map((s) => (
            <div key={s.label} className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] ${scoreColor(s.value)}`}>
              <span className="opacity-70">{s.label}</span>
              <span className="font-bold">{s.value.toFixed(1)}</span>
            </div>
          ))}
        </div>

        {detailed && (
          <div className="grid grid-cols-3 gap-2 mt-3">
            <div className="bg-secondary/50 rounded-md p-2">
              <p className="text-[9px] text-muted-foreground uppercase tracking-wider">TAM</p>
              <p className="text-[11px] font-medium text-foreground truncate">{o?.tam_estimate ?? 'N/A'}</p>
            </div>
            <div className="bg-secondary/50 rounded-md p-2">
              <p className="text-[9px] text-muted-foreground uppercase tracking-wider">Top Competitor</p>
              <p className="text-[11px] font-medium text-foreground truncate">{competitors[0]?.company_name ?? 'N/A'}</p>
            </div>
            <div className="bg-secondary/50 rounded-md p-2">
              <p className="text-[9px] text-muted-foreground uppercase tracking-wider">Intensity</p>
              <p className="text-[11px] font-medium text-foreground truncate capitalize">{o?.competitive_intensity ?? 'N/A'}</p>
            </div>
          </div>
        )}
      </CardHeader>

      <Collapsible open={expanded} onOpenChange={setExpanded}>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" className="w-full h-8 rounded-none border-t border-border text-xs text-muted-foreground hover:text-foreground gap-1">
            {expanded ? <FiChevronDown className="w-3 h-3" /> : <FiChevronRight className="w-3 h-3" />}
            {expanded ? 'Collapse Report' : 'Expand Full Report'}
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="p-4 pt-0 space-y-4">
            <Separator />

            <section>
              <div className="flex items-center gap-1.5 mb-2">
                <FiUsers className="w-3.5 h-3.5 text-accent" />
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Problem & Persona</h4>
              </div>
              <div className="bg-secondary/30 rounded-md p-3 space-y-2">
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase">Problem</p>
                  <div className="text-xs text-foreground">{renderMarkdown(o?.problem_statement ?? '')}</div>
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase">Target Persona</p>
                  <p className="text-xs text-foreground">{o?.target_persona ?? 'N/A'}</p>
                </div>
              </div>
            </section>

            {demandEvidence.length > 0 && (
              <section>
                <div className="flex items-center gap-1.5 mb-2">
                  <FiBarChart2 className="w-3.5 h-3.5 text-accent" />
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Demand Evidence</h4>
                </div>
                <ul className="space-y-1">
                  {demandEvidence.map((ev, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-foreground">
                      <span className="text-accent mt-0.5">-</span>
                      <span>{ev}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {competitors.length > 0 && (
              <section>
                <div className="flex items-center gap-1.5 mb-2">
                  <FiTarget className="w-3.5 h-3.5 text-accent" />
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Competitors</h4>
                </div>
                <div className="overflow-x-auto rounded-md border border-border">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-border">
                        <TableHead className="text-[10px] h-7">Company</TableHead>
                        <TableHead className="text-[10px] h-7">Pricing</TableHead>
                        <TableHead className="text-[10px] h-7">Revenue</TableHead>
                        <TableHead className="text-[10px] h-7">Sentiment</TableHead>
                        <TableHead className="text-[10px] h-7">Gaps</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {competitors.map((c, i) => (
                        <TableRow key={i} className="border-border">
                          <TableCell className="text-[11px] py-1.5 font-medium">{c?.company_name ?? 'N/A'}</TableCell>
                          <TableCell className="text-[11px] py-1.5">{c?.pricing_model ?? 'N/A'}</TableCell>
                          <TableCell className="text-[11px] py-1.5">{c?.estimated_revenue ?? 'N/A'}</TableCell>
                          <TableCell className="text-[11px] py-1.5 capitalize">{c?.review_sentiment ?? 'N/A'}</TableCell>
                          <TableCell className="text-[11px] py-1.5">
                            {Array.isArray(c?.key_gaps) ? c.key_gaps.join(', ') : 'N/A'}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </section>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <section>
                <div className="flex items-center gap-1.5 mb-2">
                  <FiDollarSign className="w-3.5 h-3.5 text-accent" />
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">TAM & Revenue Model</h4>
                </div>
                <div className="bg-secondary/30 rounded-md p-3 space-y-1.5">
                  <div><span className="text-[10px] text-muted-foreground">TAM: </span><span className="text-xs text-foreground">{o?.tam_estimate ?? 'N/A'}</span></div>
                  <div><span className="text-[10px] text-muted-foreground">SAM: </span><span className="text-xs text-foreground">{o?.sam_estimate ?? 'N/A'}</span></div>
                  <div><span className="text-[10px] text-muted-foreground">Model: </span><span className="text-xs text-foreground">{o?.revenue_model ?? 'N/A'}</span></div>
                </div>
              </section>

              <section>
                <div className="flex items-center gap-1.5 mb-2">
                  <FiStar className="w-3.5 h-3.5 text-accent" />
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Pricing Strategy</h4>
                </div>
                <div className="bg-secondary/30 rounded-md p-3">
                  <div className="text-xs text-foreground">{renderMarkdown(o?.pricing_strategy ?? 'N/A')}</div>
                </div>
              </section>
            </div>

            <section>
              <div className="flex items-center gap-1.5 mb-2">
                <FiGlobe className="w-3.5 h-3.5 text-accent" />
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Go-to-Market Strategy</h4>
              </div>
              <div className="bg-secondary/30 rounded-md p-3">
                <div className="text-xs text-foreground">{renderMarkdown(o?.gtm_strategy ?? 'N/A')}</div>
              </div>
            </section>

            {mvpFeatures.length > 0 && (
              <section>
                <div className="flex items-center gap-1.5 mb-2">
                  <FiLayers className="w-3.5 h-3.5 text-accent" />
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">MVP Features</h4>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {mvpFeatures.map((f, i) => (
                    <Badge key={i} variant="outline" className="text-[10px] border-border">{f}</Badge>
                  ))}
                </div>
              </section>
            )}

            <section>
              <div className="flex items-center gap-1.5 mb-2">
                <FiAward className="w-3.5 h-3.5 text-accent" />
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Revenue Projections</h4>
              </div>
              <div className="overflow-x-auto rounded-md border border-border">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border">
                      <TableHead className="text-[10px] h-7">Scenario</TableHead>
                      <TableHead className="text-[10px] h-7">Year 1</TableHead>
                      <TableHead className="text-[10px] h-7">Year 3</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow className="border-border">
                      <TableCell className="text-[11px] py-1.5 font-medium">Best Case</TableCell>
                      <TableCell className="text-[11px] py-1.5">{projections?.year1_best ?? 'N/A'}</TableCell>
                      <TableCell className="text-[11px] py-1.5">{projections?.year3_best ?? 'N/A'}</TableCell>
                    </TableRow>
                    <TableRow className="border-border">
                      <TableCell className="text-[11px] py-1.5 font-medium">Realistic</TableCell>
                      <TableCell className="text-[11px] py-1.5">{projections?.year1_realistic ?? 'N/A'}</TableCell>
                      <TableCell className="text-[11px] py-1.5">{projections?.year3_realistic ?? 'N/A'}</TableCell>
                    </TableRow>
                    <TableRow className="border-border">
                      <TableCell className="text-[11px] py-1.5 font-medium">Conservative</TableCell>
                      <TableCell className="text-[11px] py-1.5">{projections?.year1_conservative ?? 'N/A'}</TableCell>
                      <TableCell className="text-[11px] py-1.5">{projections?.year3_conservative ?? 'N/A'}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </section>

            <section>
              <div className="flex items-center gap-1.5 mb-2">
                <FiBookOpen className="w-3.5 h-3.5 text-accent" />
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Development Blueprint</h4>
              </div>
              <div className="bg-secondary/30 rounded-md p-3">
                <div className="text-xs text-foreground">{renderMarkdown(o?.dev_blueprint ?? 'N/A')}</div>
              </div>
            </section>

            <section>
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Raw JSON</h4>
                <Button variant="ghost" size="sm" className="h-6 px-2 text-[10px] text-muted-foreground" onClick={handleCopy}>
                  {copied ? <FiCheck className="w-3 h-3 mr-1" /> : <FiCopy className="w-3 h-3 mr-1" />}
                  {copied ? 'Copied' : 'Copy JSON'}
                </Button>
              </div>
              <pre className="bg-background rounded-md p-3 text-[10px] font-mono text-muted-foreground overflow-x-auto max-h-[200px] overflow-y-auto border border-border">
                {JSON.stringify(o, null, 2)}
              </pre>
            </section>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  )
}
