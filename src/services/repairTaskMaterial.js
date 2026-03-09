import db from "../db/db.js";
import {
  repairTaskMaterials,
  materials,
  repairTasks,
  repairOrders,
} from "../db/schema";

import { and, eq, sql } from "drizzle-orm";

/* ===============================
ADD MATERIAL
================================ */
export async function addRepairTaskMaterial(data) {
  const repairTaskId = Number(data.repairTaskId);
  const materialId = Number(data.materialId);
  const quantity = Number(data.quantity);

  if (!repairTaskId || !materialId || !quantity || quantity <= 0) {
    throw new Error("Dữ liệu không hợp lệ");
  }

  /* lấy material */
  const [material] = await db
    .select()
    .from(materials)
    .where(eq(materials.id, materialId));

  if (!material) {
    throw new Error("Material not found");
  }

  /* check kho */
  if (material.quantity < quantity) {
    throw new Error("Không đủ phụ tùng trong kho");
  }

  /* trừ kho */
  await db
    .update(materials)
    .set({
      quantity: sql`${materials.quantity} - ${quantity}`,
    })
    .where(eq(materials.id, materialId));

  /* kiểm tra đã tồn tại trong task chưa */
  const [existing] = await db
    .select()
    .from(repairTaskMaterials)
    .where(
      and(
        eq(repairTaskMaterials.repairTaskId, repairTaskId),
        eq(repairTaskMaterials.materialId, materialId),
      ),
    );

  let result;

  if (existing) {
    /* cộng thêm số lượng */
    const [updated] = await db
      .update(repairTaskMaterials)
      .set({
        quantityUsed: existing.quantityUsed + quantity,
        quantityRequired: existing.quantityRequired + quantity,
      })
      .where(eq(repairTaskMaterials.id, existing.id))
      .returning();

    result = updated;
  } else {
    /* insert mới */
    const [inserted] = await db
      .insert(repairTaskMaterials)
      .values({
        repairTaskId,
        materialId,
        materialName: material.name,
        quantityRequired: quantity,
        quantityUsed: quantity,
        price: material.price,
      })
      .returning();

    result = inserted;
  }

  /* update repair status */
  const [task] = await db
    .select()
    .from(repairTasks)
    .where(eq(repairTasks.id, repairTaskId));

  if (task) {
    await db
      .update(repairOrders)
      .set({
        status: "waiting_parts",
      })
      .where(eq(repairOrders.id, task.repairOrderId));
  }

  return result;
}

/* ===============================
REMOVE MATERIAL
================================ */
export async function removeRepairTaskMaterial(id) {
  const materialRowId = Number(id);

  const [row] = await db
    .select()
    .from(repairTaskMaterials)
    .where(eq(repairTaskMaterials.id, materialRowId));

  if (!row) {
    throw new Error("Material record not found");
  }

  /* trả lại kho */
  await db
    .update(materials)
    .set({
      quantity: sql`${materials.quantity} + ${row.quantityUsed}`,
    })
    .where(eq(materials.id, row.materialId));

  /* xoá record */
  await db
    .delete(repairTaskMaterials)
    .where(eq(repairTaskMaterials.id, materialRowId));

  return true;
}

/* ===============================
LIST BY TASK
================================ */
export async function listRepairTaskMaterial({ repairTaskId }) {
  const taskId = Number(repairTaskId);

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
    .where(eq(repairTaskMaterials.repairTaskId, taskId));

  return rows;
}

/* ===============================
LIST ALL MATERIALS BY REPAIR
================================ */
export async function listRepairTaskMaterialsByRepair(repairOrderId) {
  const orderId = Number(repairOrderId);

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
    .where(eq(repairTasks.repairOrderId, orderId));

  return rows;
}
