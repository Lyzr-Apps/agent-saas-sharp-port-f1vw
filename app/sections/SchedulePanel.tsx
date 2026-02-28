'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { listSchedules, getScheduleLogs, pauseSchedule, resumeSchedule, cronToHuman, triggerScheduleNow } from '@/lib/scheduler'
import type { Schedule, ExecutionLog } from '@/lib/scheduler'
import { FiCalendar, FiClock, FiPlay, FiPause, FiRefreshCw, FiActivity, FiCheck, FiAlertCircle, FiZap } from 'react-icons/fi'

const SCHEDULE_ID_INIT = '69a2cadf25d4d77f732f2ca8'

export default function SchedulePanel() {
  const [scheduleId, setScheduleId] = useState(SCHEDULE_ID_INIT)
  const [schedule, setSchedule] = useState<Schedule | null>(null)
  const [logs, setLogs] = useState<ExecutionLog[]>([])
  const [loading, setLoading] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [actionMsg, setActionMsg] = useState<string | null>(null)

  const loadSchedules = async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await listSchedules()
      if (result.success) {
        const found = result.schedules.find((s) => s.id === scheduleId)
        if (found) {
          setSchedule(found)
        } else if (result.schedules.length > 0) {
          setSchedule(result.schedules[0])
          setScheduleId(result.schedules[0].id)
        }
      } else {
        setError(result.error ?? 'Failed to load schedules')
      }
    } catch {
      setError('Network error loading schedules')
    }
    setLoading(false)
  }

  const loadLogs = async () => {
    if (!scheduleId) return
    try {
      const result = await getScheduleLogs(scheduleId, { limit: 5 })
      if (result.success) {
        setLogs(result.executions)
      }
    } catch { /* silent */ }
  }

  useEffect(() => {
    loadSchedules()
    loadLogs()
  }, [])

  const handleToggle = async () => {
    if (!schedule) return
    setActionLoading(true)
    setError(null)
    setActionMsg(null)
    try {
      if (schedule.is_active) {
        const result = await pauseSchedule(scheduleId)
        if (result.success) {
          setActionMsg('Schedule paused successfully')
        } else {
          setError(result.error ?? 'Failed to pause')
        }
      } else {
        const result = await resumeSchedule(scheduleId)
        if (result.success) {
          setActionMsg('Schedule activated successfully')
        } else {
          setError(result.error ?? 'Failed to resume')
        }
      }
      await loadSchedules()
    } catch {
      setError('Network error')
    }
    setActionLoading(false)
  }

  const handleTrigger = async () => {
    if (!scheduleId) return
    setActionLoading(true)
    setError(null)
    setActionMsg(null)
    try {
      const result = await triggerScheduleNow(scheduleId)
      if (result.success) {
        setActionMsg('Schedule triggered - running now')
      } else {
        setError(result.error ?? 'Failed to trigger')
      }
      await loadLogs()
    } catch {
      setError('Network error')
    }
    setActionLoading(false)
  }

  const handleRefresh = async () => {
    await loadSchedules()
    await loadLogs()
  }

  return (
    <div className="flex flex-col h-full bg-background p-4 overflow-y-auto">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <FiCalendar className="w-4 h-4 text-accent" />
          <h2 className="font-serif text-lg font-semibold text-foreground">Schedule Management</h2>
        </div>
        <Button variant="ghost" size="sm" className="h-7 text-muted-foreground" onClick={handleRefresh} disabled={loading}>
          <FiRefreshCw className={`w-3 h-3 mr-1 ${loading ? 'animate-spin' : ''}`} />
          <span className="text-[10px]">Refresh</span>
        </Button>
      </div>

      {error && (
        <div className="mb-3 p-2 rounded-md bg-destructive/10 border border-destructive/20 flex items-center gap-2">
          <FiAlertCircle className="w-3 h-3 text-destructive flex-shrink-0" />
          <p className="text-[11px] text-destructive">{error}</p>
        </div>
      )}

      {actionMsg && (
        <div className="mb-3 p-2 rounded-md bg-accent/10 border border-accent/20 flex items-center gap-2">
          <FiCheck className="w-3 h-3 text-accent flex-shrink-0" />
          <p className="text-[11px] text-accent">{actionMsg}</p>
        </div>
      )}

      <Card className="bg-card border-border mb-4">
        <CardHeader className="p-4 pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-serif">Daily Intelligence Scan</CardTitle>
            <Badge variant={schedule?.is_active ? 'default' : 'secondary'} className={`text-[10px] ${schedule?.is_active ? 'bg-green-600/20 text-green-400 border-green-600/30' : 'bg-muted text-muted-foreground'}`}>
              {schedule?.is_active ? 'Active' : 'Paused'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-4 pt-0 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-secondary/30 rounded-md p-2">
              <p className="text-[9px] text-muted-foreground uppercase tracking-wider">Schedule</p>
              <p className="text-xs text-foreground">{schedule?.cron_expression ? cronToHuman(schedule.cron_expression) : 'Loading...'}</p>
            </div>
            <div className="bg-secondary/30 rounded-md p-2">
              <p className="text-[9px] text-muted-foreground uppercase tracking-wider">Timezone</p>
              <p className="text-xs text-foreground">{schedule?.timezone ?? 'America/New_York'}</p>
            </div>
          </div>

          {schedule?.next_run_time && (
            <div className="bg-secondary/30 rounded-md p-2">
              <p className="text-[9px] text-muted-foreground uppercase tracking-wider">Next Run</p>
              <p className="text-xs text-foreground">{schedule.next_run_time}</p>
            </div>
          )}

          <div className="flex gap-2">
            <Button
              onClick={handleToggle}
              disabled={actionLoading || loading}
              variant={schedule?.is_active ? 'destructive' : 'default'}
              size="sm"
              className={`flex-1 h-8 text-xs ${!schedule?.is_active ? 'bg-accent text-accent-foreground hover:bg-accent/90' : ''}`}
            >
              {actionLoading ? (
                <FiRefreshCw className="w-3 h-3 mr-1 animate-spin" />
              ) : schedule?.is_active ? (
                <FiPause className="w-3 h-3 mr-1" />
              ) : (
                <FiPlay className="w-3 h-3 mr-1" />
              )}
              {schedule?.is_active ? 'Pause Schedule' : 'Activate Schedule'}
            </Button>
            <Button
              onClick={handleTrigger}
              disabled={actionLoading || loading}
              variant="outline"
              size="sm"
              className="h-8 text-xs border-border"
            >
              <FiZap className="w-3 h-3 mr-1" />
              Run Now
            </Button>
          </div>
        </CardContent>
      </Card>

      <Separator className="mb-4" />

      <div>
        <div className="flex items-center gap-1.5 mb-3">
          <FiActivity className="w-3.5 h-3.5 text-accent" />
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Execution History</h3>
        </div>

        {logs.length === 0 ? (
          <div className="text-center py-6">
            <FiClock className="w-6 h-6 text-muted-foreground/30 mx-auto mb-2" />
            <p className="text-xs text-muted-foreground">No executions yet</p>
          </div>
        ) : (
          <div className="space-y-2">
            {logs.map((log) => (
              <div key={log.id} className="bg-card rounded-md border border-border p-2.5">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1.5">
                    {log.success ? (
                      <FiCheck className="w-3 h-3 text-green-400" />
                    ) : (
                      <FiAlertCircle className="w-3 h-3 text-destructive" />
                    )}
                    <span className="text-[10px] font-medium text-foreground">{log.success ? 'Success' : 'Failed'}</span>
                  </div>
                  <span className="text-[9px] text-muted-foreground">{log.executed_at ? new Date(log.executed_at).toLocaleString() : 'N/A'}</span>
                </div>
                {log.error_message && (
                  <p className="text-[10px] text-destructive mt-1">{log.error_message}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
