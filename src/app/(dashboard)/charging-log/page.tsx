"use client";

import { useMemo, useState } from "react";
import {
  BatteryCharging,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
} from "@/components/ui";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { useBatteryProfiles } from "@/hooks/queries/use-battery-profiles";
import {
  useChargingSessions,
  useCreateChargingSession,
  useDeleteChargingSession,
  useUpdateChargingSession,
} from "@/hooks/queries/use-charging-sessions";
import type { ChargingSession } from "@/types/battery";

type FormState = {
  date: string;
  startTime: string;
  startBatteryPercent: string;
  endTime: string;
  endBatteryPercent: string;
  cycleCount: string;
  note: string;
};

const emptyForm: FormState = {
  date: "",
  startTime: "",
  startBatteryPercent: "",
  endTime: "",
  endBatteryPercent: "",
  cycleCount: "0",
  note: "",
};

function formatDateForInput(date: Date) {
  return date.toISOString().slice(0, 10);
}

function formatDateForDisplay(date: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(date));
}

function mapSessionToForm(session: ChargingSession): FormState {
  return {
    date: formatDateForInput(new Date(session.date)),
    startTime: session.startTime,
    startBatteryPercent: String(session.startBatteryPercent),
    endTime: session.endTime,
    endBatteryPercent: String(session.endBatteryPercent),
    cycleCount: String(session.cycleCount),
    note: session.note ?? "",
  };
}

function getChargedPercent(session: ChargingSession) {
  return Math.max(session.endBatteryPercent - session.startBatteryPercent, 0);
}

