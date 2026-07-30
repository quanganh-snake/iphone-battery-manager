"use client";

import { useMemo, useState } from "react";
import {
  BatteryCharging,
  CalendarDays,
  CircleHelp,
  Smartphone,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
} from "@/components/ui";
import {
  BATTERY_TYPES,
  DEFAULT_BATTERY_TYPE,
  getBatteryTypeLabel,
} from "@/constants/battery-profile";
import { PageHeader } from "@/components/page-header";
import {
  useBatteryProfiles,
  useCreateBatteryProfile,
} from "@/hooks/queries/use-battery-profiles";
import type { BatteryProfile } from "@/types/battery";

type FormState = {
  deviceName: string;
  batteryType: string;
  startDate: string;
  initialCycleCount: string;
  initialBatteryHealth: string;
  notes: string;
};

const emptyForm: FormState = {
  deviceName: "",
  batteryType: DEFAULT_BATTERY_TYPE,
  startDate: "",
  initialCycleCount: "0",
  initialBatteryHealth: "100",
  notes: "",
};

const fieldClassName =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";

function formatDateForInput(date: string) {
  return new Date(date).toISOString().slice(0, 10);
}

function formatDateForDisplay(date: string) {
  return new Intl.DateTimeFormat("vi-VN").format(new Date(date));
}

function formatDateTimeForDisplay(date: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(date));
}

function mapProfileToForm(profile: BatteryProfile): FormState {
  return {
    deviceName: profile.deviceName,
    batteryType: profile.batteryType ?? DEFAULT_BATTERY_TYPE,
    startDate: formatDateForInput(profile.startDate),
    initialCycleCount: String(profile.initialCycleCount),
    initialBatteryHealth: String(profile.initialBatteryHealth),
    notes: profile.notes ?? "",
  };
}

