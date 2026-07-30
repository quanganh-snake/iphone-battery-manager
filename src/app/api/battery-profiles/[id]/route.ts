import { NextResponse, type NextRequest } from "next/server";
import { connectMongoDB } from "@/lib/mongodb";
import { BatteryProfileModel } from "@/models/battery-profile.model";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_: NextRequest, context: RouteContext) {
  try {
    await connectMongoDB();
    const { id } = await context.params;
    const profile = await BatteryProfileModel.findById(id).lean();

    if (!profile) {
      return NextResponse.json({ error: "Battery profile not found." }, { status: 404 });
    }

    return NextResponse.json({ data: profile });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Failed to fetch battery profile." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    await connectMongoDB();
    const { id } = await context.params;
    const body = await request.json();
    const profile = await BatteryProfileModel.findByIdAndUpdate(id, body, { new: true, runValidators: true }).lean();

    if (!profile) {
      return NextResponse.json({ error: "Battery profile not found." }, { status: 404 });
    }

    return NextResponse.json({ data: profile });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Failed to update battery profile." }, { status: 400 });
  }
}

export async function DELETE(_: NextRequest, context: RouteContext) {
  try {
    await connectMongoDB();
    const { id } = await context.params;
    const profile = await BatteryProfileModel.findByIdAndDelete(id).lean();

    if (!profile) {
      return NextResponse.json({ error: "Battery profile not found." }, { status: 404 });
    }

    return NextResponse.json({ data: profile });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Failed to delete battery profile." }, { status: 500 });
  }
}
