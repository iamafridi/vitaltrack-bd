import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Hospital from "@/models/Hospital";

export async function GET(request: Request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const division = searchParams.get("division");
    const district = searchParams.get("district");

    let query: any = {};
    if (division) query.division = division;
    if (district) query.district = district;

    const hospitals = await Hospital.find(query).sort({ name: 1 });
    return NextResponse.json(hospitals);
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json({ error: "Failed to fetch hospitals" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();
    
    // In a real app, verify Firebase token here using firebase-admin
    
    const hospital = await Hospital.findOneAndUpdate(
      { id: body.id },
      { ...body, lastUpdated: new Date() },
      { upsert: true, new: true }
    );
    
    return NextResponse.json(hospital);
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json({ error: "Failed to update hospital" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });
    await Hospital.findOneAndDelete({ id });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}
