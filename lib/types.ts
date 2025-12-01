export type BugStatus = "pending" | "in-progress" | "resolved"

export interface Bug {
  id: string
  title: string
  description: string
  status: BugStatus
  mediaUrl?: string
  mediaType?: "image" | "video"
  createdAt: Date
}

export interface DayBugs {
  date: string
  bugs: Bug[]
}

export type OrderStatus = "pending" | "in-progress" | "delivered" | "cancelled"

export interface Order {
  id: string
  title: string
  description: string
  status: OrderStatus
  value: number
  deliveryDate: Date
  clientName: string
  createdAt: Date
}

export interface DayOrders {
  date: string
  orders: Order[]
}
