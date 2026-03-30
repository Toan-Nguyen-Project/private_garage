import db from "../db/db.js";
import { vehicles, units, repairOrders } from "../db/schema.js";
import { asc, desc, like, sql, eq } from "drizzle-orm";

/*
|--------------------------------------------------------------------------
| CREATE VEHICLE
|--------------------------------------------------------------------------
*/
export async function createVehicle(data) {
  const [result] = await db
    .insert(vehicles)
    .values({
      licensePlate: data.licensePlate.trim().toUpperCase(),
      vehicleType: data.vehicleType,
      unitId: data.unitId,
    })
    .returning();

  return result;
}

/*
|--------------------------------------------------------------------------
| LIST VEHICLES
|--------------------------------------------------------------------------
*/
export async function listVehicles({
  page = 1,
  pageSize = 10,
  sortField = "createdAt",
  sortOrder = "desc",
  keyword = "",
} = {}) {
  const offset = (page - 1) * pageSize;

  const sortableFields = {
    licensePlate: vehicles.licensePlate,
    createdAt: vehicles.createdAt,
  };

  const orderColumn = sortableFields[sortField] || vehicles.createdAt;
  const orderBy = sortOrder === "asc" ? asc(orderColumn) : desc(orderColumn);

  const whereClause = keyword
    ? like(vehicles.licensePlate, `%${keyword}%`)
    : undefined;

  const data = await db
    .select({
      id: vehicles.id,
      licensePlate: vehicles.licensePlate,
      vehicleType: vehicles.vehicleType,
      unitId: vehicles.unitId,
      unitName: units.name,
      createdAt: vehicles.createdAt,
    })
    .from(vehicles)
    .leftJoin(units, eq(vehicles.unitId, units.id))
    .where(whereClause)
    .orderBy(orderBy)
    .limit(pageSize)
    .offset(offset);

  const totalResult = await db
    .select({ count: sql`count(*)` })
    .from(vehicles)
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
| GET VEHICLE BY ID
|--------------------------------------------------------------------------
*/
export async function getVehicleById(id) {
  const [result] = await db
    .select({
      id: vehicles.id,
      licensePlate: vehicles.licensePlate,
      vehicleType: vehicles.vehicleType,
      unitId: vehicles.unitId,
      unitName: units.name,
      createdAt: vehicles.createdAt,
    })
    .from(vehicles)
    .leftJoin(units, eq(vehicles.unitId, units.id))
    .where(eq(vehicles.id, id));

  return result;
}

/*
|--------------------------------------------------------------------------
| UPDATE VEHICLE
|--------------------------------------------------------------------------
*/
export async function updateVehicle(id, data) {
  const payload = {
    vehicleType: data.vehicleType,
    unitId: data.unitId,
    updatedAt: new Date(),
  };

  if (data.licensePlate) {
    payload.licensePlate = data.licensePlate.trim().toUpperCase();
  }

  const [result] = await db
    .update(vehicles)
    .set(payload)
    .where(eq(vehicles.id, id))
    .returning();

  return result;
}

/*
|--------------------------------------------------------------------------
| DELETE VEHICLE
|--------------------------------------------------------------------------
*/
export async function deleteVehicle(id) {
  const existingOrders = await db
    .select({ count: sql`count(*)` })
    .from(repairOrders)
    .where(eq(repairOrders.vehicleId, id));

  const count = Number(existingOrders[0].count);

  if (count > 0) {
    throw new Error(`Không thể xóa: Xe này đã có ${count} phiếu sửa chữa trong hệ thống.`);
  }

  const [result] = await db
    .delete(vehicles)
    .where(eq(vehicles.id, id))
    .returning();

  return result;
}

/*
|--------------------------------------------------------------------------
| SIMPLE LIST (for dropdown)
|--------------------------------------------------------------------------
*/
export async function getVehicles() {
  return await db
    .select({
      id: vehicles.id,
      licensePlate: vehicles.licensePlate,
      unitName: units.name,
    })
    .from(vehicles)
    .leftJoin(units, eq(vehicles.unitId, units.id))
    .orderBy(asc(vehicles.licensePlate));
}
