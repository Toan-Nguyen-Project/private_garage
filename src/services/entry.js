import db from "../db/db.js";
import { repairOrders } from "../db/schema.js";
import { REPAIR_STATUSES } from "../db/schema.js";

export async function createVehicleIntake(data) {
  const entryTime = data.entryTime ? new Date(data.entryTime) : new Date();

  const [result] = await db
    .insert(repairOrders)
    .values({
      vehicleId: data.vehicleId,

      entryTime: entryTime,

      status: "pending_intake",

      reason: data.reason,

      initialCondition: data.initialCondition,

      entryCommander: data.entryCommander.trim(),
      entryDeliverer: data.entryDeliverer.trim(),

      updatedAt: new Date(),
    })
    .returning();

  return {
    id: result.id,
  };
}
