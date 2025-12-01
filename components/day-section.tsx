"use client"

import type { DayBugs, Bug, BugStatus } from "@/lib/types"
import { formatDisplayDate } from "@/lib/bug-store"
import { BugCard } from "./bug-card"
import { CalendarDays } from "lucide-react"

interface DaySectionProps {
  dayBugs: DayBugs
  onEdit: (bug: Bug) => void
  onDelete: (id: string) => void
  onStatusChange: (id: string, status: BugStatus) => void
}

export function DaySection({ dayBugs, onEdit, onDelete, onStatusChange }: DaySectionProps) {
  const resolvedCount = dayBugs.bugs.filter((b) => b.status === "resolved").length
  const totalCount = dayBugs.bugs.length

  return (
    <div className="mb-8">
      <div className="flex items-center gap-3 mb-4 sticky top-0 bg-background/95 backdrop-blur py-2 z-10">
        <div className="flex items-center gap-2 text-foreground">
          <CalendarDays className="h-5 w-5 text-primary" />
          <h2 className="font-semibold text-lg capitalize">{formatDisplayDate(dayBugs.date)}</h2>
        </div>
        <div className="flex-1 h-px bg-border" />
        <span className="text-sm text-muted-foreground">
          {resolvedCount}/{totalCount} concluídos
        </span>
      </div>

      <div className="space-y-3">
        {dayBugs.bugs.map((bug) => (
          <BugCard key={bug.id} bug={bug} onEdit={onEdit} onDelete={onDelete} onStatusChange={onStatusChange} />
        ))}
      </div>
    </div>
  )
}
