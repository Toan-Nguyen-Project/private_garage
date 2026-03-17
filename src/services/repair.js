import db from "../db/db.js";

import {
  repairOrders,
  vehicles,
  units,
  repairTeamAssignments,
  repairTeamMembers,
  repairMaterials,
  repairRequiredMaterials,
  materials,
  repairStatusHistory,
  users,
  materialTransactions,
} from "../db/schema.js";

import { asc, desc, like, eq, sql, and } from "drizzle-orm";

/*
|--------------------------------------------------------------------------
| CREATE VEHICLE INTAKE
|--------------------------------------------------------------------------
*/
export async function createVehicleIntake(data) {
  const [result] = await db
    .insert(repairOrders)
    .values({
      vehicleId: data.vehicleId,

      startTime: data.startTime ? new Date(data.startTime) : new Date(),

      // status: "pending",

      repairReason: data.repairReason,

      initialCondition: data.initialCondition,

      receivedBy: data.receivedBy?.trim(),
      deliveredBy: data.deliveredBy?.trim(),
    })
    .returning();

  return { id: result.id };
}

/*
|--------------------------------------------------------------------------
| LIST REPAIR ORDERS
|--------------------------------------------------------------------------
*/
export async function listRepairOrders({
  page = 1,
  pageSize = 10,
  sortField = "startTime",
  sortOrder = "desc",
  keyword = "",
} = {}) {
  const offset = (page - 1) * pageSize;

  const sortableFields = {
    id: repairOrders.id,
    startTime: repairOrders.startTime,
    status: repairOrders.status,
    createdAt: repairOrders.createdAt,
  };

  const orderColumn = sortableFields[sortField] || repairOrders.startTime;

  const orderBy = sortOrder === "asc" ? asc(orderColumn) : desc(orderColumn);

  const whereClause = keyword
    ? like(vehicles.licensePlate, `%${keyword}%`)
    : undefined;

  const data = await db
    .select({
      id: repairOrders.id,

      licensePlate: vehicles.licensePlate,
      vehicleType: vehicles.vehicleType,

      unitName: units.name,

      startTime: repairOrders.startTime,

      status: repairOrders.status,

      repairReason: repairOrders.repairReason,
    })
    .from(repairOrders)
    .leftJoin(vehicles, eq(repairOrders.vehicleId, vehicles.id))
    .leftJoin(units, eq(vehicles.unitId, units.id))
    .where(whereClause)
    .orderBy(orderBy)
    .limit(pageSize)
    .offset(offset);

  const totalResult = await db
    .select({ count: sql`count(*)` })
    .from(repairOrders)
    .leftJoin(vehicles, eq(repairOrders.vehicleId, vehicles.id))
    .where(whereClause);

  return {
    data,
    total: Number(totalResult[0].count),
    page,
    pageSize,
  };
}

/*
|--------------------------------------------------------------------------
| GET REPAIR DETAIL
|--------------------------------------------------------------------------
*/
export async function getRepairDetail(id) {
  const repairId = Number(id);

  const [repair] = await db
    .select({
      id: repairOrders.id,

      startTime: repairOrders.startTime,
      finishTime: repairOrders.finishTime,
      exitTime: repairOrders.exitTime,

      status: repairOrders.status,

      repairReason: repairOrders.repairReason,

      initialCondition: repairOrders.initialCondition,
      finalCondition: repairOrders.finalCondition,

      receivedBy: repairOrders.receivedBy,
      deliveredBy: repairOrders.deliveredBy,

      handoverPerson: repairOrders.handoverPerson,
      receiverPerson: repairOrders.receiverPerson,

      licensePlate: vehicles.licensePlate,
      vehicleType: vehicles.vehicleType,

      unitName: units.name,
    })
    .from(repairOrders)
    .leftJoin(vehicles, eq(repairOrders.vehicleId, vehicles.id))
    .leftJoin(units, eq(vehicles.unitId, units.id))
    .where(eq(repairOrders.id, repairId));

  if (!repair) {
    throw new Error("Repair order not found");
  }

  const teamMembers = await db
    .select({
      id: repairTeamAssignments.id,

      memberId: repairTeamMembers.id,

      name: repairTeamMembers.name,
      rank: repairTeamMembers.rank,
      position: repairTeamMembers.position,

      isLeader: repairTeamAssignments.isLeader,

      workDescription: repairTeamAssignments.workDescription,

      workStart: repairTeamAssignments.workStart,
      workEnd: repairTeamAssignments.workEnd,

      technicalNote: repairTeamAssignments.technicalNote,
    })
    .from(repairTeamAssignments)
    .leftJoin(
      repairTeamMembers,
      eq(repairTeamAssignments.memberId, repairTeamMembers.id),
    )
    .where(eq(repairTeamAssignments.repairOrderId, repairId));

  const requiredMaterials = await db
    .select({
      id: repairRequiredMaterials.id,

      materialId: materials.id,

      name: materials.name,

      requiredQuantity: repairRequiredMaterials.requiredQuantity,

      status: repairRequiredMaterials.status,

      note: repairRequiredMaterials.note,
    })
    .from(repairRequiredMaterials)
    .leftJoin(materials, eq(repairRequiredMaterials.materialId, materials.id))
    .where(eq(repairRequiredMaterials.repairOrderId, repairId));

  const usedMaterials = await db
    .select({
      id: repairMaterials.id,

      materialId: materials.id,

      name: materials.name,

      quantity: repairMaterials.quantity,

      price: repairMaterials.price,
    })
    .from(repairMaterials)
    .leftJoin(materials, eq(repairMaterials.materialId, materials.id))
    .where(eq(repairMaterials.repairOrderId, repairId));

  return {
    ...repair,
    teamMembers,
    requiredMaterials,
    usedMaterials,
  };
}

