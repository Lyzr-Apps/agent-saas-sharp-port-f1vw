'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { FiHome, FiCalendar, FiChevronLeft, FiChevronRight, FiLayers } from 'react-icons/fi'

interface SidebarProps {
  collapsed: boolean
  onToggleCollapse: () => void
  activeView: 'dashboard' | 'schedule'
  onViewChange: (view: 'dashboard' | 'schedule') => void
  activeAgentId: string | null
  agents: { id: string; name: string; role: string }[]
}

export default function Sidebar({
  collapsed,
  onToggleCollapse,
  activeView,
  onViewChange,
  activeAgentId,
  agents,
}: SidebarProps) {
  const navItems = [
    { id: 'dashboard' as const, label: 'Dashboard', icon: FiHome },
    { id: 'schedule' as const, label: 'Schedule', icon: FiCalendar },
  ]

  return (
    <div className={`flex flex-col h-full bg-card border-r border-border transition-all duration-300 ${collapsed ? 'w-[60px]' : 'w-[220px]'}`}>
      <div className="flex items-center gap-2 p-3 h-14">
        <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center flex-shrink-0">
          <FiLayers className="w-4 h-4 text-accent-foreground" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <h1 className="text-sm font-serif font-bold text-foreground truncate">SaaS Intel</h1>
            <p className="text-[10px] text-muted-foreground truncate">Intelligence Engine</p>
          </div>
        )}
      </div>

      <Separator />

      <nav className="flex-1 p-2 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = activeView === item.id
          return (
            <Button
              key={item.id}
              variant={isActive ? 'secondary' : 'ghost'}
              className={`w-full justify-start gap-2 h-9 ${collapsed ? 'px-2 justify-center' : 'px-3'} ${isActive ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
              onClick={() => onViewChange(item.id)}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {!collapsed && <span className="text-xs truncate">{item.label}</span>}
            </Button>
          )
        })}
      </nav>

      <Separator />

      <div className={`p-2 space-y-1 ${collapsed ? 'hidden' : ''}`}>
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground px-3 pb-1">Agents</p>
        {agents.map((agent) => (
          <div
            key={agent.id}
            className="flex items-center gap-2 px-3 py-1.5 rounded-md"
          >
            <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${activeAgentId === agent.id ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground/30'}`} />
            <div className="overflow-hidden flex-1">
              <p className="text-[11px] text-foreground truncate">{agent.name}</p>
              <p className="text-[9px] text-muted-foreground truncate">{agent.role}</p>
            </div>
          </div>
        ))}
      </div>

      {collapsed && (
        <div className="p-2 space-y-1">
          <div className="flex flex-col items-center gap-1">
            {agents.map((agent) => (
              <div
                key={agent.id}
                className={`w-2 h-2 rounded-full ${activeAgentId === agent.id ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground/30'}`}
                title={agent.name}
              />
            ))}
          </div>
        </div>
      )}

      <Separator />

      <div className="p-2">
        <Button
          variant="ghost"
          size="sm"
          className="w-full h-8 text-muted-foreground hover:text-foreground"
          onClick={onToggleCollapse}
        >
          {collapsed ? <FiChevronRight className="w-4 h-4" /> : <FiChevronLeft className="w-4 h-4" />}
        </Button>
      </div>
    </div>
  )
}
