import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { emitLeadUpdate } from "@/lib/events";
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { idempotencyKey, action } = body as { idempotencyKey?: string; action?: string; };
    if (!idempotencyKey || typeof idempotencyKey !== "string")
      return NextResponse.json({ error: "idempotencyKey is required" }, { status: 400 });
    if (action !== "reset-quota")
      return NextResponse.json({ error: "Unknown action. Supported: reset-quota" }, { status: 400 });
    const existing = await prisma.webhookEvent.findUnique({ where: { id: idempotencyKey } });
    if (existing)
      return NextResponse.json({ success: true, idempotent: true, message: "Already processed. No changes made." }, { status: 200 });
    await prisma.$transaction(async (tx) => {
      await tx.webhookEvent.create({ data: { id: idempotencyKey, action } });
      await tx.leadAssignment.deleteMany({});
      await tx.lead.deleteMany({});
      await tx.allocationState.updateMany({ data: { lastIndex: -1 } });
      await tx.provider.updateMany({ data: { monthlyQuota: 10, leadsCount: 0 } });
    });
    emitLeadUpdate();
    return NextResponse.json({ success: true, idempotent: false, message: "Provider quotas reset to 10. All leads cleared." });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