/*
|--------------------------------------------------------------------------
| TEAM MEMBERS
|--------------------------------------------------------------------------
*/

export async function listTeamMembers() {
  return await db
    .select()
    .from(repairTeamMembers)
    .orderBy(asc(repairTeamMembers.name));
}

export async function assignTeamMember(data) {
  const [result] = await db
    .insert(repairTeamAssignments)
    .values({
      repairOrderId: data.repairOrderId,

      memberId: data.memberId,

      isLeader: data.isLeader || false,

      workDescription: data.workDescription,

      workStart: data.workStart ? new Date(data.workStart) : null,
    })
    .returning();

  return result;
}

export async function removeTeamMember(id) {
  await db
    .delete(repairTeamAssignments)
    .where(eq(repairTeamAssignments.id, id));

  return true;
}

export async function updateMember(data) {
  const [result] = await db
    .update(repairTeamAssignments)
    .set({
      isLeader: data.isLeader ?? false,

      workDescription: data.workDescription ?? null,

      workStart: data.workStart ? new Date(data.workStart) : null,

      workEnd: data.workEnd ? new Date(data.workEnd) : null,

      technicalNote: data.technicalNote ?? null,
    })
    .where(eq(repairTeamAssignments.id, data.id))
    .returning();

  return result;
}

/*
|--------------------------------------------------------------------------
| MATERIALS
|--------------------------------------------------------------------------
*/

export async function listMaterials() {
  return await db.select().from(materials).orderBy(asc(materials.name));
}

/*
|--------------------------------------------------------------------------
| REQUIRED MATERIALS
|--------------------------------------------------------------------------
*/

export async function addRequiredMaterial(data) {
  const [result] = await db
    .insert(repairRequiredMaterials)
    .values({
      repairOrderId: data.repairOrderId,

      materialId: data.materialId,

      requiredQuantity: data.requiredQuantity,

      note: data.note,
    })
    .returning();

  return result;
}

export async function updateRequiredMaterialStatus(id, status) {
  const [result] = await db
    .update(repairRequiredMaterials)
    .set({
      status: status,
      updatedAt: new Date(),
    })
    .where(eq(repairRequiredMaterials.id, id))
    .returning();

  return result;
}

export async function removeRequiredMaterial(id) {
  await db
    .delete(repairRequiredMaterials)
    .where(eq(repairRequiredMaterials.id, id));

  return true;
}

/*
|--------------------------------------------------------------------------
| MATERIALS USED
|--------------------------------------------------------------------------
*/

