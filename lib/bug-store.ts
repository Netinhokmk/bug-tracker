import type { Bug, DayBugs, Order, DayOrders } from "./types"

const STORAGE_KEY = "bug-tracker-data"
const ORDERS_STORAGE_KEY = "orders-tracker-data"

export function getBugsFromStorage(): DayBugs[] {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(STORAGE_KEY)
  if (!data) return []
  try {
    const parsed = JSON.parse(data)
    return parsed.map((day: DayBugs) => ({
      ...day,
      bugs: day.bugs.map((bug: Bug) => ({
        ...bug,
        createdAt: new Date(bug.createdAt),
      })),
    }))
  } catch {
    return []
  }
}

export function saveBugsToStorage(days: DayBugs[]) {
  if (typeof window === "undefined") return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(days))
}

export function getOrdersFromStorage(): DayOrders[] {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(ORDERS_STORAGE_KEY)
  if (!data) return []
  try {
    const parsed = JSON.parse(data)
    return parsed.map((day: DayOrders) => ({
      ...day,
      orders: day.orders.map((order: Order) => ({
        ...order,
        createdAt: new Date(order.createdAt),
        deliveryDate: new Date(order.deliveryDate),
      })),
    }))
  } catch {
    return []
  }
}

export function saveOrdersToStorage(days: DayOrders[]) {
  if (typeof window === "undefined") return
  localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(days))
}

export function formatDateKey(date: Date): string {
  return date.toISOString().split("T")[0]
}

export function formatDisplayDate(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00")
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  if (formatDateKey(today) === dateStr) {
    return "Hoje"
  }
  if (formatDateKey(yesterday) === dateStr) {
    return "Ontem"
  }

  return date.toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  })
}
