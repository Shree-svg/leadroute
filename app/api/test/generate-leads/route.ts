import { NextRequest, NextResponse } from "next/server";
import { adminDenied, isAdminAuthorized, rateLimited, tooManyRequests } from "@/lib/security";
import { prisma } from "@/lib/prisma";
import { assignLeadToProviders } from "@/lib/allocation";
import { emitLeadUpdate } from "@/lib/events";

const CITIES = ["Mumbai", "Delhi", "Bangalore", "Chennai", "Hyderabad"];
const NAMES = ["Alice", "Bob", "Carol", "Dave", "Eve", "Frank", "Grace", "Heidi", "Ivan", "Judy"];

/**
 * POST /api/test/generate-leads
 * Generates 10 leads simultaneously to test concurrency handling.
 */
export async function POST(req: NextRequest) {
  // Test-data generator: admin only, never public in production.
  if (!isAdminAuthorized(req)) return adminDenied();
  if (rateLimited(req, "gen-leads", 10, 60_000)) return tooManyRequests();
  try {
    const services = await prisma.service.findMany({ select: { id: true } });
    if (services.length === 0) {
      return NextResponse.json({ error: "No services found. Run seed first." }, { status: 500 });
    }

    const tasks = Array.from({ length: 10 }, (_, i) => {
      const service = services[i % services.length];
      // Use a unique phone per request to avoid duplicate constraint
      const phone = `TEST${Date.now()}${i}${Math.floor(Math.random() * 9999)}`;
      return async () => {
        const lead = await prisma.lead.create({
          data: {
            name: NAMES[i % NAMES.length],
            phone,
            city: CITIES[i % CITIES.length],
            description: `Auto-generated test lead #${i + 1}`,
            serviceId: service.id,
          },
        });
        await assignLeadToProviders(lead.id, service.id);
        return lead.id;
      };
    });

    // Fire all 10 concurrently
    const results = await Promise.allSettled(tasks.map((t) => t()));

    emitLeadUpdate();

    const succeeded = results.filter((r) => r.status === "fulfilled").length;
    const failed = results.filter((r) => r.status === "rejected").length;

    return NextResponse.json({ succeeded, failed });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
