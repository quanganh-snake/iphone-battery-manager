import { Card } from "@/components/ui"
import type { LucideIcon } from "lucide-react"

export function StatCard({
  label, value, suffix, icon: Icon, tone = "blue"
}: {
  label: string
  value: string
  suffix?: string
  icon: LucideIcon
  tone?: "blue" | "green" | "orange" | "violet"
}) {
  const styles = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-emerald-50 text-emerald-600",
    orange: "bg-orange-50 text-orange-600",
    violet: "bg-violet-50 text-violet-600"
  }
  return (
    <Card className="p-5">
      <div className="flex items-center gap-3">
        <div className={`grid h-10 w-10 place-items-center rounded-full ${styles[tone]}`}><Icon size={19} /></div>
        <span className="text-sm text-slate-500">{label}</span>
      </div>
      <div className="mt-4 text-3xl font-bold">
        {value} <span className="text-sm font-semibold text-slate-500">{suffix}</span>
      </div>
    </Card>
  )
}
