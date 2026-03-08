import db from "../db/db.js";
import { repairTaskMaterials, materials } from "../db/schema";
import { eq } from "drizzle-orm";

export async function addRepairTaskMaterial(data) {
  const { repairTaskId, materialId, quantity } = data;

  const result = await db
    .insert(repairTaskMaterials)
    .values({
      repairTaskId,
      materialId,
      quantity,
    })
    .returning();

  return result[0];
}

export async function removeRepairTaskMaterial(id) {
  await db.delete(repairTaskMaterials).where(eq(repairTaskMaterials.id, id));

  return true;
}

export async function listRepairTaskMaterial({ repairTaskId }) {
  const rows = await db
    .select({
      id: repairTaskMaterials.id,
      quantity: repairTaskMaterials.quantity,

      material: {
        id: materials.id,
        name: materials.name,
        unit: materials.unit,
      },
    })
    .from(repairTaskMaterials)
    .leftJoin(materials, eq(repairTaskMaterials.materialId, materials.id))
    .where(eq(repairTaskMaterials.repairTaskId, repairTaskId));

  return rows;
}
