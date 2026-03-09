import db from "../db/db.js";
import { repairTaskMaterials, materials, repairTasks } from "../db/schema";

import { eq } from "drizzle-orm";

/* ===============================
ADD MATERIAL
================================ */
export async function addRepairTaskMaterial(data) {
  const { repairTaskId, materialId, quantity } = data;

  // lấy material để snapshot name + price
  const [material] = await db
    .select()
    .from(materials)
    .where(eq(materials.id, materialId));

  if (!material) {
    throw new Error("Material not found");
  }

  const [result] = await db
    .insert(repairTaskMaterials)
    .values({
      repairTaskId,

      materialId,

      materialName: material.name,

      quantityRequired: quantity,

      quantityUsed: 0,

      price: material.price,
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

      name: repairTaskMaterials.materialName,

      quantityRequired: repairTaskMaterials.quantityRequired,

      quantityUsed: repairTaskMaterials.quantityUsed,

      price: repairTaskMaterials.price,
    })
    .from(repairTaskMaterials)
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

      name: repairTaskMaterials.materialName,

      quantityRequired: repairTaskMaterials.quantityRequired,

      quantityUsed: repairTaskMaterials.quantityUsed,

      price: repairTaskMaterials.price,
    })
    .from(repairTaskMaterials)
    .leftJoin(repairTasks, eq(repairTaskMaterials.repairTaskId, repairTasks.id))
    .where(eq(repairTasks.repairOrderId, repairOrderId));

  return rows;
}
