import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const providers = await prisma.provider.findMany({
    orderBy: { id: "asc" },
    include: {
      assignments: {
        orderBy: { createdAt: "desc" },
        include: {
          lead: {
            include: { service: { select: { name: true } } },
          },
        },
      },
    },
  });

  const result = providers.map((p) => ({
    id: p.id,
    name: p.name,
    monthlyQuota: p.monthlyQuota,
    leadsCount: p.leadsCount,
    remainingQuota: p.monthlyQuota - p.leadsCount,
    leads: p.assignments.map((a) => ({
      assignmentId: a.id,
      leadId: a.leadId,
      customerName: a.lead.name,
      phone: a.lead.phone,
      city: a.lead.city,
      service: a.lead.service.name,
      description: a.lead.description,
      createdAt: a.createdAt,
    })),
  }));

  return NextResponse.json(result);
}
