import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Hospital from "@/models/Hospital";

export async function GET(request: Request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q");
    const dept = searchParams.get("dept");
    const hospitalId = searchParams.get("hospitalId");

    // If searching within a specific hospital
    if (hospitalId) {
      const hospital = await Hospital.findOne({ id: hospitalId });
      if (!hospital) return NextResponse.json({ error: "Hospital not found" }, { status: 404 });
      
      let doctors = hospital.doctors;
      if (query) {
        doctors = doctors.filter((d: any) => d.name.toLowerCase().includes(query.toLowerCase()));
      }
      if (dept) {
        doctors = doctors.filter((d: any) => d.department === dept);
      }
      return NextResponse.json(doctors);
    }

    // Global doctor search using aggregation
    let matchQuery: any = {};
    if (query) {
      matchQuery["doctors.name"] = { $regex: query, $options: "i" };
    }
    if (dept) {
      matchQuery["doctors.department"] = dept;
    }

    const results = await Hospital.aggregate([
      { $unwind: "$doctors" },
      { $match: matchQuery },
      { 
        $project: { 
          _id: 0,
          hospitalName: "$name", 
          hospitalId: "$id", 
          doctor: "$doctors" 
        } 
      }
    ]);

    return NextResponse.json(results);
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json({ error: "Failed to fetch doctors" }, { status: 500 });
  }
}
