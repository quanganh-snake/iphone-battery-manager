import { NextResponse, type NextRequest } from "next/server";
import { connectMongoDB } from "@/lib/mongodb";
import { BatteryProfileModel } from "@/models/battery-profile.model";
import type { BatteryProfileStatus } from "@/types/battery";

export async function GET(request: NextRequest) {
  try {
    await connectMongoDB();
    const status = request.nextUrl.searchParams.get(
      "status",
    ) as BatteryProfileStatus | null;
    const filter: { status?: BatteryProfileStatus } = status ? { status } : {};
    const profiles = await BatteryProfileModel.find(filter)
      .sort({ createdAt: -1, startDate: -1 })
      .lean();
    return NextResponse.json({ data: profiles });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch battery profiles.",
      },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectMongoDB();
    const body = await request.json();

    await BatteryProfileModel.updateMany(
      { status: "active" },
      { $set: { status: "archived" } },
    );

    const profile = await BatteryProfileModel.create({
      deviceName: body.deviceName,
      batteryType: body.batteryType,
      startDate: body.startDate,
      initialCycleCount: body.initialCycleCount,
      initialBatteryHealth: body.initialBatteryHealth,
      notes: body.notes?.trim() || undefined,
      status: "active",
    });
    return NextResponse.json({ data: profile }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to create battery profile.",
      },
      { status: 400 },
    );
  }
}
