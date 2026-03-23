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
  return await db.transaction((tx) => {
    // 1. lấy request mới nhất
    const existing = tx
      .select()
      .from(repairRequiredMaterials)
      .where(
        and(
          eq(repairRequiredMaterials.repairOrderId, data.repairOrderId),
          eq(repairRequiredMaterials.materialId, data.materialId),
        ),
      )
      .orderBy(desc(repairRequiredMaterials.id))
      .get();

    // 2. chưa có → tạo mới
    if (!existing) {
      const result = tx
        .insert(repairRequiredMaterials)
        .values({
          repairOrderId: data.repairOrderId,
          materialId: data.materialId,
          requiredQuantity: data.requiredQuantity,
          note: data.note,
          status: "waiting",
        })
        .run();

      return {
        id: Number(result.lastInsertRowid),
        ...data,
        status: "waiting",
      };
    }

    // 3. nếu đã issued / cancelled → tạo mới
    if (["issued", "cancelled"].includes(existing.status)) {
      const result = tx
        .insert(repairRequiredMaterials)
        .values({
          repairOrderId: data.repairOrderId,
          materialId: data.materialId,
          requiredQuantity: data.requiredQuantity,
          note: data.note,
          status: "waiting",
        })
        .run();

      return {
        id: Number(result.lastInsertRowid),
        ...data,
        status: "waiting",
      };
    }

    // 4. chưa issued → cộng dồn
    const newQuantity = existing.requiredQuantity + data.requiredQuantity;

    tx.update(repairRequiredMaterials)
      .set({
        requiredQuantity: newQuantity,
        note: data.note,
      })
      .where(eq(repairRequiredMaterials.id, existing.id))
      .run();

    return {
      ...existing,
      requiredQuantity: newQuantity,
      note: data.note,
    };
  });
}

export async function updateRequiredMaterialStatus(id, newStatus) {
  const existing = await db
    .select()
    .from(repairRequiredMaterials)
    .where(eq(repairRequiredMaterials.id, id))
    .get();

  if (!existing) {
    throw new Error("Không tìm thấy vật tư yêu cầu");
  }

  /* =========================
     BLOCK LOGIC
  ========================= */

  if (existing.status === "issued") {
    throw new Error("Vật tư đã cấp đủ, không thể thay đổi trạng thái");
  }

  if (existing.status === "cancelled") {
    throw new Error("Yêu cầu đã bị huỷ, không thể thay đổi");
  }

  if (newStatus === "issued") {
    throw new Error("Không được tự chuyển sang 'Đã cấp'");
  }

  /* =========================
     VALIDATE FLOW
  ========================= */

  const allowedTransitions = {
    waiting: ["approved", "cancelled"],
    approved: ["waiting", "cancelled"],
  };

  const allowed = allowedTransitions[existing.status] || [];

  if (!allowed.includes(newStatus)) {
    throw new Error(
      `Không thể chuyển từ "${existing.status}" sang "${newStatus}"`,
    );
  }

  /* =========================
     UPDATE
  ========================= */

  const [result] = await db
    .update(repairRequiredMaterials)
    .set({
      status: newStatus,
      updatedAt: new Date(),
    })
    .where(eq(repairRequiredMaterials.id, id))
    .returning();

  return result;
}

export function removeRequiredMaterial(id) {
  return db
    .update(repairRequiredMaterials)
    .set({
      status: "cancelled",
    })
    .where(eq(repairRequiredMaterials.id, id))
    .run();
}

/*
|--------------------------------------------------------------------------
| MATERIALS USED
|--------------------------------------------------------------------------
*/