function BatteryProfileForm({
  currentProfile,
}: {
  currentProfile?: BatteryProfile;
}) {
  const createMutation = useCreateBatteryProfile();
  const [form, setForm] = useState<FormState>(
    currentProfile ? mapProfileToForm(currentProfile) : emptyForm,
  );
  const [message, setMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isSubmitting = createMutation.isPending;

  function handleChange(field: keyof FormState, value: string) {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setErrorMessage(null);

    const payload = {
      deviceName: form.deviceName.trim(),
      batteryType: form.batteryType as BatteryProfile["batteryType"],
      startDate: form.startDate,
      initialCycleCount: Number(form.initialCycleCount),
      initialBatteryHealth: Number(form.initialBatteryHealth),
      notes: form.notes.trim() || undefined,
    };

    if (!payload.deviceName || !payload.startDate) {
      setErrorMessage("Vui lòng nhập tên thiết bị và ngày bắt đầu.");
      return;
    }

    if (
      !BATTERY_TYPES.some(
        (batteryType) => batteryType.value === payload.batteryType,
      )
    ) {
      setErrorMessage("Vui lòng chọn loại pin hợp lệ.");
      return;
    }

    if (
      Number.isNaN(payload.initialCycleCount) ||
      payload.initialCycleCount < 0
    ) {
      setErrorMessage("Số lần sạc ban đầu phải là số không âm.");
      return;
    }

    if (
      Number.isNaN(payload.initialBatteryHealth) ||
      payload.initialBatteryHealth < 0 ||
      payload.initialBatteryHealth > 100
    ) {
      setErrorMessage("% pin ban đầu phải nằm trong khoảng từ 0 đến 100.");
      return;
    }

    try {
      await createMutation.mutateAsync(payload);
      setMessage(
        currentProfile
          ? "Đã lưu bản cập nhật hồ sơ pin mới."
          : "Đã tạo hồ sơ pin mới.",
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Không thể lưu hồ sơ pin.",
      );
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Thông tin pin ban đầu</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="space-y-5" onSubmit={handleSubmit}>
          <label className="block">
            <span className="mb-2 block text-sm font-medium">Tên thiết bị</span>
            <Input
              value={form.deviceName}
              onChange={(event) =>
                handleChange("deviceName", event.target.value)
              }
              placeholder="Ví dụ: iPhone 14 Pro"
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-medium">Loại pin</span>
            <select
              className={fieldClassName}
              value={form.batteryType}
              onChange={(event) =>
                handleChange("batteryType", event.target.value)
              }
            >
              {BATTERY_TYPES.map((batteryType) => (
                <option key={batteryType.value} value={batteryType.value}>
                  {batteryType.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-medium">Ngày bắt đầu</span>
            <Input
              type="date"
              value={form.startDate}
              onChange={(event) =>
                handleChange("startDate", event.target.value)
              }
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-medium">
              Số lần sạc ban đầu
            </span>
            <div className="relative">
              <Input
                type="number"
                min={0}
                value={form.initialCycleCount}
                onChange={(event) =>
                  handleChange("initialCycleCount", event.target.value)
                }
                className="pr-16"
              />
              <span className="absolute inset-y-0 right-0 grid w-14 place-items-center border-l text-sm text-slate-500">
                lần
              </span>
            </div>
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-medium">
              % pin ban đầu
            </span>
            <div className="relative">
              <Input
                type="number"
                min={0}
                max={100}
                value={form.initialBatteryHealth}
                onChange={(event) =>
                  handleChange("initialBatteryHealth", event.target.value)
                }
                className="pr-16"
              />
              <span className="absolute inset-y-0 right-0 grid w-14 place-items-center border-l text-sm text-slate-500">
                %
              </span>
            </div>
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-medium">Ghi chú</span>
            <textarea
              className="min-h-24 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
              value={form.notes}
              onChange={(event) => handleChange("notes", event.target.value)}
              placeholder="Ví dụ: thay pin tại Apple Store, bảo hành 12 tháng..."
            />
          </label>

          {errorMessage ? (
            <p className="text-sm text-red-600">{errorMessage}</p>
          ) : null}

          {message ? (
            <p className="text-sm text-emerald-600">{message}</p>
          ) : null}

          <Button className="w-full" type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? "Đang lưu..."
              : currentProfile
                ? "Lưu bản cập nhật hồ sơ pin"
                : "Lưu hồ sơ pin"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function BatteryProfileHistoryTable({
  profiles,
  currentProfileId,
  isLoading,
}: {
  profiles: BatteryProfile[];
  currentProfileId?: string;
  isLoading: boolean;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Lịch sử cập nhật hồ sơ pin</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p className="text-sm text-slate-500">
            Đang tải lịch sử cập nhật hồ sơ pin...
          </p>
        ) : profiles.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-left text-sm">
              <thead className="border-b text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="py-3 pr-4 font-semibold">Trạng thái</th>
                  <th className="py-3 pr-4 font-semibold">Tên thiết bị</th>
                  <th className="py-3 pr-4 font-semibold">Loại pin</th>
                  <th className="py-3 pr-4 font-semibold">Ngày bắt đầu</th>
                  <th className="py-3 pr-4 font-semibold">Số lần sạc</th>
                  <th className="py-3 pr-4 font-semibold">% pin</th>
                  <th className="py-3 pr-4 font-semibold">Ghi chú</th>
                  <th className="py-3 font-semibold">Ngày cập nhật</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {profiles.map((profile) => {
                  const isCurrent =
                    profile._id === currentProfileId ||
                    profile.status === "active";

                  return (
                    <tr key={profile._id} className="align-top">
                      <td className="py-4 pr-4">
                        <Badge
                          className={
                            isCurrent
                              ? undefined
                              : "bg-slate-100 text-slate-600"
                          }
                        >
                          {isCurrent ? "Hiện tại" : "Lịch sử"}
                        </Badge>
                      </td>
                      <td className="py-4 pr-4 font-medium">
                        {profile.deviceName}
                      </td>
                      <td className="py-4 pr-4">
                        {getBatteryTypeLabel(profile.batteryType)}
                      </td>
                      <td className="py-4 pr-4">
                        {formatDateForDisplay(profile.startDate)}
                      </td>
                      <td className="py-4 pr-4">
                        {profile.initialCycleCount} lần
                      </td>
                      <td className="py-4 pr-4">
                        {profile.initialBatteryHealth}%
                      </td>
                      <td className="max-w-64 py-4 pr-4 text-slate-600">
                        {profile.notes || "—"}
                      </td>
                      <td className="py-4 text-slate-600">
                        {formatDateTimeForDisplay(
                          profile.updatedAt ?? profile.createdAt,
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-slate-500">
            Chưa có lịch sử cập nhật hồ sơ pin.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

export default function BatteryProfilePage() {
  const { data: profiles = [], isLoading } = useBatteryProfiles();
  const currentProfile = useMemo(
    () =>
      profiles.find((profile) => profile.status === "active") ?? profiles[0],
    [profiles],
  );

  return (
    <>
      <PageHeader
        title="Thiết lập pin gốc"
        description="Thiết lập hồ sơ pin ban đầu để làm mốc theo dõi, hoặc tạo mới khi bạn thay pin."
      />

      <div className="space-y-6">
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(420px,1fr)]">
          <BatteryProfileForm
            key={currentProfile?._id ?? "new-profile"}
            currentProfile={currentProfile}
          />

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Hồ sơ hiện tại</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-6 sm:grid-cols-[150px_1fr]">
                <div className="grid min-h-52 place-items-center rounded-2xl bg-blue-50">
                  <div className="relative grid h-36 w-20 place-items-center rounded-[24px] border-4 border-slate-900 bg-white shadow-md">
                    <div className="absolute top-1 h-3 w-8 rounded-full bg-slate-900" />
                    <BatteryCharging size={42} className="text-blue-600" />
                  </div>
                </div>
                <div>
                  {isLoading ? (
                    <p className="text-sm text-slate-500">
                      Đang tải hồ sơ pin...
                    </p>
                  ) : currentProfile ? (
                    <>
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="text-xl font-bold">
                          {currentProfile.deviceName}
                        </h3>
                        <Badge>Đang theo dõi</Badge>
                      </div>
                      <dl className="mt-7 space-y-5 text-sm">
                        <div className="flex justify-between gap-4">
                          <dt className="flex items-center gap-2 text-slate-500">
                            <Smartphone size={17} />
                            Loại pin
                          </dt>
                          <dd className="font-medium text-right">
                            {getBatteryTypeLabel(currentProfile.batteryType)}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-4">
                          <dt className="flex items-center gap-2 text-slate-500">
                            <CalendarDays size={17} />
                            Ngày bắt đầu
                          </dt>
                          <dd className="font-medium">
                            {formatDateForDisplay(currentProfile.startDate)}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-4">
                          <dt className="flex items-center gap-2 text-slate-500">
                            <BatteryCharging size={17} />
                            Số lần sạc ban đầu
                          </dt>
                          <dd className="font-medium">
                            {currentProfile.initialCycleCount} lần
                          </dd>
                        </div>
                        <div className="flex justify-between gap-4">
                          <dt className="flex items-center gap-2 text-slate-500">
                            <Smartphone size={17} />% pin ban đầu
                          </dt>
                          <dd className="font-medium">
                            {currentProfile.initialBatteryHealth}%
                          </dd>
                        </div>
                        <div className="space-y-2">
                          <dt className="text-slate-500">Ghi chú</dt>
                          <dd className="rounded-xl bg-slate-50 p-3 leading-6 text-slate-700">
                            {currentProfile.notes || "Chưa có ghi chú."}
                          </dd>
                        </div>
                      </dl>
                    </>
                  ) : (
                    <p className="text-sm text-slate-500">
                      Chưa có hồ sơ pin nào. Hãy nhập thông tin ở biểu mẫu bên
                      trái để tạo hồ sơ đầu tiên.
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="border-blue-100 bg-blue-50/40">
              <CardContent className="flex gap-4 pt-5">
                <CircleHelp className="mt-0.5 shrink-0 text-blue-600" />
                <div>
                  <h3 className="font-semibold">Đã thay pin?</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Khi thay pin mới hoặc cập nhật thông tin pin, hệ thống sẽ
                    lưu thành một dòng lịch sử mới và chỉ dùng bản mới nhất làm
                    hồ sơ hiện tại.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <BatteryProfileHistoryTable
          profiles={profiles}
          currentProfileId={currentProfile?._id}
          isLoading={isLoading}
        />
      </div>
    </>
  );
}
