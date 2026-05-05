import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { CreateTimesheetPayload } from "@/types/timesheet";

export async function GET() {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const timesheets = db.getAll();
  return NextResponse.json({ success: true, data: timesheets, message: "Timesheets fetched successfully" });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const body: CreateTimesheetPayload = await req.json();

  // Validation
  const errors: Record<string, string> = {};
  if (!body.weekNumber || body.weekNumber < 1 || body.weekNumber > 52) {
    errors.weekNumber = "Week number must be between 1 and 52";
  }
  if (!body.startDate) errors.startDate = "Start date is required";
  if (!body.endDate) errors.endDate = "End date is required";
  if (!body.totalHours || body.totalHours < 1 || body.totalHours > 80) {
    errors.totalHours = "Total hours must be between 1 and 80";
  }
  if (!body.projectName?.trim()) errors.projectName = "Project name is required";
  if (!body.description?.trim()) errors.description = "Description is required";

  if (Object.keys(errors).length > 0) {
    return NextResponse.json(
      { success: false, message: "Validation failed", errors },
      { status: 400 }
    );
  }

  const entry = db.create(body);
  return NextResponse.json(
    { success: true, data: entry, message: "Timesheet created successfully" },
    { status: 201 }
  );
}
