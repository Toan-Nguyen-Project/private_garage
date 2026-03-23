import db from "../db/db.js";
import { repairMaterials } from "../db/schema.js";
import { eq } from "drizzle-orm";

export async function addRepairMaterials(repairOrderId, payload) {
  const result = db.transaction((tx) => {
    const [material] = tx
      .insert(repairMaterials)
      .values({
        repairOrderId,
        name: payload.name,
        quantity: payload.quantity,
        note: payload.note || null,
      })
      .returning(); // trả về object mới thêm
    return material;
  });

  return result;
}

export async function getMaterialsByRepairOrder(repairOrderId) {
  return await db.query.repairMaterials.findMany({
    where: (m, { eq }) => eq(m.repairOrderId, repairOrderId),
  });
}

export async function removeRepairMaterial(id) {
  return await db.delete(repairMaterials).where(eq(repairMaterials.id, id));
}

export async function updateRepairMaterial(id, data) {
  return await db
    .update(repairMaterials)
    .set({
      name: data.name,
      quantity: data.quantity,
      note: data.note,
    })
    .where(eq(repairMaterials.id, id));
}
