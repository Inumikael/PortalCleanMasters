"use client"

import { AuthGuard } from "@/components/auth-guard"
import { BarChart3, TrendingUp, DollarSign, Clock } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useAppState } from "@/lib/app-context"

export default function ReportsPage() {
  const { appointments, clients } = useAppState()

  return (
    <AuthGuard>
      <div className="p-6 space-y-6">
        <ReportsContent />
      </div>
    </AuthGuard>
  )
}

function ReportsContent() {
  const { appointments, clients } = useAppState()
  
  const totalJobs = appointments.length
  const completedJobs = appointments.filter((a) => a.status === "completed").length
  const totalMinutes = appointments.reduce((sum, a) => sum + a.durationMinutes, 0)
  const avgDuration = totalJobs > 0 ? Math.round(totalMinutes / totalJobs) : 0

  const stats = [
    { label: "Total Jobs", value: totalJobs, icon: BarChart3, color: "text-primary", bg: "bg-primary/10" },
    { label: "Completed", value: completedJobs, icon: TrendingUp, color: "text-accent", bg: "bg-accent/10" },
    { label: "Avg Duration", value: `${avgDuration}m`, icon: Clock, color: "text-chart-3", bg: "bg-chart-3/10" },
    { label: "Active Clients", value: clients.length, icon: DollarSign, color: "text-primary", bg: "bg-primary/10" },
  ]

  return (
    <>
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground text-balance">Reports</h2>
        <p className="text-sm text-muted-foreground">Business analytics and performance metrics.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="border-border">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{stat.label}</p>
                  <p className="text-3xl font-bold text-foreground">{stat.value}</p>
                </div>
                <div className={`flex h-11 w-11 items-center justify-center rounded-lg ${stat.bg}`}>
                  <stat.icon className={`h-5 w-5 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Status Breakdown */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-foreground">Status Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {(["scheduled", "in-progress", "completed", "cancelled"] as const).map((status) => {
              const count = appointments.filter((a) => a.status === status).length
              return (
                <div key={status} className="rounded-lg border border-border p-4 text-center">
                  <p className="text-2xl font-bold text-foreground">{count}</p>
                  <p className="text-xs text-muted-foreground capitalize mt-1">{status.replace("-", " ")}</p>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </>
  )
}
