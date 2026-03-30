import db from "../db/db.js";

import {
  repairOrders,
  vehicles,
  units,
  repairTeamAssignments,
  repairTeamMembers,
  repairMaterials,
} from "../db/schema.js";

import { asc, desc, like, eq, sql, and, between, ne } from "drizzle-orm";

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

      repairReason: data.repairReason,

      initialCondition: data.initialCondition,

      receivedBy: data.receivedBy?.trim(),
      senderPerson: data.senderPerson?.trim(),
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
  status = null,
  unitId = null,
  startDate = null,
  endDate = null,
} = {}) {
  const offset = (page - 1) * pageSize;
  const filters = [];

  if (keyword) filters.push(like(vehicles.licensePlate, `%${keyword}%`));

  if (status) {
    if (status === "dashboard") {
      filters.push(ne(repairOrders.status, "returned"));
    } else {
      filters.push(eq(repairOrders.status, status));
    }
  }

  if (unitId) filters.push(eq(vehicles.unitId, Number(unitId)));

  if (startDate && endDate) {
    const targetField =
      status === "returned" ? repairOrders.exitTime : repairOrders.startTime;
    filters.push(between(targetField, new Date(startDate), new Date(endDate)));
  }

  const whereClause = filters.length > 0 ? and(...filters) : undefined;

  const data = await db
    .select({
      id: repairOrders.id,
      licensePlate: vehicles.licensePlate,
      vehicleType: vehicles.vehicleType,
      unitName: units.name,
      startTime: repairOrders.startTime,
      status: repairOrders.status,
      exitTime: repairOrders.exitTime,
      handoverPerson: repairOrders.handoverPerson,
      receiverPerson: repairOrders.receiverPerson,
      repairReason: repairOrders.repairReason,
      leaderName: sql`(
        SELECT ${repairTeamMembers.name}
        FROM ${repairTeamAssignments}
        JOIN ${repairTeamMembers} ON ${repairTeamAssignments.memberId} = ${repairTeamMembers.id}
        WHERE ${repairTeamAssignments.repairOrderId} = ${repairOrders.id} 
        AND ${repairTeamAssignments.isLeader} = 1
        LIMIT 1
      )`,
    })
    .from(repairOrders)
    .leftJoin(vehicles, eq(repairOrders.vehicleId, vehicles.id))
    .leftJoin(units, eq(vehicles.unitId, units.id))
    .where(whereClause)
    .orderBy(
      sortOrder === "asc"
        ? asc(repairOrders[sortField] || repairOrders.startTime)
        : desc(repairOrders[sortField] || repairOrders.startTime),
    )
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
      exitTime: repairOrders.exitTime,
      status: repairOrders.status,
      repairReason: repairOrders.repairReason,
      initialCondition: repairOrders.initialCondition,
      finalCondition: repairOrders.finalCondition,
      receivedBy: repairOrders.receivedBy,
      senderPerson: repairOrders.senderPerson,
      handoverPerson: repairOrders.handoverPerson,
      receiverPerson: repairOrders.receiverPerson,
      licensePlate: vehicles.licensePlate,
      vehicleType: vehicles.vehicleType,
      unitName: units.name,
      notes: repairOrders.notes,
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
    })
    .from(repairTeamAssignments)
    .leftJoin(
      repairTeamMembers,
      eq(repairTeamAssignments.memberId, repairTeamMembers.id),
    )
    .where(eq(repairTeamAssignments.repairOrderId, repairId));

  const materials = await db
    .select({
      id: repairMaterials.id,
      name: repairMaterials.name,
      quantity: repairMaterials.quantity,
      note: repairMaterials.note,
    })
    .from(repairMaterials)
    .where(eq(repairMaterials.repairOrderId, repairId));

  return {
    ...repair,
    teamMembers: teamMembers || [],
    materials: materials || [],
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
  const rId = Number(data.repairOrderId);
  const mId = Number(data.memberId);
  const isLeader = data.isLeader ? 1 : 0;

  const existing = await db
    .select()
    .from(repairTeamAssignments)
    .where(
      and(
        eq(repairTeamAssignments.repairOrderId, rId),
        eq(repairTeamAssignments.memberId, mId)
      )
    )
    .limit(1);

  if (existing.length > 0) {
    throw new Error("Thành viên này đã có trong tổ sửa chữa!");
  }

  return db.transaction((tx) => {
    if (isLeader === 1) {
      tx.update(repairTeamAssignments)
        .set({ isLeader: 0 })
        .where(eq(repairTeamAssignments.repairOrderId, rId))
        .run();
    }

    const results = tx
      .insert(repairTeamAssignments)
      .values({
        repairOrderId: rId,
        memberId: mId,
        isLeader: isLeader,
        workDescription: data.workDescription || null,
      })
      .returning()
      .get();

    return results;
  });
}

export async function removeTeamMember(id) {
  await db
    .delete(repairTeamAssignments)
    .where(eq(repairTeamAssignments.id, id));

  return true;
}

export async function updateMember(data) {
  try {
    const assignmentId = Number(data.id);
    const orderId = Number(data.repairOrderId);
    const isLeaderValue = data.isLeader ? 1 : 0;

    if (isLeaderValue === 1) {
      await db
        .update(repairTeamAssignments)
        .set({ isLeader: 0 })
        .where(eq(repairTeamAssignments.repairOrderId, orderId));
    }

    const results = await db
      .update(repairTeamAssignments)
      .set({
        isLeader: isLeaderValue,
        workDescription: data.workDescription || null,
      })
      .where(eq(repairTeamAssignments.id, assignmentId))
      .returning();

    if (!results || results.length === 0) {
      console.warn("Không tìm thấy bản ghi nào trong DB có ID =", assignmentId);
      return null;
    }

    return results[0];
  } catch (error) {
    throw error;
  }
}

/*
|--------------------------------------------------------------------------
| COMPLETE REPAIR
|--------------------------------------------------------------------------
*/

export async function updateHandover(id, data) {
  try {
    const result = await db
      .update(repairOrders)
      .set({
        exitTime: data.exitTime ? new Date(data.exitTime) : new Date(),
        handoverPerson: data.handoverPerson,
        receiverPerson: data.receiverPerson,
        finalCondition: data.finalCondition,
        notes: data.notes,
        status: "returned",
        updatedAt: new Date(),
      })
      .where(eq(repairOrders.id, Number(id)));

    return { ok: true, data: result };
  } catch (error) {
    return { ok: false, error: error.message };
  }
}

/*
|--------------------------------------------------------------------------
| UPDATE REPAIR STATUS
|--------------------------------------------------------------------------
*/

export async function updateRepairStatus(repairId, status) {
  await db
    .update(repairOrders)
    .set({ status })
    .where(eq(repairOrders.id, repairId));

  return true;
}

/* |--------------------------------------------------------------------------
| REPAIR MATERIALS (Bổ sung thêm)
|--------------------------------------------------------------------------
*/

export async function addMaterial(data) {
  const [result] = await db
    .insert(repairMaterials)
    .values({
      repairOrderId: data.repairOrderId,
      name: data.name,
      quantity: data.quantity,
      note: data.note,
    })
    .returning();
  return result;
}

export async function updateMaterial(id, data) {
  const [result] = await db
    .update(repairMaterials)
    .set({
      name: data.name,
      quantity: data.quantity,
      note: data.note,
    })
    .where(eq(repairMaterials.id, id))
    .returning();
  return result;
}

export async function removeMaterial(id) {
  await db.delete(repairMaterials).where(eq(repairMaterials.id, id));
  return true;
}