export default function ChargingLogPage() {
  const [selectedDate, setSelectedDate] = useState(() =>
    formatDateForInput(new Date()),
  );
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<ChargingSession | null>(
    null,
  );
  const [form, setForm] = useState<FormState>({
    ...emptyForm,
    date: selectedDate,
  });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { data: profiles = [] } = useBatteryProfiles("active");
  const activeProfile = profiles[0];

  const { data: sessions = [], isLoading } = useChargingSessions({
    profileId: activeProfile?._id,
    date: selectedDate,
  });

  const createMutation = useCreateChargingSession();
  const updateMutation = useUpdateChargingSession();
  const deleteMutation = useDeleteChargingSession();

  const sortedSessions = useMemo(
    () => [...sessions].sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [sessions],
  );

  const totalCycleCount = useMemo(
    () => sessions.reduce((sum, item) => sum + item.cycleCount, 0),
    [sessions],
  );

  const totalChargedPercent = useMemo(
    () => sessions.reduce((sum, item) => sum + getChargedPercent(item), 0),
    [sessions],
  );

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  function changeSelectedDate(days: number) {
    const date = new Date(selectedDate);
    date.setDate(date.getDate() + days);
    const nextDate = formatDateForInput(date);
    setSelectedDate(nextDate);

    if (!editingSession) {
      setForm((prev) => ({
        ...prev,
        date: nextDate,
      }));
    }
  }

  function openCreateForm() {
    setEditingSession(null);
    setErrorMessage(null);
    setForm({
      ...emptyForm,
      date: selectedDate,
    });
    setIsFormOpen(true);
  }

  function openEditForm(session: ChargingSession) {
    setEditingSession(session);
    setErrorMessage(null);
    setForm(mapSessionToForm(session));
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setEditingSession(null);
    setErrorMessage(null);
    setForm({
      ...emptyForm,
      date: selectedDate,
    });
  }

  function handleChange(field: keyof FormState, value: string) {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    const payload = {
      profileId: activeProfile?._id,
      date: form.date,
      startTime: form.startTime,
      startBatteryPercent: Number(form.startBatteryPercent),
      endTime: form.endTime,
      endBatteryPercent: Number(form.endBatteryPercent),
      cycleCount: Number(form.cycleCount),
      note: form.note.trim() || undefined,
    };

    if (!payload.date || !payload.startTime || !payload.endTime) {
      setErrorMessage("Vui lòng nhập ngày, giờ bắt đầu và giờ kết thúc.");
      return;
    }

    if (
      Number.isNaN(payload.startBatteryPercent) ||
      payload.startBatteryPercent < 0 ||
      payload.startBatteryPercent > 100 ||
      Number.isNaN(payload.endBatteryPercent) ||
      payload.endBatteryPercent < 0 ||
      payload.endBatteryPercent > 100
    ) {
      setErrorMessage("% pin phải nằm trong khoảng từ 0 đến 100.");
      return;
    }

    if (Number.isNaN(payload.cycleCount) || payload.cycleCount < 0) {
      setErrorMessage("Số lượng chu kỳ phải là số không âm.");
      return;
    }

    try {
      if (editingSession?._id) {
        await updateMutation.mutateAsync({
          id: editingSession._id,
          payload,
        });
      } else {
        await createMutation.mutateAsync(payload);
      }

      setSelectedDate(payload.date);
      closeForm();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Không thể lưu nhật ký sạc.",
      );
    }
  }

  async function handleDelete(session: ChargingSession) {
    if (!window.confirm("Bạn có chắc muốn xóa lần sạc này?")) {
      return;
    }

    await deleteMutation.mutateAsync(session._id);
  }

  return (
    <>
      <PageHeader title="Nhật ký sạc hằng ngày" />

      <div className="grid gap-4 lg:grid-cols-[minmax(300px,1fr)_220px_220px]">
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => changeSelectedDate(-1)}
            aria-label="Ngày trước"
          >
            <ChevronLeft size={18} />
          </Button>
          <span className="flex items-center gap-2 text-sm font-semibold capitalize">
            <CalendarDays size={18} />
            {formatDateForDisplay(selectedDate)}
          </span>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => changeSelectedDate(1)}
            aria-label="Ngày sau"
          >
            <ChevronRight size={18} />
          </Button>
        </div>
        <StatCard
          label="Tổng số chu kỳ"
          value={totalCycleCount.toLocaleString("vi-VN")}
          suffix="lần"
          icon={BatteryCharging}
          tone="green"
        />
        <StatCard
          label="Tổng % pin nạp"
          value={`${totalChargedPercent.toLocaleString("vi-VN")}%`}
          icon={BatteryCharging}
          tone="green"
        />
      </div>

      {isFormOpen ? (
        <Card className="mt-6">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>
              {editingSession ? "Cập nhật lần sạc" : "Thêm lần sạc"}
            </CardTitle>
            <Button
              variant="ghost"
              size="icon"
              type="button"
              onClick={closeForm}
              aria-label="Đóng biểu mẫu"
            >
              <X size={18} />
            </Button>
          </CardHeader>
          <CardContent>
            <form
              className="grid gap-4 md:grid-cols-2 xl:grid-cols-4"
              onSubmit={handleSubmit}
            >
              <label className="block">
                <span className="mb-2 block text-sm font-medium">Ngày</span>
                <Input
                  type="date"
                  value={form.date}
                  onChange={(event) => handleChange("date", event.target.value)}
                />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium">
                  Giờ bắt đầu
                </span>
                <Input
                  type="time"
                  value={form.startTime}
                  onChange={(event) =>
                    handleChange("startTime", event.target.value)
                  }
                />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium">
                  % pin bắt đầu
                </span>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  value={form.startBatteryPercent}
                  onChange={(event) =>
                    handleChange("startBatteryPercent", event.target.value)
                  }
                />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium">
                  Giờ kết thúc
                </span>
                <Input
                  type="time"
                  value={form.endTime}
                  onChange={(event) =>
                    handleChange("endTime", event.target.value)
                  }
                />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium">
                  % pin sau sạc
                </span>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  value={form.endBatteryPercent}
                  onChange={(event) =>
                    handleChange("endBatteryPercent", event.target.value)
                  }
                />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium">
                  Số lượng chu kỳ
                </span>
                <Input
                  type="number"
                  min={0}
                  step="0.01"
                  value={form.cycleCount}
                  onChange={(event) =>
                    handleChange("cycleCount", event.target.value)
                  }
                />
              </label>
              <label className="block md:col-span-2">
                <span className="mb-2 block text-sm font-medium">Ghi chú</span>
                <Input
                  value={form.note}
                  onChange={(event) => handleChange("note", event.target.value)}
                  placeholder="Ví dụ: Sạc nhanh, sạc qua đêm..."
                />
              </label>

              {errorMessage ? (
                <p className="text-sm text-red-600 md:col-span-2 xl:col-span-4">
                  {errorMessage}
                </p>
              ) : null}

              <div className="flex gap-3 md:col-span-2 xl:col-span-4">
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting
                    ? "Đang lưu..."
                    : editingSession
                      ? "Cập nhật"
                      : "Thêm lần sạc"}
                </Button>
                <Button type="button" variant="outline" onClick={closeForm}>
                  Hủy
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : null}

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Các lần sạc trong ngày</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[940px] text-sm">
              <thead className="bg-slate-50 text-left text-slate-500">
                <tr>
                  {[
                    "STT",
                    "Giờ bắt đầu",
                    "% pin bắt đầu",
                    "Giờ kết thúc",
                    "% pin sau sạc",
                    "Số lượng chu kỳ",
                    "Ghi chú",
                    "Hành động",
                  ].map((heading) => (
                    <th key={heading} className="px-4 py-3 font-medium">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td className="px-4 py-6 text-slate-500" colSpan={8}>
                      Đang tải nhật ký sạc...
                    </td>
                  </tr>
                ) : sortedSessions.length > 0 ? (
                  sortedSessions.map((item, index) => (
                    <tr key={item._id} className="border-t border-slate-100">
                      <td className="px-4 py-4 font-medium">{index + 1}</td>
                      <td className="px-4 py-4">{item.startTime}</td>
                      <td className="px-4 py-4">{item.startBatteryPercent}%</td>
                      <td className="px-4 py-4">{item.endTime}</td>
                      <td className="px-4 py-4 font-semibold text-emerald-600">
                        {item.endBatteryPercent}%
                      </td>
                      <td className="px-4 py-4 font-medium">
                        {item.cycleCount.toLocaleString("vi-VN")}
                      </td>
                      <td className="px-4 py-4">{item.note || "—"}</td>
                      <td className="px-4 py-4">
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            aria-label="Sửa"
                            onClick={() => openEditForm(item)}
                          >
                            <Pencil size={16} />
                          </Button>
                          <Button
                            variant="outline"
                            size="icon"
                            aria-label="Xóa"
                            onClick={() => handleDelete(item)}
                            disabled={deleteMutation.isPending}
                          >
                            <Trash2 size={16} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="px-4 py-6 text-slate-500" colSpan={8}>
                      Chưa có lần sạc nào trong ngày này.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <Button
            variant="outline"
            className="mt-5 w-full border-blue-500 text-blue-700"
            onClick={openCreateForm}
          >
            <Plus size={18} />
            Thêm lần sạc
          </Button>

          <div className="mt-5 flex gap-3 rounded-xl border border-blue-100 bg-blue-50/60 p-4 text-sm text-blue-800">
            <Lightbulb className="shrink-0" size={20} />
            <span>
              Mẹo: Ghi lại mỗi lần sạc giúp bạn hiểu rõ thói quen sử dụng và tối
              ưu tuổi thọ pin.
            </span>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
