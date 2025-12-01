import { createClient } from "@/lib/supabase/client"
import type { Bug, Order, DayBugs, DayOrders } from "./types"

export async function fetchBugs(): Promise<DayBugs[]> {
  const supabase = createClient()

  const { data, error } = await supabase.from("bugs").select("*").order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching bugs:", error)
    return []
  }

  // Agrupar por dia
  const bugsByDay = new Map<string, Bug[]>()

  for (const row of data || []) {
    const bug: Bug = {
      id: row.id,
      title: row.title,
      description: row.description,
      status: row.status,
      mediaUrl: row.media_url,
      mediaType: row.media_type,
      createdAt: new Date(row.created_at),
    }

    const dateKey = bug.createdAt.toISOString().split("T")[0]

    if (!bugsByDay.has(dateKey)) {
      bugsByDay.set(dateKey, [])
    }
    bugsByDay.get(dateKey)!.push(bug)
  }

  return Array.from(bugsByDay.entries()).map(([date, bugs]) => ({
    date,
    bugs,
  }))
}

export async function createBug(bugData: Omit<Bug, "id" | "createdAt">): Promise<Bug | null> {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data, error } = await supabase
    .from("bugs")
    .insert({
      title: bugData.title,
      description: bugData.description,
      status: bugData.status,
      media_url: bugData.mediaUrl,
      media_type: bugData.mediaType,
      user_id: user.id,
    })
    .select()
    .single()

  if (error) {
    console.error("Error creating bug:", error)
    return null
  }

  return {
    id: data.id,
    title: data.title,
    description: data.description,
    status: data.status,
    mediaUrl: data.media_url,
    mediaType: data.media_type,
    createdAt: new Date(data.created_at),
  }
}

export async function updateBug(id: string, bugData: Partial<Bug>): Promise<boolean> {
  const supabase = createClient()

  const { error } = await supabase
    .from("bugs")
    .update({
      title: bugData.title,
      description: bugData.description,
      status: bugData.status,
      media_url: bugData.mediaUrl,
      media_type: bugData.mediaType,
    })
    .eq("id", id)

  if (error) {
    console.error("Error updating bug:", error)
    return false
  }

  return true
}

export async function deleteBug(id: string): Promise<boolean> {
  const supabase = createClient()

  const { error } = await supabase.from("bugs").delete().eq("id", id)

  if (error) {
    console.error("Error deleting bug:", error)
    return false
  }

  return true
}

export async function fetchOrders(): Promise<DayOrders[]> {
  const supabase = createClient()

  const { data, error } = await supabase.from("orders").select("*").order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching orders:", error)
    return []
  }

  // Agrupar por dia
  const ordersByDay = new Map<string, Order[]>()

  for (const row of data || []) {
    const order: Order = {
      id: row.id,
      title: row.title,
      description: row.description,
      status: row.status,
      value: Number.parseFloat(row.value),
      deliveryDate: new Date(row.delivery_date),
      clientName: row.client_name,
      createdAt: new Date(row.created_at),
    }

    const dateKey = order.createdAt.toISOString().split("T")[0]

    if (!ordersByDay.has(dateKey)) {
      ordersByDay.set(dateKey, [])
    }
    ordersByDay.get(dateKey)!.push(order)
  }

  return Array.from(ordersByDay.entries()).map(([date, orders]) => ({
    date,
    orders,
  }))
}

export async function createOrder(orderData: Omit<Order, "id" | "createdAt">): Promise<Order | null> {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data, error } = await supabase
    .from("orders")
    .insert({
      title: orderData.title,
      description: orderData.description,
      status: orderData.status,
      value: orderData.value,
      delivery_date: orderData.deliveryDate.toISOString().split("T")[0],
      client_name: orderData.clientName,
      user_id: user.id,
    })
    .select()
    .single()

  if (error) {
    console.error("Error creating order:", error)
    return null
  }

  return {
    id: data.id,
    title: data.title,
    description: data.description,
    status: data.status,
    value: Number.parseFloat(data.value),
    deliveryDate: new Date(data.delivery_date),
    clientName: data.client_name,
    createdAt: new Date(data.created_at),
  }
}

export async function updateOrder(id: string, orderData: Partial<Order>): Promise<boolean> {
  const supabase = createClient()

  const updateData: Record<string, unknown> = {}

  if (orderData.title !== undefined) updateData.title = orderData.title
  if (orderData.description !== undefined) updateData.description = orderData.description
  if (orderData.status !== undefined) updateData.status = orderData.status
  if (orderData.value !== undefined) updateData.value = orderData.value
  if (orderData.deliveryDate !== undefined)
    updateData.delivery_date = orderData.deliveryDate.toISOString().split("T")[0]
  if (orderData.clientName !== undefined) updateData.client_name = orderData.clientName

  const { error } = await supabase.from("orders").update(updateData).eq("id", id)

  if (error) {
    console.error("Error updating order:", error)
    return false
  }

  return true
}

export async function deleteOrder(id: string): Promise<boolean> {
  const supabase = createClient()

  const { error } = await supabase.from("orders").delete().eq("id", id)

  if (error) {
    console.error("Error deleting order:", error)
    return false
  }

  return true
}
