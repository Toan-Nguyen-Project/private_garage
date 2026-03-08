import db from "../db/db.js";
import { repairTaskMaterials, materials, repairTasks } from "../db/schema";
import { eq } from "drizzle-orm";

/* ===============================
ADD MATERIAL
================================ */
export async function addRepairTaskMaterial(data) {
  const { repairTaskId, materialId, quantity } = data;

  const [result] = await db
    .insert(repairTaskMaterials)
    .values({
      repairTaskId,
      materialId,
      quantity,
    })
    .returning();

  return result;
}

/* ===============================
REMOVE
================================ */
export async function removeRepairTaskMaterial(id) {
  await db.delete(repairTaskMaterials).where(eq(repairTaskMaterials.id, id));

  return true;
}

/* ===============================
LIST BY TASK
================================ */
export async function listRepairTaskMaterial({ repairTaskId }) {
  const rows = await db
    .select({
      id: repairTaskMaterials.id,

      repairTaskId: repairTaskMaterials.repairTaskId,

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

/* ===============================
LIST ALL MATERIALS BY REPAIR
🔥 FE dùng cái này
================================ */
export async function listRepairTaskMaterialsByRepair(repairOrderId) {
  const rows = await db
    .select({
      id: repairTaskMaterials.id,

      repairTaskId: repairTaskMaterials.repairTaskId,

      quantity: repairTaskMaterials.quantity,

      material: {
        id: materials.id,
        name: materials.name,
        unit: materials.unit,
      },
    })
    .from(repairTaskMaterials)
    .leftJoin(materials, eq(repairTaskMaterials.materialId, materials.id))
    .leftJoin(repairTasks, eq(repairTaskMaterials.repairTaskId, repairTasks.id))
    .where(eq(repairTasks.repairOrderId, repairOrderId));

  return rows;
}
