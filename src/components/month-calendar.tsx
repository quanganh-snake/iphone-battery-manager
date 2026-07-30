const cells = [
  ["29", null], ["30", null], ["1", 1], ["2", 1], ["3", 1], ["4", 1], ["5", 1],
  ["6", 1], ["7", 1], ["8", 1], ["9", 1], ["10", 2], ["11", 1], ["12", 1],
  ["13", 1], ["14", 1], ["15", 1], ["16", 1], ["17", 1], ["18", 1], ["19", 1],
  ["20", 2], ["21", 1], ["22", 2], ["23", 1], ["24", 1], ["25", 1], ["26", 1],
  ["27", 2], ["28", 1], ["29", 1], ["30", 1], ["31", 1], ["1", null], ["2", null]
] as const

export function MonthCalendar() {
  return (
    <div>
      <div className="grid grid-cols-7 text-center text-xs font-semibold text-slate-500">
        {["T2","T3","T4","T5","T6","T7","CN"].map(d => <div className="py-2" key={d}>{d}</div>)}
      </div>
      <div className="grid grid-cols-7 overflow-hidden rounded-xl border border-slate-200">
        {cells.map(([day, count], index) => {
          const active = day === "20" && index === 21
          const muted = count === null
          return (
            <div
              key={`${day}-${index}`}
              className={`min-h-16 border-b border-r border-slate-100 p-2 text-center last:border-r-0 ${
                active ? "bg-blue-600 text-white" : muted ? "text-slate-300" : "bg-white"
              }`}
            >
              <div className="font-semibold">{day}</div>
              <div className={`mt-1 text-xs ${active ? "text-white" : "text-blue-600"}`}>{count ?? "—"}</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
