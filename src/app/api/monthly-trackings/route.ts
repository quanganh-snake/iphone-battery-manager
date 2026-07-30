import { NextResponse, type NextRequest } from "next/server";
import { connectMongoDB } from "@/lib/mongodb";
import { MonthlyTrackingModel } from "@/models/monthly-tracking.model";

export async function GET(request: NextRequest) {
  try {
    await connectMongoDB();
    const params = request.nextUrl.searchParams;
    const filter: Record<string, unknown> = {};

    if (params.get("profileId")) filter.profileId = params.get("profileId");
    if (params.get("year")) filter.year = Number(params.get("year"));
    if (params.get("month")) filter.month = Number(params.get("month"));

    const trackings = await MonthlyTrackingModel.find(filter).sort({ year: -1, month: -1 }).lean();
    return NextResponse.json({ data: trackings });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Failed to fetch monthly trackings." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectMongoDB();
    const body = await request.json();
    const tracking = await MonthlyTrackingModel.create(body);
    return NextResponse.json({ data: tracking }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Failed to create monthly tracking." }, { status: 400 });
  }
}
