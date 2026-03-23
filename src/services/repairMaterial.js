import db from "../db/db.js";
import { repairMaterials } from "../db/schema.js";
import { eq } from "drizzle-orm";

export async function addRepairMaterials(repairOrderId, materials) {
  if (!Array.isArray(materials)) {
    throw new Error("Danh sách vật tư không hợp lệ");
  }

  const values = materials.map((m) => {
    if (!m.name || !m.quantity || m.quantity <= 0) {
      throw new Error("Vật tư không hợp lệ");
    }

    return {
      repairOrderId,
      name: m.name,
      quantity: m.quantity,
      note: m.note ?? null,
    };
  });

  return await db.insert(repairMaterials).values(values);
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
