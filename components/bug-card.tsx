"use client"

import type { Bug, BugStatus } from "@/lib/types"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { MoreHorizontal, Pencil, Trash2, Check, Clock, AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"

interface BugCardProps {
  bug: Bug
  onEdit: (bug: Bug) => void
  onDelete: (id: string) => void
  onStatusChange: (id: string, status: BugStatus) => void
}

const statusConfig = {
  pending: {
    label: "Pendente",
    icon: AlertCircle,
    className: "bg-warning text-warning-foreground border-warning/30",
  },
  "in-progress": {
    label: "Em Progresso",
    icon: Clock,
    className: "bg-primary/10 text-primary border-primary/30",
  },
  resolved: {
    label: "Resolvido",
    icon: Check,
    className: "bg-success/10 text-success border-success/30",
  },
}

export function BugCard({ bug, onEdit, onDelete, onStatusChange }: BugCardProps) {
  const config = statusConfig[bug.status]
  const StatusIcon = config.icon

  return (
    <Card
      className={cn(
        "p-4 transition-all hover:shadow-md border-l-4",
        bug.status === "resolved" && "opacity-70 border-l-success",
        bug.status === "in-progress" && "border-l-primary",
        bug.status === "pending" && "border-l-warning",
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="outline" className={cn("gap-1", config.className)}>
              <StatusIcon className="h-3 w-3" />
              {config.label}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {bug.createdAt.toLocaleTimeString("pt-BR", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>

          <h3
            className={cn(
              "font-medium text-card-foreground mb-1",
              bug.status === "resolved" && "line-through text-muted-foreground",
            )}
          >
            {bug.title}
          </h3>

          {bug.description && <p className="text-sm text-muted-foreground line-clamp-2">{bug.description}</p>}

          {bug.mediaUrl && (
            <div className="mt-3 rounded-lg overflow-hidden border border-border max-w-xs">
              {bug.mediaType === "video" ? (
                <video src={bug.mediaUrl} className="w-full h-32 object-cover" controls />
              ) : (
                <img src={bug.mediaUrl || "/placeholder.svg"} alt={bug.title} className="w-full h-32 object-cover" />
              )}
            </div>
          )}
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
              <MoreHorizontal className="h-4 w-4" />
              <span className="sr-only">Ações</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(bug)}>
              <Pencil className="h-4 w-4 mr-2" />
              Editar
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onStatusChange(bug.id, bug.status === "resolved" ? "pending" : "resolved")}
            >
              <Check className="h-4 w-4 mr-2" />
              {bug.status === "resolved" ? "Reabrir" : "Marcar como Resolvido"}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onDelete(bug.id)} className="text-destructive focus:text-destructive">
              <Trash2 className="h-4 w-4 mr-2" />
              Excluir
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </Card>
  )
}
