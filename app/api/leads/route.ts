import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { assignLeadToProviders } from "@/lib/allocation";
import { emitLeadUpdate } from "@/lib/events";
import { z } from "zod";

const schema = z.object({
  name: z.string().min(1),
  phone: z.string().min(1),
  city: z.string().min(1),
  serviceId: z.coerce.number().int().min(1),
  description: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = schema.parse(body);

    // Check service exists
    const service = await prisma.service.findUnique({
      where: { id: data.serviceId },
    });
    if (!service) {
      return NextResponse.json({ error: "Invalid service" }, { status: 400 });
    }

    // Create lead — the unique constraint [phone, serviceId] enforces no duplicates
    let lead;
    try {
      lead = await prisma.lead.create({
        data: {
          name: data.name,
          phone: data.phone,
          city: data.city,
          description: data.description,
          serviceId: data.serviceId,
        },
      });
    } catch (err: unknown) {
      const e = err as { code?: string };
      if (e?.code === "P2002") {
        return NextResponse.json(
          {
            error:
              "A lead for this phone number and service already exists. Duplicate leads are not allowed.",
          },
          { status: 409 }
        );
      }
      throw err;
    }

    // Assign providers
    const assignedIds = await assignLeadToProviders(lead.id, data.serviceId);

    // Notify connected dashboards
    emitLeadUpdate();

    return NextResponse.json(
      { leadId: lead.id, assignedProviders: assignedIds },
      { status: 201 }
    );
  } catch (err: unknown) {
    const e = err as { issues?: unknown[] };
    if (e?.issues) {
      return NextResponse.json({ error: "Invalid input", details: e.issues }, { status: 400 });
    }
    console.error(err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
