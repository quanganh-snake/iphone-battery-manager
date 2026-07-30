import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const chargingSessionSchema = new Schema(
  {
    profileId: {
      type: Schema.Types.ObjectId,
      ref: "BatteryProfile",
      index: true,
    },
    date: {
      type: Date,
      required: true,
      index: true,
    },
    startTime: {
      type: String,
      required: true,
      trim: true,
    },
    startBatteryPercent: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    endTime: {
      type: String,
      required: true,
      trim: true,
    },
    endBatteryPercent: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    cycleCount: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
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

chargingSessionSchema.index({ profileId: 1, date: -1 });

export type ChargingSessionDocument = InferSchemaType<
  typeof chargingSessionSchema
>;

export const ChargingSessionModel =
  (mongoose.models.ChargingSession as Model<ChargingSessionDocument>) ||
  mongoose.model("ChargingSession", chargingSessionSchema);
