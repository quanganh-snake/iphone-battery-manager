"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BatteryCharging,
  CalendarDays,
  CircleHelp,
  Gauge,
  Menu,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui";
import { APP_VERSION } from "@/constants/app";
import { cn } from "@/lib/utils";

const items = [
  { href: "/dashboard", label: "Tổng quan", icon: Gauge },
  {
    href: "/battery-profile",
    label: "Thiết lập pin gốc",
    icon: SlidersHorizontal,
  },
  {
    href: "/monthly-tracking",
    label: "Theo dõi theo tháng",
    icon: CalendarDays,
  },
  { href: "/charging-log", label: "Nhật ký sạc", icon: BatteryCharging },
  { href: "/statistics", label: "Thống kê", icon: BarChart3 },
];

function Sidebar({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate: () => void;
}) {
  return (
    <aside className="flex h-full w-72 flex-col border-r border-slate-200 bg-white px-4 py-5">
      <div className="mb-8 flex items-center gap-3 px-2">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-600 text-white">
          <BatteryCharging size={22} />
        </div>
        <strong className="text-xl">Quản lý pin</strong>
      </div>

      <nav className="space-y-1">
        {items.map(({ href, label, icon: Icon }) => {
          const active =
            pathname === href || (href === "/dashboard" && pathname === "/");
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-100",
                active && "bg-blue-50 text-blue-700",
              )}
            >
              <Icon size={19} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-xs text-slate-500">
        <div className="font-medium text-slate-700">iPhone Battery Manager</div>
        <div className="mt-1">Version {APP_VERSION}</div>
      </div>
    </aside>
  );
}

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[288px_1fr]">
      <div className="hidden lg:block">
        <Sidebar pathname={pathname} onNavigate={() => setOpen(false)} />
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="absolute inset-0 bg-black/30"
            onClick={() => setOpen(false)}
          />
          <div className="relative h-full">
            <Sidebar pathname={pathname} onNavigate={() => setOpen(false)} />
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="relative m-3 bg-white"
            onClick={() => setOpen(false)}
          >
            <X size={20} />
          </Button>
        </div>
      )}

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur md:px-8">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setOpen(true)}
          >
            <Menu size={22} />
          </Button>
          <div className="hidden text-sm text-slate-500 sm:block">
            iPhone Battery Manager
          </div>
          <div className="ml-auto flex items-center gap-1">
            <div className="group relative">
              <Button
                variant="ghost"
                size="icon"
                aria-label="Thông tin ứng dụng"
              >
                <CircleHelp size={19} />
              </Button>
              <div className="pointer-events-none absolute right-0 top-11 z-50 w-56 translate-y-1 rounded-xl border border-slate-200 bg-white p-3 text-sm opacity-0 shadow-lg transition group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100">
                <div className="font-semibold text-slate-900">
                  iPhone Battery Manager
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  Version {APP_VERSION}
                </div>
              </div>
            </div>
          </div>
        </header>
        <main className="p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
