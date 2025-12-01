"use client"

import { useState, useEffect, useMemo } from "react"
import type { Order, OrderStatus, DayOrders } from "@/lib/types"
import { formatDateKey } from "@/lib/bug-store"
import { fetchOrders, createOrder, updateOrder, deleteOrder } from "@/lib/supabase-data"
import { OrderForm } from "./order-form"
import { OrderDaySection } from "./order-day-section"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Package, Search, Filter, Loader2 } from "lucide-react"

export function OrdersTracker() {
  const [days, setDays] = useState<DayOrders[]>([])
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingOrder, setEditingOrder] = useState<Order | undefined>()
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all")
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadOrders()
  }, [])

  const loadOrders = async () => {
    setIsLoading(true)
    const data = await fetchOrders()
    setDays(data)
    setIsLoading(false)
  }

  const handleCreateOrder = async (orderData: Omit<Order, "id" | "createdAt">) => {
    const newOrder = await createOrder(orderData)
    if (newOrder) {
      const todayKey = formatDateKey(new Date())
      setDays((prev) => {
        const existingDayIndex = prev.findIndex((d) => d.date === todayKey)
        if (existingDayIndex >= 0) {
          const updated = [...prev]
          updated[existingDayIndex] = {
            ...updated[existingDayIndex],
            orders: [newOrder, ...updated[existingDayIndex].orders],
          }
          return updated
        }
        return [{ date: todayKey, orders: [newOrder] }, ...prev]
      })
    }
  }

  const handleEditOrder = async (orderData: Omit<Order, "id" | "createdAt">) => {
    if (!editingOrder) return

    const success = await updateOrder(editingOrder.id, orderData)
    if (success) {
      setDays((prev) =>
        prev.map((day) => ({
          ...day,
          orders: day.orders.map((order) => (order.id === editingOrder.id ? { ...order, ...orderData } : order)),
        })),
      )
    }
    setEditingOrder(undefined)
  }

  const handleDeleteOrder = async (id: string) => {
    const success = await deleteOrder(id)
    if (success) {
      setDays((prev) =>
        prev
          .map((day) => ({
            ...day,
            orders: day.orders.filter((order) => order.id !== id),
          }))
          .filter((day) => day.orders.length > 0),
      )
    }
  }

  const handleStatusChange = async (id: string, status: OrderStatus) => {
    const success = await updateOrder(id, { status })
    if (success) {
      setDays((prev) =>
        prev.map((day) => ({
          ...day,
          orders: day.orders.map((order) => (order.id === id ? { ...order, status } : order)),
        })),
      )
    }
  }

  const filteredDays = useMemo(() => {
    return days
      .map((day) => ({
        ...day,
        orders: day.orders.filter((order) => {
          const matchesSearch =
            order.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.clientName.toLowerCase().includes(searchTerm.toLowerCase())
          const matchesStatus = statusFilter === "all" || order.status === statusFilter
          return matchesSearch && matchesStatus
        }),
      }))
      .filter((day) => day.orders.length > 0)
  }, [days, searchTerm, statusFilter])

  const stats = useMemo(() => {
    const allOrders = days.flatMap((d) => d.orders)
    const totalValue = allOrders.reduce((acc, o) => acc + o.value, 0)
    return {
      total: allOrders.length,
      pending: allOrders.filter((o) => o.status === "pending").length,
      inProgress: allOrders.filter((o) => o.status === "in-progress").length,
      delivered: allOrders.filter((o) => o.status === "delivered").length,
      totalValue,
    }
  }, [days])

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value)
  }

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
            <p className="text-sm text-muted-foreground">Gerencie suas encomendas</p>
          </div>
          <Button onClick={() => setIsFormOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Nova Encomenda</span>
          </Button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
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
            <p className="text-2xl font-bold text-success">{stats.delivered}</p>
            <p className="text-xs text-muted-foreground">Entregues</p>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-4 mb-4">
          <p className="text-sm text-muted-foreground">Valor Total de Encomendas</p>
          <p className="text-3xl font-bold text-success">{formatCurrency(stats.totalValue)}</p>
        </div>

        <div className="flex gap-2 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar encomendas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-input border-border"
            />
          </div>
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as OrderStatus | "all")}>
            <SelectTrigger className="w-40 bg-input border-border">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="pending">Pendentes</SelectItem>
              <SelectItem value="in-progress">Em Progresso</SelectItem>
              <SelectItem value="delivered">Entregues</SelectItem>
              <SelectItem value="cancelled">Cancelados</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {filteredDays.length === 0 ? (
          <div className="text-center py-16">
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <Package className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="font-medium text-foreground mb-1">Nenhuma encomenda encontrada</h3>
            <p className="text-sm text-muted-foreground mb-4">
              {searchTerm || statusFilter !== "all"
                ? "Tente ajustar os filtros"
                : "Comece criando sua primeira encomenda"}
            </p>
            {!searchTerm && statusFilter === "all" && (
              <Button onClick={() => setIsFormOpen(true)} variant="outline">
                <Plus className="h-4 w-4 mr-2" />
                Criar Encomenda
              </Button>
            )}
          </div>
        ) : (
          filteredDays.map((dayOrders) => (
            <OrderDaySection
              key={dayOrders.date}
              dayOrders={dayOrders}
              onEdit={(order) => {
                setEditingOrder(order)
                setIsFormOpen(true)
              }}
              onDelete={handleDeleteOrder}
              onStatusChange={handleStatusChange}
            />
          ))
        )}
      </div>

      <OrderForm
        open={isFormOpen}
        onOpenChange={(open) => {
          setIsFormOpen(open)
          if (!open) setEditingOrder(undefined)
        }}
        onSubmit={editingOrder ? handleEditOrder : handleCreateOrder}
        initialData={editingOrder}
      />
    </div>
  )
}
