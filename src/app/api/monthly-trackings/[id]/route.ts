import { NextResponse, type NextRequest } from "next/server";
import { connectMongoDB } from "@/lib/mongodb";
import { MonthlyTrackingModel } from "@/models/monthly-tracking.model";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_: NextRequest, context: RouteContext) {
  try {
    await connectMongoDB();
    const { id } = await context.params;
    const tracking = await MonthlyTrackingModel.findById(id).lean();

    if (!tracking) {
      return NextResponse.json({ error: "Monthly tracking not found." }, { status: 404 });
    }

    return NextResponse.json({ data: tracking });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Failed to fetch monthly tracking." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    await connectMongoDB();
    const { id } = await context.params;
    const body = await request.json();
    const tracking = await MonthlyTrackingModel.findByIdAndUpdate(id, body, { new: true, runValidators: true }).lean();

    if (!tracking) {
      return NextResponse.json({ error: "Monthly tracking not found." }, { status: 404 });
    }

    return NextResponse.json({ data: tracking });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Failed to update monthly tracking." }, { status: 400 });
  }
}

export async function DELETE(_: NextRequest, context: RouteContext) {
  try {
    await connectMongoDB();
    const { id } = await context.params;
    const tracking = await MonthlyTrackingModel.findByIdAndDelete(id).lean();

    if (!tracking) {
      return NextResponse.json({ error: "Monthly tracking not found." }, { status: 404 });
    }

    return NextResponse.json({ data: tracking });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Failed to delete monthly tracking." }, { status: 500 });
  }
}
