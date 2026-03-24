import db from "../db/db.js";

import {
  repairOrders,
  vehicles,
  units,
  repairTeamAssignments,
  repairTeamMembers,
  repairMaterials,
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

      repairReason: data.repairReason,

      initialCondition: data.initialCondition,

      receivedBy: data.receivedBy?.trim(),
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

  if (isLeader === 1) {
    // Chạy tuần tự thay vì bọc transaction
    await db
      .update(repairTeamAssignments)
      .set({ isLeader: 0 })
      .where(eq(repairTeamAssignments.repairOrderId, rId));
  }

  const results = await db
    .insert(repairTeamAssignments)
    .values({
      repairOrderId: rId,
      memberId: mId,
      isLeader: isLeader,
      workDescription: data.workDescription || null,
    })
    .returning();

  return results[0];
}

export async function removeTeamMember(id) {
  await db
    .delete(repairTeamAssignments)
    .where(eq(repairTeamAssignments.id, id));

  return true;
}

export async function updateMember(data) {
  try {
    // 1. Ép kiểu cực kỳ cẩn thận
    const assignmentId = Number(data.id);
    const orderId = Number(data.repairOrderId);
    const isLeaderValue = data.isLeader ? 1 : 0;

    console.log("Đang cập nhật assignment ID:", assignmentId);

    // 2. Xử lý Leader (Chạy tuần tự thay vì bọc Transaction)
    if (isLeaderValue === 1) {
      await db
        .update(repairTeamAssignments)
        .set({ isLeader: 0 })
        .where(eq(repairTeamAssignments.repairOrderId, orderId));
    }

    // 3. Thực hiện cập nhật chính
    const results = await db
      .update(repairTeamAssignments)
      .set({
        isLeader: isLeaderValue,
        workDescription: data.workDescription || null,
      })
      .where(eq(repairTeamAssignments.id, assignmentId))
      .returning();

    // 4. Kiểm tra kết quả trả về
    if (!results || results.length === 0) {
      console.warn("Không tìm thấy bản ghi nào trong DB có ID =", assignmentId);
      return null;
    }

    console.log("Cập nhật thành công bản ghi:", results[0]);
    return results[0];
  } catch (error) {
    console.error("Lỗi thực thi Update:", error);
    throw error;
  }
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
