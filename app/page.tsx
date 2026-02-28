'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import Sidebar from './sections/Sidebar'
import ChatPanel from './sections/ChatPanel'
import OutputPanel from './sections/OutputPanel'
import SchedulePanel from './sections/SchedulePanel'

// --- Constants ---
const MANAGER_AGENT_ID = '69a2cad8f4fdb137b54567fa'

const AGENTS = [
  { id: '69a2cad8f4fdb137b54567fa', name: 'SaaS Coordinator', role: 'Manager' },
  { id: '69a2cab98dd7affd17fe91c2', name: 'Market Research', role: 'Trend Scanner' },
  { id: '69a2cab98dd7affd17fe91c6', name: 'Competitor Analysis', role: 'Revenue Intel' },
  { id: '69a2cab9f4fdb137b54567f4', name: 'Opportunity Scoring', role: 'Strategist' },
]

const LOADING_SOURCES = [
  'Scanning Reddit for demand signals...',
  'Analyzing Twitter/X conversations...',
  'Checking Hacker News discussions...',
  'Reviewing Product Hunt launches...',
  'Querying Google Trends data...',
  'Checking G2 & Capterra reviews...',
  'Analyzing competitor pricing...',
  'Estimating revenue projections...',
  'Scoring opportunities...',
  'Building executive summary...',
]

// --- Interfaces ---
interface ChatMessage {
  id: string
  role: 'user' | 'agent'
  content: string
  timestamp: Date
  data?: AgentResponseData | null
}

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

