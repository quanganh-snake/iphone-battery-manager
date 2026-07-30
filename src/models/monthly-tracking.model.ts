import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const monthlyTrackingSchema = new Schema(
  {
    profileId: {
      type: Schema.Types.ObjectId,
      ref: "BatteryProfile",
      index: true,
    },
    year: {
      type: Number,
      required: true,
      index: true,
    },
    month: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
      index: true,
    },
    cycleCount: {
      type: Number,
      required: true,
      min: 0,
    },
    batteryHealth: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    chargedDays: {
      type: Number,
      required: true,
      min: 0,
      max: 31,
    },
    summary: {
      type: String,
      trim: true,
    },
    note: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

monthlyTrackingSchema.index(
  { profileId: 1, year: 1, month: 1 },
  { unique: true, sparse: true },
);
monthlyTrackingSchema.index({ year: 1, month: 1 });

export type MonthlyTrackingDocument = InferSchemaType<typeof monthlyTrackingSchema>;

export const MonthlyTrackingModel =
  (mongoose.models.MonthlyTracking as Model<MonthlyTrackingDocument>) ||
  mongoose.model("MonthlyTracking", monthlyTrackingSchema);
