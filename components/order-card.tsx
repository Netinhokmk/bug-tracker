"use client"

import type { Order, OrderStatus } from "@/lib/types"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Progress } from "@/components/ui/progress"
import {
  MoreHorizontal,
  Pencil,
  Trash2,
  Check,
  Clock,
  AlertCircle,
  Package,
  XCircle,
  Calendar,
  User,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface OrderCardProps {
  order: Order
  onEdit: (order: Order) => void
  onDelete: (id: string) => void
  onStatusChange: (id: string, status: OrderStatus) => void
}

const statusConfig = {
  pending: {
    label: "Pendente",
    icon: AlertCircle,
    className: "bg-warning/20 text-warning-foreground border-warning/30",
  },
  "in-progress": {
    label: "Em Progresso",
    icon: Clock,
    className: "bg-primary/20 text-primary border-primary/30",
  },
  delivered: {
    label: "Entregue",
    icon: Check,
    className: "bg-success/20 text-success border-success/30",
  },
  cancelled: {
    label: "Cancelado",
    icon: XCircle,
    className: "bg-destructive/20 text-destructive border-destructive/30",
  },
}

function getDeadlineInfo(deliveryDate: Date, createdAt: Date) {
  const now = new Date()
  now.setHours(0, 0, 0, 0)

  const delivery = new Date(deliveryDate)
  delivery.setHours(0, 0, 0, 0)

  const created = new Date(createdAt)
  created.setHours(0, 0, 0, 0)

  const totalDays = Math.ceil((delivery.getTime() - created.getTime()) / (1000 * 60 * 60 * 24))
  const daysRemaining = Math.ceil((delivery.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  const daysElapsed = totalDays - daysRemaining

  const progress = totalDays > 0 ? Math.min(100, Math.max(0, (daysElapsed / totalDays) * 100)) : 100

  return { daysRemaining, progress, totalDays }
}

export function OrderCard({ order, onEdit, onDelete, onStatusChange }: OrderCardProps) {
  const config = statusConfig[order.status]
  const StatusIcon = config.icon

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value)
  }

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    })
  }

  const isOverdue =
    order.status !== "delivered" && order.status !== "cancelled" && new Date(order.deliveryDate) < new Date()

  const { daysRemaining, progress } = getDeadlineInfo(order.deliveryDate, order.createdAt)
  const showDeadlineBar = order.status !== "delivered" && order.status !== "cancelled"

  return (
    <Card
      className={cn(
        "p-4 transition-all hover:shadow-md border-l-4 bg-card",
        order.status === "delivered" && "opacity-70 border-l-success",
        order.status === "in-progress" && "border-l-primary",
        order.status === "pending" && "border-l-warning",
        order.status === "cancelled" && "border-l-destructive",
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <Badge variant="outline" className={cn("gap-1", config.className)}>
              <StatusIcon className="h-3 w-3" />
              {config.label}
            </Badge>
            {isOverdue && (
              <Badge variant="destructive" className="gap-1">
                <AlertCircle className="h-3 w-3" />
                Atrasado
              </Badge>
            )}
          </div>

          <h3
            className={cn(
              "font-medium text-card-foreground mb-1",
              order.status === "cancelled" && "line-through text-muted-foreground",
            )}
          >
            {order.title}
          </h3>

          {order.description && <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{order.description}</p>}

          {showDeadlineBar && (
            <div className="mb-3 p-3 rounded-lg bg-secondary/50">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-white">Prazo de entrega</span>
                <span
                  className={cn(
                    "text-sm font-bold",
                    daysRemaining < 0 && "text-white",
                    daysRemaining === 0 && "text-warning",
                    daysRemaining > 0 && daysRemaining <= 3 && "text-warning",
                    daysRemaining > 3 && "text-success",
                  )}
                >
                  {daysRemaining < 0
                    ? `${Math.abs(daysRemaining)} dia${Math.abs(daysRemaining) !== 1 ? "s" : ""} atrasado`
                    : daysRemaining === 0
                      ? "Entrega hoje!"
                      : `${daysRemaining} dia${daysRemaining !== 1 ? "s" : ""} restante${daysRemaining !== 1 ? "s" : ""}`}
                </span>
              </div>
              <Progress
                value={progress}
                className={cn(
                  "h-2",
                  daysRemaining < 0 && "[&>div]:bg-destructive",
                  daysRemaining >= 0 && daysRemaining <= 3 && "[&>div]:bg-warning",
                  daysRemaining > 3 && "[&>div]:bg-success",
                )}
              />
            </div>
          )}

          <div className="flex flex-wrap gap-4 text-sm">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <User className="h-4 w-4" />
              <span>{order.clientName || "Sem cliente"}</span>
            </div>
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span>{formatDate(order.deliveryDate)}</span>
            </div>
            <div className="flex items-center gap-1.5 font-semibold text-success">
              <Package className="h-4 w-4" />
              <span>{formatCurrency(order.value)}</span>
            </div>
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
              <MoreHorizontal className="h-4 w-4" />
              <span className="sr-only">Ações</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(order)}>
              <Pencil className="h-4 w-4 mr-2" />
              Editar
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onStatusChange(order.id, "in-progress")}>
              <Clock className="h-4 w-4 mr-2" />
              Em Progresso
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onStatusChange(order.id, "delivered")}>
              <Check className="h-4 w-4 mr-2" />
              Marcar como Entregue
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onStatusChange(order.id, "cancelled")}>
              <XCircle className="h-4 w-4 mr-2" />
              Cancelar
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onDelete(order.id)} className="text-destructive focus:text-destructive">
              <Trash2 className="h-4 w-4 mr-2" />
              Excluir
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </Card>
  )
}
