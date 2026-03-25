import { sql } from "drizzle-orm";
import db from "../db/db.js";
import { repairOrders } from "../db/schema.js";

export async function getDashboardStats() {
  try {
    const inWorkshopResult = await db
      .select({ count: sql`count(*)` })
      .from(repairOrders)
      .where(sql`${repairOrders.status} != 'returned'`);

    const statusCounts = await db
      .select({
        status: repairOrders.status,
        count: sql`count(*)`,
      })
      .from(repairOrders)
      .groupBy(repairOrders.status);

    const statsMap = {
      total: Number(inWorkshopResult[0]?.count || 0),
      repairing: 0,
      waiting: 0,
      completed: 0,
    };

    statusCounts.forEach((item) => {
      const count = Number(item.count);
      switch (item.status) {
        case "repairing":
        case "maintenancing":
          statsMap.repairing += count;
          break;
        case "waiting_parts":
          statsMap.waiting += count;
          break;
        case "completed":
          statsMap.completed += count;
          break;
      }
    });

    return statsMap;
  } catch (error) {
    return { ok: false, error: error.message };
  }
}