export function addMaterialUsed(data) {
  return db.transaction((tx) => {
    /* =========================
       1. FIND REQUIRED BY ID
    ========================= */

    const required = tx
      .select()
      .from(repairRequiredMaterials)
      .where(eq(repairRequiredMaterials.id, data.requiredMaterialId))
      .get();

    if (!required) {
      throw new Error("Yêu cầu vật tư không tồn tại");
    }

    /* =========================
       2. CHECK STATUS (QUAN TRỌNG)
    ========================= */

    if (required.status === "cancelled") {
      throw new Error("Yêu cầu đã bị huỷ");
    }

    if (required.status === "issued") {
      throw new Error("Yêu cầu đã cấp đủ");
    }

    // nếu có approval flow
    if (required.status === "waiting") {
      throw new Error("Yêu cầu chưa được duyệt");
    }

    const materialId = required.materialId;

    /* =========================
       3. CALCULATE CURRENT USED
    ========================= */

    const usedList = tx
      .select()
      .from(repairMaterials)
      .where(eq(repairMaterials.requiredMaterialId, required.id))
      .all();

    const currentUsed = usedList.reduce((sum, item) => sum + item.quantity, 0);

    if (currentUsed === required.requiredQuantity) {
      throw new Error("Đã xuất đủ, không thể xuất thêm");
    }

    /* =========================
       4. CHECK STOCK
    ========================= */

    // STOCK CALCULATION
    const stockResult = tx
      .select({
        stock: sql`
      COALESCE(SUM(
        CASE 
          WHEN type = 'import' THEN quantity
          WHEN type = 'used' THEN -quantity
          WHEN type = 'adjust' THEN quantity
          ELSE 0
        END
      ), 0)
    `,
      })
      .from(materialTransactions)
      .where(
        and(
          eq(materialTransactions.materialId, materialId),
          not(eq(materialTransactions.type, "rollback")), // ignore rollback
        ),
      )
      .get();

    const stock = Number(stockResult?.stock ?? 0);
    console.log("STOCK RAW:", stockResult);
    console.log("STOCK FINAL:", stock);
    if (data.quantity > stock) {
      throw new Error(`Không đủ tồn kho (còn ${stock}, cần ${data.quantity})`);
    }

    /* =========================
       5. CHECK REQUIRED LIMIT
    ========================= */

    if (currentUsed + data.quantity > required.requiredQuantity) {
      throw new Error(
        `Xuất vượt yêu cầu (đã dùng ${currentUsed}, yêu cầu ${required.requiredQuantity})`,
      );
    }

    /* =========================
       6. INSERT USED MATERIAL
    ========================= */

    const result = tx
      .insert(repairMaterials)
      .values({
        repairOrderId: required.repairOrderId, // lấy từ required
        materialId: materialId,
        requiredMaterialId: required.id,
        quantity: data.quantity,
        issuedBy: data.userId ?? null,
      })
      .run();

    const repairMaterialId = Number(result.lastInsertRowid);

    /* =========================
       7. INSERT TRANSACTION
    ========================= */

    tx.insert(materialTransactions)
      .values({
        materialId: materialId,
        type: "used",
        quantity: data.quantity,
        repairMaterialId,
        createdBy: data.userId ?? null,
      })
      .run();

    /* =========================
       8. UPDATE STATUS
    ========================= */

    const newUsed = currentUsed + data.quantity;

    if (newUsed === required.requiredQuantity) {
      tx.update(repairRequiredMaterials)
        .set({ status: "issued" })
        .where(eq(repairRequiredMaterials.id, required.id))
        .run();
    } else if (newUsed > 0 && required.status !== "approved") {
      tx.update(repairRequiredMaterials)
        .set({ status: "approved" })
        .where(eq(repairRequiredMaterials.id, required.id))
        .run();
    }

    /* =========================
       DONE
    ========================= */

    return {
      repairMaterialId,
      usedNow: data.quantity,
      totalUsed: newUsed,
      remaining: required.requiredQuantity - newUsed,
      stockLeft: stock - data.quantity,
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

    if (!rm) throw new Error("Không tìm thấy vật tư đã dùng");

    // 2. Xóa các transaction liên quan
    tx.delete(materialTransactions)
      .where(eq(materialTransactions.repairMaterialId, id))
      .run();

    // 3. Thêm transaction rollback để giữ log (không dùng repairMaterialId)
    tx.insert(materialTransactions)
      .values({
        materialId: rm.materialId,
        type: "rollback",
        quantity: rm.quantity,
        source: "rollback delete used material",
        createdBy: rm.issuedBy ?? null,
      })
      .run();

    // 4. Xóa row repairMaterial
    tx.delete(repairMaterials).where(eq(repairMaterials.id, id)).run();

    // 5. Cập nhật lại status của yêu cầu vật tư
    const required = tx
      .select()
      .from(repairRequiredMaterials)
      .where(eq(repairRequiredMaterials.id, rm.requiredMaterialId))
      .get();

    if (required) {
      // tính tổng đã dùng còn lại
      const usedList = tx
        .select()
        .from(repairMaterials)
        .where(eq(repairMaterials.requiredMaterialId, required.id))
        .all();

      const totalUsed = usedList.reduce((sum, item) => sum + item.quantity, 0);

      let newStatus = "waiting"; // mặc định chưa xuất
      if (totalUsed === 0) newStatus = "waiting";
      else if (totalUsed < required.requiredQuantity) newStatus = "approved";
      else if (totalUsed === required.requiredQuantity) newStatus = "issued";

      // chỉ update nếu status thay đổi
      if (required.status !== newStatus) {
        tx.update(repairRequiredMaterials)
          .set({ status: newStatus, updatedAt: new Date() })
          .where(eq(repairRequiredMaterials.id, required.id))
          .run();
      }
    }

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