export function addMaterialUsed(data) {
  return db.transaction((tx) => {
    console.log("bat dau transaction");

    /* =========================
       FIND REQUIRED MATERIAL
    ========================= */

    const required = tx
      .select()
      .from(repairRequiredMaterials)
      .where(
        and(
          eq(repairRequiredMaterials.repairOrderId, data.repairOrderId),
          eq(repairRequiredMaterials.materialId, data.materialId),
        ),
      )
      .get();

    if (!required) {
      throw new Error("Vật tư này chưa được yêu cầu");
    }

    /* =========================
       FIND EXISTING USED
    ========================= */

    const existing = tx
      .select()
      .from(repairMaterials)
      .where(eq(repairMaterials.requiredMaterialId, required.id))
      .get();

    const currentUsed = existing ? existing.quantity : 0;

    /* =========================
       CHECK LIMIT
    ========================= */

    if (currentUsed + data.quantity > required.requiredQuantity) {
      throw new Error("Xuất vượt quá số lượng yêu cầu");
    }

    /* =========================
       UPSERT USED MATERIAL
    ========================= */

    let repairMaterialId;

    if (existing) {
      // 👉 GỘP quantity
      tx.update(repairMaterials)
        .set({
          quantity: currentUsed + data.quantity,
        })
        .where(eq(repairMaterials.id, existing.id))
        .run();

      repairMaterialId = existing.id;
    } else {
      // 👉 TẠO MỚI
      const result = tx
        .insert(repairMaterials)
        .values({
          repairOrderId: data.repairOrderId,
          materialId: data.materialId,
          requiredMaterialId: required.id,
          quantity: data.quantity,
          issuedBy: data.userId ?? null,
        })
        .run();

      repairMaterialId = Number(result.lastInsertRowid);
    }

    /* =========================
       INSERT TRANSACTION (LOG)
    ========================= */

    tx.insert(materialTransactions)
      .values({
        materialId: data.materialId,
        type: "used",
        quantity: data.quantity, // luôn log phần mới
        repairMaterialId,
        createdBy: data.userId ?? null,
      })
      .run();

    console.log("đã thêm vật tư");

    return {
      id: repairMaterialId,
      quantity: existing ? currentUsed + data.quantity : data.quantity,
    };
  });
}

export function removeUsedMaterial(id) {
  return db.transaction((tx) => {
    // 1. Lấy repair material
    const rm = tx
      .select()
      .from(repairMaterials)
      .where(eq(repairMaterials.id, id))
      .get();

    if (!rm) throw new Error("Không tìm thấy vật tư");

    tx.delete(materialTransactions)
      .where(eq(materialTransactions.repairMaterialId, id))
      .run();

    tx.insert(materialTransactions)
      .values({
        materialId: rm.materialId,
        type: "adjust",
        quantity: rm.quantity,
        source: "rollback delete used material",
      })
      .run();

    tx.delete(repairMaterials).where(eq(repairMaterials.id, id)).run();

    return true;
  });
}

/*
|--------------------------------------------------------------------------
| COMPLETE REPAIR
|--------------------------------------------------------------------------
*/

export async function completeRepair(id, payload) {
  const [result] = await db
    .update(repairOrders)
    .set({
      status: "completed",

      finishTime: payload.finishTime
        ? new Date(payload.finishTime)
        : new Date(),

      exitTime: payload.exitTime ? new Date(payload.exitTime) : new Date(),

      finalCondition: payload.finalCondition,

      handoverPerson: payload.handoverPerson,

      receiverPerson: payload.receiverPerson,
    })
    .where(eq(repairOrders.id, id))
    .returning();

  return result;
}

/*
|--------------------------------------------------------------------------
| UPDATE REPAIR STATUS
|--------------------------------------------------------------------------
*/

export async function updateRepairStatus(repairId, status, note, userId) {
  await db
    .update(repairOrders)
    .set({
      status: status,
    })
    .where(eq(repairOrders.id, repairId));

  await db.insert(repairStatusHistory).values({
    repairOrderId: repairId,

    status: status,

    changedBy: userId,

    note: note,
  });

  return true;
}

export async function getHistory(repairOrderId) {
  const rows = await db
    .select({
      id: repairStatusHistory.id,
      status: repairStatusHistory.status,
      note: repairStatusHistory.note,
      changedBy: repairStatusHistory.changedBy,
      createdAt: repairStatusHistory.createdAt,
      changedByName: users.fullName,
    })
    .from(repairStatusHistory)
    .leftJoin(users, eq(users.id, repairStatusHistory.changedBy))
    .where(eq(repairStatusHistory.repairOrderId, repairOrderId))
    .orderBy(desc(repairStatusHistory.createdAt));

  return rows;
}
