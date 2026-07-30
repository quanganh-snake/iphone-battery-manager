import { BatteryCharging, CalendarDays, CheckCircle2, ChevronLeft, ChevronRight, Info, RefreshCw } from "lucide-react"
import { Button, Card, CardContent, CardHeader, CardTitle } from "@/components/ui"
import { MonthCalendar } from "@/components/month-calendar"
import { PageHeader } from "@/components/page-header"
import { StatCard } from "@/components/stat-card"

export default function MonthlyTrackingPage() {
  return (
    <>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <PageHeader title="Theo dõi theo tháng" />
        <Button><RefreshCw size={17}/>Cập nhật tháng</Button>
      </div>

      <div className="mb-6 flex w-full max-w-sm items-center justify-between rounded-xl border border-slate-200 bg-white p-1">
        <Button variant="ghost" size="icon"><ChevronLeft size={18}/></Button>
        <div className="flex items-center gap-2 text-sm font-semibold"><CalendarDays size={18}/>Tháng 5, 2024</div>
        <Button variant="ghost" size="icon"><ChevronRight size={18}/></Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Chu kỳ pin trong tháng" value="28" suffix="lần" icon={BatteryCharging} />
        <StatCard label="% pin trong tháng" value="98%" icon={BatteryCharging} tone="green" />
        <StatCard label="Số ngày có sạc" value="22" suffix="ngày" icon={CalendarDays} tone="violet" />
        <Card className="border-blue-200 bg-blue-50/50 p-5">
          <Info className="text-blue-600" />
          <p className="mt-4 text-sm font-medium">Chỉ cần cập nhật 1 lần mỗi tháng</p>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(330px,0.8fr)]">
        <Card>
          <CardHeader><CardTitle>Tổng quan theo ngày</CardTitle></CardHeader>
          <CardContent>
            <MonthCalendar />
            <div className="mt-4 flex flex-wrap gap-6 text-xs text-slate-500">
              <span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-blue-600"/>Số lần sạc trong ngày</span>
              <span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-slate-300"/>Chưa có dữ liệu</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Ghi chú & tổng kết tháng</CardTitle></CardHeader>
          <CardContent>
            <div className="rounded-2xl bg-blue-50 p-5">
              <h3 className="font-semibold text-blue-700">Theo dõi ổn định</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">Tháng 5 của bạn có số chu kỳ sạc ổn định và pin duy trì tốt.</p>
            </div>
            <div className="mt-6 space-y-5 text-sm">
              {["Tổng chu kỳ: 28 lần", "% pin trung bình: 98%", "Số ngày có sạc: 22 ngày"].map(item => (
                <div key={item} className="flex items-center gap-3"><CheckCircle2 className="text-emerald-600" size={20}/>{item}</div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
