/**
 * Lead distribution logic.
 *
 * Rules:
 *   Service 1 → mandatory: [1]        pool: [2,3,4]     total 3
 *   Service 2 → mandatory: [5]        pool: [6,7,8]     total 3
 *   Service 3 → mandatory: [1,4]      pool: [2,3,5,6,7,8] total 3
 *
 * Fair allocation: persistent round-robin across the FULL pool (skipping
 * providers over quota). The pointer (`lastIndex`) always advances through
 * the full pool so no provider is permanently starved when quotas reset.
 *
 * Concurrency safety: the AllocationState row is locked with SELECT FOR UPDATE
 * inside a Serializable transaction so concurrent requests serialize cleanly.
 */

import { prisma } from "./prisma";

// Provider numbers (1-based, matching seed data names "Provider N")
const MANDATORY: Record<number, number[]> = {
  1: [1],
  2: [5],
  3: [1, 4],
};

// Ordered pool — the round-robin rotates through this fixed order
const POOL: Record<number, number[]> = {
  1: [2, 3, 4],
  2: [6, 7, 8],
  3: [2, 3, 5, 6, 7, 8],
};

export async function assignLeadToProviders(
  leadId: number,
  serviceId: number
): Promise<number[]> {
  return prisma.$transaction(
    async (tx) => {
      // Lock the allocation state row so concurrent transactions queue up here.
      await tx.$executeRaw`
        SELECT id FROM "AllocationState"
        WHERE "serviceId" = ${serviceId}
        FOR UPDATE
      `;

      // Fetch fresh provider data (inside transaction to see latest counts)
      const allProviders = await tx.provider.findMany({
        select: { id: true, name: true, monthlyQuota: true, leadsCount: true },
      });

      // Build a map: provider_number → provider_row
      const byNumber = new Map<number, (typeof allProviders)[0]>();
      for (const p of allProviders) {
        const num = parseInt(p.name.replace("Provider ", ""), 10);
        byNumber.set(num, p);
      }

      const hasQuota = (num: number) => {
        const p = byNumber.get(num);
        return !!p && p.leadsCount < p.monthlyQuota;
      };

      // ── Step 1: assign mandatory providers ──────────────────────────────────
      const assigned: number[] = []; // DB ids
      const assignedNums = new Set<number>(); // provider numbers already picked

      for (const num of MANDATORY[serviceId] ?? []) {
        if (hasQuota(num)) {
          assigned.push(byNumber.get(num)!.id);
          assignedNums.add(num);
        }
        // Mandatory provider over quota → leave slot to be filled from pool
      }

      // ── Step 2: fair round-robin from the full pool ─────────────────────────
      const fullPool = POOL[serviceId] ?? [];
      const state = await tx.allocationState.findUniqueOrThrow({
        where: { serviceId },
      });

      const slotsNeeded = 3 - assigned.length;
      let idx = state.lastIndex; // last position visited in fullPool
      let picked = 0;
      let attempts = 0;

      // Scan through the full pool (at most once) to find eligible providers
      while (picked < slotsNeeded && attempts < fullPool.length) {
        idx = (idx + 1) % fullPool.length;
        const num = fullPool[idx];
        if (!assignedNums.has(num) && hasQuota(num)) {
          assigned.push(byNumber.get(num)!.id);
          assignedNums.add(num);
          picked++;
        }
        attempts++;
      }

      // Persist the updated round-robin position (relative to the full pool)
      await tx.allocationState.update({
        where: { serviceId },
        data: { lastIndex: fullPool.length > 0 ? idx : -1 },
      });

      // ── Step 3: write assignment records and update lead counts ─────────────
      for (const providerId of assigned) {
        await tx.leadAssignment.create({ data: { leadId, providerId } });
        await tx.provider.update({
          where: { id: providerId },
          data: { leadsCount: { increment: 1 } },
        });
      }

      return assigned;
    },
    { isolationLevel: "Serializable" }
  );
}
