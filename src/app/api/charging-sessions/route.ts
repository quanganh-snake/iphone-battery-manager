import { NextResponse, type NextRequest } from "next/server";
import { connectMongoDB } from "@/lib/mongodb";
import { ChargingSessionModel } from "@/models/charging-session.model";

export async function GET(request: NextRequest) {
  try {
    await connectMongoDB();
    const params = request.nextUrl.searchParams;
    const filter: Record<string, unknown> = {};

    if (params.get("profileId")) filter.profileId = params.get("profileId");
    if (params.get("date")) filter.date = new Date(params.get("date") as string);
    if (params.get("fromDate") || params.get("toDate")) {
      filter.date = {
        ...(params.get("fromDate") ? { $gte: new Date(params.get("fromDate") as string) } : {}),
        ...(params.get("toDate") ? { $lte: new Date(params.get("toDate") as string) } : {}),
      };
    }

    const sessions = await ChargingSessionModel.find(filter).sort({ date: -1, startTime: -1 }).lean();
    return NextResponse.json({ data: sessions });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Failed to fetch charging sessions." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectMongoDB();
    const body = await request.json();
    const session = await ChargingSessionModel.create(body);
    return NextResponse.json({ data: session }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Failed to create charging session." }, { status: 400 });
  }
}