// --- Sample Data ---
const SAMPLE_DATA: AgentResponseData = {
  executive_summary: 'Analysis of 3 high-potential SaaS opportunities in the AI-native vertical. The market shows strong demand signals across customer support automation, developer productivity, and healthcare data platforms. Composite scores range from 7.0 to 7.5, indicating viable entry points with significant revenue potential.',
  opportunities: [
    {
      opportunity_name: 'AI-Native SMB Support Platform',
      problem_statement: 'Small and mid-sized businesses lack affordable, intelligent customer support automation. Existing tools like Intercom and Zendesk are priced for enterprise, leaving SMBs with basic ticketing systems.',
      target_persona: 'SMB founders and ops managers (10-200 employees) spending $500+/mo on support tools',
      category: 'AI / Customer Support',
      scores: { market_demand: 8.5, demand_validation: 7.5, revenue_potential: 8.0, competitive_gap: 7.0, ease_of_entry: 6.5, composite_score: 7.5 },
      tam_estimate: '$15B global customer support software market',
      sam_estimate: '$2.5B SMB segment in North America & Europe',
      revenue_model: 'Usage-based SaaS with tiered plans',
      pricing_strategy: 'Free tier (100 conversations/mo), Growth ($49/mo - 1,000 conv), Pro ($149/mo - unlimited)',
      gtm_strategy: 'Product-led growth via free tier. Content marketing targeting "Intercom alternatives" and "affordable AI support". Partner with SMB-focused app marketplaces.',
      mvp_features: ['AI chatbot builder', 'Knowledge base', 'Ticket management', 'Analytics dashboard', 'Multi-channel inbox'],
      revenue_projections: { year1_best: '$1.2M ARR', year1_realistic: '$500K ARR', year1_conservative: '$200K ARR', year3_best: '$12M ARR', year3_realistic: '$5M ARR', year3_conservative: '$2M ARR' },
      demand_evidence: ['500+ Reddit threads on r/SaaS asking for affordable support tools', 'Rising Google Trends for "AI customer support SMB"', '42 Product Hunt launches in last 6 months', 'G2 reviews of Intercom cite pricing as #1 complaint'],
      competitors: [
        { company_name: 'Intercom', pricing_model: 'Per seat + usage', estimated_revenue: '$250M+ ARR', review_sentiment: 'Mixed - pricing complaints', key_gaps: ['Expensive for small teams', 'Complex onboarding'] },
        { company_name: 'Freshdesk', pricing_model: 'Per agent', estimated_revenue: '$150M ARR', review_sentiment: 'Positive', key_gaps: ['Limited AI capabilities', 'Basic chatbot'] },
      ],
      competitive_intensity: 'High',
      dev_blueprint: 'Next.js + Python FastAPI backend. 3-month MVP timeline with 2-person engineering team. Use OpenAI for chatbot, Pinecone for knowledge base vector search.',
    },
    {
      opportunity_name: 'Developer Workflow Automation Hub',
      problem_statement: 'Engineering teams waste 15+ hours/week on repetitive tasks: PR reviews, deployment configs, incident triage. No single tool unifies these workflows with AI.',
      target_persona: 'Engineering managers and DevOps leads at Series A-C startups (50-500 employees)',
      category: 'Developer Tools / AI',
      scores: { market_demand: 8.0, demand_validation: 8.0, revenue_potential: 8.5, competitive_gap: 6.5, ease_of_entry: 5.5, composite_score: 7.3 },
      tam_estimate: '$28B developer tools market',
      sam_estimate: '$4B workflow automation segment',
      revenue_model: 'Seat-based SaaS with usage tiers',
      pricing_strategy: 'Team ($15/dev/mo), Business ($35/dev/mo), Enterprise (custom)',
      gtm_strategy: 'Open-source core with cloud offering. Developer advocacy, GitHub Marketplace listing, conference sponsorships at DevOps Days.',
      mvp_features: ['GitHub/GitLab integration', 'AI PR reviewer', 'Deployment automation', 'Incident auto-triage', 'Slack notifications'],
      revenue_projections: { year1_best: '$2M ARR', year1_realistic: '$800K ARR', year1_conservative: '$300K ARR', year3_best: '$18M ARR', year3_realistic: '$7M ARR', year3_conservative: '$3M ARR' },
      demand_evidence: ['1,200+ Hacker News upvotes on "AI code review" posts', 'DevOps subreddit demand for unified tooling', 'GitHub Copilot proving willingness to pay for AI dev tools'],
      competitors: [
        { company_name: 'LinearB', pricing_model: 'Per developer', estimated_revenue: '$30M ARR', review_sentiment: 'Positive', key_gaps: ['No AI automation', 'Metrics-only focus'] },
        { company_name: 'Sleuth', pricing_model: 'Free + Enterprise', estimated_revenue: '$10M ARR', review_sentiment: 'Positive', key_gaps: ['Limited integrations', 'No incident triage'] },
      ],
      competitive_intensity: 'Medium',
      dev_blueprint: 'TypeScript monorepo. GitHub App for integration. 4-month MVP with 3-person team. Use LLMs for code review and incident classification.',
    },
    {
      opportunity_name: 'Healthcare AI Data Platform',
      problem_statement: 'Healthcare providers struggle to unify patient data across EHR systems for AI-driven insights. HIPAA compliance adds complexity that generic tools cannot handle.',
      target_persona: 'CIOs and Health IT directors at mid-size hospital networks (200-2,000 beds)',
      category: 'Healthcare / AI / Data',
      scores: { market_demand: 7.5, demand_validation: 6.5, revenue_potential: 9.0, competitive_gap: 7.5, ease_of_entry: 4.5, composite_score: 7.0 },
      tam_estimate: '$50B healthcare IT market',
      sam_estimate: '$8B data analytics and interoperability segment',
      revenue_model: 'Platform license + data volume fees',
      pricing_strategy: 'Starter ($5K/mo - single facility), Network ($25K/mo - multi-facility), Enterprise ($100K+/mo)',
      gtm_strategy: 'Direct sales with healthcare consultants. HIPAA certification as moat. Pilot programs with regional hospital networks. HIMSS conference presence.',
      mvp_features: ['EHR data connectors (Epic, Cerner)', 'HIPAA-compliant data lake', 'AI clinical insights dashboard', 'Population health analytics', 'Automated reporting'],
      revenue_projections: { year1_best: '$3M ARR', year1_realistic: '$1M ARR', year1_conservative: '$400K ARR', year3_best: '$25M ARR', year3_realistic: '$10M ARR', year3_conservative: '$4M ARR' },
      demand_evidence: ['CMS mandating interoperability by 2026', 'Hospital CIO surveys cite data unification as top priority', 'VC funding surge in healthcare AI startups'],
      competitors: [
        { company_name: 'Health Catalyst', pricing_model: 'Platform + services', estimated_revenue: '$250M ARR', review_sentiment: 'Mixed', key_gaps: ['Legacy architecture', 'Slow AI adoption'] },
        { company_name: 'Innovaccer', pricing_model: 'Per member per month', estimated_revenue: '$100M ARR', review_sentiment: 'Positive', key_gaps: ['Complex implementation', 'Limited AI features'] },
      ],
      competitive_intensity: 'Medium-High',
      dev_blueprint: 'HIPAA-compliant cloud (AWS GovCloud). Python + FHIR APIs. 6-month MVP with 4-person team including healthcare domain expert.',
    },
  ],
  emerging_trends: ['AI-native vertical SaaS', 'Usage-based pricing models', 'Developer experience platforms', 'Healthcare data interoperability', 'SMB-focused AI tools'],
  scan_metadata: {
    query: 'Top AI SaaS opportunities 2025',
    sources_scanned: ['Reddit', 'Twitter/X', 'Hacker News', 'Product Hunt', 'Google Trends', 'G2', 'Capterra'],
    total_opportunities_found: 3,
    timestamp: '2025-02-28T08:00:00Z',
  },
}

