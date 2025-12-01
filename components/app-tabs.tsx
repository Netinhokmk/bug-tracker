"use client"

import { useState } from "react"
import { BugTracker } from "./bug-tracker"
import { OrdersTracker } from "./orders-tracker"
import { cn } from "@/lib/utils"
import { Bug, Package, LogOut } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"

type Tab = "bugs" | "orders"

export function AppTabs() {
  const [activeTab, setActiveTab] = useState<Tab>("bugs")
  const router = useRouter()

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/login")
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex items-center justify-between pt-4 pb-2">
            <div className="flex items-center gap-2">
              <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center">
                {activeTab === "bugs" ? (
                  <Bug className="h-5 w-5 text-primary-foreground" />
                ) : (
                  <Package className="h-5 w-5 text-primary-foreground" />
                )}
              </div>
              <div>
                <h1 className="font-bold text-xl text-foreground">
                  {activeTab === "bugs" ? "Bug Tracker" : "Encomendas"}
                </h1>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={handleLogout} title="Sair">
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
          <div className="flex gap-1">
            <button
              onClick={() => setActiveTab("bugs")}
              className={cn(
                "flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px",
                activeTab === "bugs"
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              <Bug className="h-4 w-4" />
              Bugs / Tarefas
            </button>
            <button
              onClick={() => setActiveTab("orders")}
              className={cn(
                "flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px",
                activeTab === "orders"
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              <Package className="h-4 w-4" />
              Encomendas
            </button>
          </div>
        </div>
      </header>

      {activeTab === "bugs" ? <BugTracker /> : <OrdersTracker />}
    </div>
  )
}
