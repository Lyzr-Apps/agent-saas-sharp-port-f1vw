'use client'

import React, { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { FiSend, FiSearch, FiTarget, FiTrendingUp, FiZap, FiActivity } from 'react-icons/fi'

interface ChatMessage {
  id: string
  role: 'user' | 'agent'
  content: string
  timestamp: Date
  data?: Record<string, unknown> | null
}

interface ChatPanelProps {
  messages: ChatMessage[]
  loading: boolean
  error: string | null
  onSendMessage: (message: string) => void
  loadingSource: string
}

const SUGGESTED_PROMPTS = [
  { label: 'Top AI SaaS Opportunities', prompt: 'Find the top 5 AI-powered SaaS opportunities with highest revenue potential in 2025', icon: FiTarget },
  { label: 'B2B Vertical Trends', prompt: 'Scan emerging B2B vertical SaaS trends across healthcare, fintech, and HR tech', icon: FiTrendingUp },
  { label: 'Healthcare AI Deep Dive', prompt: 'Deep dive into healthcare AI SaaS opportunities - analyze competitors, pricing, and market gaps', icon: FiZap },
]

export default function ChatPanel({
  messages,
  loading,
  error,
  onSendMessage,
  loadingSource,
}: ChatPanelProps) {
  const [input, setInput] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, loading])

  const handleSubmit = () => {
    const trimmed = input.trim()
    if (!trimmed || loading) return
    onSendMessage(trimmed)
    setInput('')
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value)
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + 'px'
    }
  }

  return (
    <div className="flex flex-col h-full bg-card border-r border-border">
      <div className="flex items-center gap-2 px-4 h-14 border-b border-border">
        <FiSearch className="w-4 h-4 text-accent" />
        <h2 className="font-serif text-sm font-semibold text-foreground">Research Console</h2>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && !loading && (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center mb-4">
              <FiActivity className="w-6 h-6 text-accent" />
            </div>
            <h3 className="font-serif text-lg font-semibold text-foreground mb-2">SaaS Intelligence Engine</h3>
            <p className="text-xs text-muted-foreground mb-6 max-w-[260px]">Discover high-potential SaaS opportunities backed by real market signals, competitor analysis, and revenue projections.</p>
            <div className="space-y-2 w-full">
              {SUGGESTED_PROMPTS.map((sp, i) => {
                const Icon = sp.icon
                return (
                  <button
                    key={i}
                    className="w-full text-left p-3 rounded-lg border border-border bg-secondary/50 hover:bg-secondary hover:border-accent/30 transition-all duration-200 group"
                    onClick={() => onSendMessage(sp.prompt)}
                  >
                    <div className="flex items-center gap-2">
                      <Icon className="w-3.5 h-3.5 text-accent flex-shrink-0" />
                      <span className="text-xs font-medium text-foreground">{sp.label}</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-1 pl-5 line-clamp-1">{sp.prompt}</p>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-lg px-3 py-2 ${msg.role === 'user' ? 'bg-accent text-accent-foreground' : 'bg-secondary text-foreground'}`}>
              <p className="text-xs whitespace-pre-wrap">{msg.content}</p>
              <p className="text-[9px] mt-1 opacity-50">
                {msg.timestamp instanceof Date ? msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
              </p>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="max-w-[85%] rounded-lg px-3 py-2 bg-secondary text-foreground">
              <div className="flex items-center gap-2 mb-1">
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
              <p className="text-[10px] text-muted-foreground">{loadingSource}</p>
            </div>
          </div>
        )}

        {error && (
          <div className="flex justify-start">
            <div className="max-w-[85%] rounded-lg px-3 py-2 bg-destructive/10 border border-destructive/20 text-foreground">
              <p className="text-xs text-destructive">{error}</p>
            </div>
          </div>
        )}
      </div>

      <div className="p-3 border-t border-border">
        <div className="flex gap-2 items-end">
          <Textarea
            ref={textareaRef}
            value={input}
            onChange={handleTextareaChange}
            onKeyDown={handleKeyDown}
            placeholder="Describe the SaaS opportunity to research..."
            className="resize-none text-xs min-h-[36px] max-h-[120px] bg-background border-border focus:border-accent"
            rows={1}
            disabled={loading}
          />
          <Button
            onClick={handleSubmit}
            disabled={!input.trim() || loading}
            size="sm"
            className="h-9 px-3 bg-accent text-accent-foreground hover:bg-accent/90 flex-shrink-0"
          >
            <FiSend className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
    </div>
  )
}