// --- Error Boundary ---
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// --- Page ---
export default function Page() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [activeView, setActiveView] = useState<'dashboard' | 'schedule'>('dashboard')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [responseData, setResponseData] = useState<AgentResponseData | null>(null)
  const [detailed, setDetailed] = useState(true)
  const [useSample, setUseSample] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [loadingSource, setLoadingSource] = useState('')
  const sessionIdRef = useRef('')
  const sourceIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    sessionIdRef.current = 'session-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8)
  }, [])

  useEffect(() => {
    if (useSample) {
      setResponseData(SAMPLE_DATA)
      if (messages.length === 0 || messages[0]?.id === 'sample-user') {
        setMessages([
          { id: 'sample-user', role: 'user', content: 'Find the top AI-powered SaaS opportunities with highest revenue potential in 2025', timestamp: new Date(), data: null },
          { id: 'sample-agent', role: 'agent', content: 'Analysis complete. Found 3 high-potential SaaS opportunities across AI customer support, developer tools, and healthcare data platforms. See the Intelligence Report for detailed scoring and strategies.', timestamp: new Date(), data: SAMPLE_DATA },
        ])
      }
    } else {
      if (messages.length > 0 && messages[0]?.id === 'sample-user') {
        setMessages([])
        setResponseData(null)
      }
    }
  }, [useSample])

  const startLoadingCycle = useCallback(() => {
    let idx = 0
    setLoadingSource(LOADING_SOURCES[0])
    sourceIntervalRef.current = setInterval(() => {
      idx = (idx + 1) % LOADING_SOURCES.length
      setLoadingSource(LOADING_SOURCES[idx])
    }, 3000)
  }, [])

  const stopLoadingCycle = useCallback(() => {
    if (sourceIntervalRef.current) {
      clearInterval(sourceIntervalRef.current)
      sourceIntervalRef.current = null
    }
    setLoadingSource('')
  }, [])

  const handleSendMessage = useCallback(async (message: string) => {
    const userMsg: ChatMessage = {
      id: 'msg-' + Date.now(),
      role: 'user',
      content: message,
      timestamp: new Date(),
      data: null,
    }
    setMessages((prev) => [...prev, userMsg])
    setLoading(true)
    setError(null)
    setActiveAgentId(MANAGER_AGENT_ID)
    startLoadingCycle()

    try {
      const result = await callAIAgent(message, MANAGER_AGENT_ID, { session_id: sessionIdRef.current })

      if (result.success) {
        const data = result?.response?.result as unknown as AgentResponseData | undefined
        const summary = data?.executive_summary ?? ''
        const opps = Array.isArray(data?.opportunities) ? data.opportunities : []
        const agentContent = summary
          ? `Analysis complete. Found ${opps.length} opportunities. ${summary.slice(0, 200)}${summary.length > 200 ? '...' : ''}`
          : 'Research completed. See the Intelligence Report for details.'

        if (data) {
          setResponseData(data)
        }

        const agentMsg: ChatMessage = {
          id: 'msg-' + Date.now() + '-agent',
          role: 'agent',
          content: agentContent,
          timestamp: new Date(),
          data: data ?? null,
        }
        setMessages((prev) => [...prev, agentMsg])
      } else {
        setError(result?.error ?? 'Agent request failed. Please try again.')
        const errMsg: ChatMessage = {
          id: 'msg-' + Date.now() + '-err',
          role: 'agent',
          content: 'I encountered an error processing your request. Please try again.',
          timestamp: new Date(),
          data: null,
        }
        setMessages((prev) => [...prev, errMsg])
      }
    } catch (err) {
      const errorText = err instanceof Error ? err.message : 'Network error'
      setError(errorText)
    }

    setLoading(false)
    setActiveAgentId(null)
    stopLoadingCycle()
  }, [startLoadingCycle, stopLoadingCycle])

  return (
    <ErrorBoundary>
      <div className="min-h-screen h-screen flex bg-background text-foreground overflow-hidden">
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((p) => !p)}
          activeView={activeView}
          onViewChange={setActiveView}
          activeAgentId={activeAgentId}
          agents={AGENTS}
        />

        {activeView === 'dashboard' && (
          <div className="flex-1 flex h-full overflow-hidden">
            <div className="w-[380px] min-w-[320px] flex-shrink-0 h-full">
              <ChatPanel
                messages={messages}
                loading={loading}
                error={error}
                onSendMessage={handleSendMessage}
                loadingSource={loadingSource}
              />
            </div>
            <div className="flex-1 h-full min-w-0">
              <OutputPanel
                data={responseData}
                loading={loading}
                detailed={detailed}
                onToggleDetailed={setDetailed}
                useSample={useSample}
                onToggleSample={setUseSample}
              />
            </div>
          </div>
        )}

        {activeView === 'schedule' && (
          <div className="flex-1 h-full overflow-hidden">
            <SchedulePanel />
          </div>
        )}
      </div>
    </ErrorBoundary>
  )
}
