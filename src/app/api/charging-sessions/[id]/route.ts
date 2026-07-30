import { NextResponse, type NextRequest } from "next/server";
import { connectMongoDB } from "@/lib/mongodb";
import { ChargingSessionModel } from "@/models/charging-session.model";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_: NextRequest, context: RouteContext) {
  try {
    await connectMongoDB();
    const { id } = await context.params;
    const session = await ChargingSessionModel.findById(id).lean();

    if (!session) {
      return NextResponse.json({ error: "Charging session not found." }, { status: 404 });
    }

    return NextResponse.json({ data: session });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Failed to fetch charging session." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    await connectMongoDB();
    const { id } = await context.params;
    const body = await request.json();
    const session = await ChargingSessionModel.findByIdAndUpdate(id, body, { new: true, runValidators: true }).lean();

    if (!session) {
      return NextResponse.json({ error: "Charging session not found." }, { status: 404 });
    }

    return NextResponse.json({ data: session });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Failed to update charging session." }, { status: 400 });
  }
}

export async function DELETE(_: NextRequest, context: RouteContext) {
  try {
    await connectMongoDB();
    const { id } = await context.params;
    const session = await ChargingSessionModel.findByIdAndDelete(id).lean();

    if (!session) {
      return NextResponse.json({ error: "Charging session not found." }, { status: 404 });
    }

    return NextResponse.json({ data: session });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Failed to delete charging session." }, { status: 500 });
  }
}
