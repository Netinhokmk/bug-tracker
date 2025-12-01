"use client"

import { useState, useEffect, useMemo } from "react"
import type { Bug, BugStatus, DayBugs } from "@/lib/types"
import { formatDateKey } from "@/lib/bug-store"
import { fetchBugs, createBug, updateBug, deleteBug } from "@/lib/supabase-data"
import { BugForm } from "./bug-form"
import { DaySection } from "./day-section"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, BugIcon, Search, Filter, Loader2 } from "lucide-react"

export function BugTracker() {
  const [days, setDays] = useState<DayBugs[]>([])
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingBug, setEditingBug] = useState<Bug | undefined>()
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<BugStatus | "all">("all")
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadBugs()
  }, [])

  const loadBugs = async () => {
    setIsLoading(true)
    const data = await fetchBugs()
    setDays(data)
    setIsLoading(false)
  }

  const handleCreateBug = async (bugData: Omit<Bug, "id" | "createdAt">) => {
    const newBug = await createBug(bugData)
    if (newBug) {
      const todayKey = formatDateKey(new Date())
      setDays((prev) => {
        const existingDayIndex = prev.findIndex((d) => d.date === todayKey)
        if (existingDayIndex >= 0) {
          const updated = [...prev]
          updated[existingDayIndex] = {
            ...updated[existingDayIndex],
            bugs: [newBug, ...updated[existingDayIndex].bugs],
          }
          return updated
        }
        return [{ date: todayKey, bugs: [newBug] }, ...prev]
      })
    }
  }

  const handleEditBug = async (bugData: Omit<Bug, "id" | "createdAt">) => {
    if (!editingBug) return

    const success = await updateBug(editingBug.id, bugData)
    if (success) {
      setDays((prev) =>
        prev.map((day) => ({
          ...day,
          bugs: day.bugs.map((bug) => (bug.id === editingBug.id ? { ...bug, ...bugData } : bug)),
        })),
      )
    }
    setEditingBug(undefined)
  }

  const handleDeleteBug = async (id: string) => {
    const success = await deleteBug(id)
    if (success) {
      setDays((prev) =>
        prev
          .map((day) => ({
            ...day,
            bugs: day.bugs.filter((bug) => bug.id !== id),
          }))
          .filter((day) => day.bugs.length > 0),
      )
    }
  }

  const handleStatusChange = async (id: string, status: BugStatus) => {
    const success = await updateBug(id, { status })
    if (success) {
      setDays((prev) =>
        prev.map((day) => ({
          ...day,
          bugs: day.bugs.map((bug) => (bug.id === id ? { ...bug, status } : bug)),
        })),
      )
    }
  }

  const filteredDays = useMemo(() => {
    return days
      .map((day) => ({
        ...day,
        bugs: day.bugs.filter((bug) => {
          const matchesSearch =
            bug.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            bug.description.toLowerCase().includes(searchTerm.toLowerCase())
          const matchesStatus = statusFilter === "all" || bug.status === statusFilter
          return matchesSearch && matchesStatus
        }),
      }))
      .filter((day) => day.bugs.length > 0)
  }, [days, searchTerm, statusFilter])

  const stats = useMemo(() => {
    const allBugs = days.flatMap((d) => d.bugs)
    return {
      total: allBugs.length,
      pending: allBugs.filter((b) => b.status === "pending").length,
      inProgress: allBugs.filter((b) => b.status === "in-progress").length,
      resolved: allBugs.filter((b) => b.status === "resolved").length,
    }
  }, [days])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm text-muted-foreground">Gerencie bugs e tarefas por dia</p>
          </div>
          <Button onClick={() => setIsFormOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Novo Bug</span>
          </Button>
        </div>

        <div className="grid grid-cols-4 gap-3 mb-4">
          <div className="bg-secondary rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-foreground">{stats.total}</p>
            <p className="text-xs text-muted-foreground">Total</p>
          </div>
          <div className="bg-warning/50 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-warning">{stats.pending}</p>
            <p className="text-xs text-muted-foreground">Pendentes</p>
          </div>
          <div className="bg-primary/10 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-primary">{stats.inProgress}</p>
            <p className="text-xs text-muted-foreground">Em Progresso</p>
          </div>
          <div className="bg-success/10 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-success">{stats.resolved}</p>
            <p className="text-xs text-muted-foreground">Resolvidos</p>
          </div>
        </div>

        <div className="flex gap-2 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar bugs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-input border-border"
            />
          </div>
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as BugStatus | "all")}>
            <SelectTrigger className="w-40 bg-input border-border">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="pending">Pendentes</SelectItem>
              <SelectItem value="in-progress">Em Progresso</SelectItem>
              <SelectItem value="resolved">Resolvidos</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {filteredDays.length === 0 ? (
          <div className="text-center py-16">
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <BugIcon className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="font-medium text-foreground mb-1">Nenhum bug encontrado</h3>
            <p className="text-sm text-muted-foreground mb-4">
              {searchTerm || statusFilter !== "all"
                ? "Tente ajustar os filtros"
                : "Comece criando seu primeiro bug ou tarefa"}
            </p>
            {!searchTerm && statusFilter === "all" && (
              <Button onClick={() => setIsFormOpen(true)} variant="outline">
                <Plus className="h-4 w-4 mr-2" />
                Criar Bug
              </Button>
            )}
          </div>
        ) : (
          filteredDays.map((dayBugs) => (
            <DaySection
              key={dayBugs.date}
              dayBugs={dayBugs}
              onEdit={(bug) => {
                setEditingBug(bug)
                setIsFormOpen(true)
              }}
              onDelete={handleDeleteBug}
              onStatusChange={handleStatusChange}
            />
          ))
        )}
      </div>

      <BugForm
        open={isFormOpen}
        onOpenChange={(open) => {
          setIsFormOpen(open)
          if (!open) setEditingBug(undefined)
        }}
        onSubmit={editingBug ? handleEditBug : handleCreateBug}
        initialData={editingBug}
      />
    </div>
  )
}
