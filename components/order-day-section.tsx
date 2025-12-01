"use client"

import type { Order, OrderStatus, DayOrders } from "@/lib/types"
import { OrderCard } from "./order-card"
import { formatDisplayDate } from "@/lib/bug-store"

interface OrderDaySectionProps {
  dayOrders: DayOrders
  onEdit: (order: Order) => void
  onDelete: (id: string) => void
  onStatusChange: (id: string, status: OrderStatus) => void
}

export function OrderDaySection({ dayOrders, onEdit, onDelete, onStatusChange }: OrderDaySectionProps) {
  return (
    <div className="mb-6">
      <div className="flex items-center gap-3 mb-3">
        <h2 className="text-lg font-semibold text-foreground capitalize">{formatDisplayDate(dayOrders.date)}</h2>
        <div className="h-px flex-1 bg-border" />
        <span className="text-sm text-muted-foreground">{dayOrders.orders.length} encomenda(s)</span>
      </div>
      <div className="space-y-3">
        {dayOrders.orders.map((order) => (
          <OrderCard key={order.id} order={order} onEdit={onEdit} onDelete={onDelete} onStatusChange={onStatusChange} />
        ))}
      </div>
    </div>
  )
}
