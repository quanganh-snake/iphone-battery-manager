import {
  BATTERY_TYPES,
  DEFAULT_BATTERY_TYPE,
} from "@/constants/battery-profile";
import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const batteryProfileSchema = new Schema(
  {
    deviceName: {
      type: String,
      required: true,
      trim: true,
    },
    batteryType: {
      type: String,
      enum: BATTERY_TYPES.map((batteryType) => batteryType.value),
      default: DEFAULT_BATTERY_TYPE,
      required: true,
    },
    startDate: {
      type: Date,
      required: true,
      index: true,
    },
    initialCycleCount: {
      type: Number,
      required: true,
      min: 0,
    },
    initialBatteryHealth: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    status: {
      type: String,
      enum: ["active", "archived"],
      default: "active",
      index: true,
    },
    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

batteryProfileSchema.index({ status: 1, startDate: -1 });

export type BatteryProfileDocument = InferSchemaType<
  typeof batteryProfileSchema
>;

if (
  mongoose.models.BatteryProfile &&
  !mongoose.models.BatteryProfile.schema.path("batteryType")
) {
  mongoose.deleteModel("BatteryProfile");
}

export const BatteryProfileModel =
  (mongoose.models.BatteryProfile as Model<BatteryProfileDocument>) ||
  mongoose.model("BatteryProfile", batteryProfileSchema);
