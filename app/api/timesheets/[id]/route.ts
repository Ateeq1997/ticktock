import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const entry = db.getById(id);
  if (!entry) return NextResponse.json({ success: false, message: "Not found" }, { status: 404 });

  return NextResponse.json({ success: true, data: entry, message: "OK" });
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();

  const errors: Record<string, string> = {};
  if (body.weekNumber && (body.weekNumber < 1 || body.weekNumber > 52)) {
    errors.weekNumber = "Week number must be between 1 and 52";
  }
  if (body.totalHours && (body.totalHours < 1 || body.totalHours > 80)) {
    errors.totalHours = "Total hours must be between 1 and 80";
  }
  if (body.projectName !== undefined && !body.projectName.trim()) {
    errors.projectName = "Project name is required";
  }

  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ success: false, message: "Validation failed", errors }, { status: 400 });
  }

  const updated = db.update(id, body);
  if (!updated) return NextResponse.json({ success: false, message: "Not found" }, { status: 404 });

  return NextResponse.json({ success: true, data: updated, message: "Timesheet updated successfully" });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const deleted = db.delete(id);
  if (!deleted) return NextResponse.json({ success: false, message: "Not found" }, { status: 404 });

  return NextResponse.json({ success: true, data: null, message: "Timesheet deleted successfully" });
}
