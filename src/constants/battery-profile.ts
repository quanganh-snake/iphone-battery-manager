export const BATTERY_TYPES = [
  {
    value: "original_builtin",
    label: "Pin chính hãng theo máy (Pin Zin)",
  },
  {
    value: "genuine_replacement",
    label: "Pin linh kiện chính hãng",
  },
  {
    value: "third_party_repair",
    label: "Pin linh kiện thợ",
  },
] as const;

export type BatteryType = (typeof BATTERY_TYPES)[number]["value"];

export const DEFAULT_BATTERY_TYPE: BatteryType = "original_builtin";

export function getBatteryTypeLabel(type?: string) {
  return (
    BATTERY_TYPES.find((batteryType) => batteryType.value === type)?.label ??
    "Chưa xác định"
  );
}
