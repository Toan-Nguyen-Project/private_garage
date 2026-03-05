import db from "../db/db.js";
import { vehicles } from "../db/schema.js";
import { asc, desc, like, sql, eq } from "drizzle-orm";

/**
 * CREATE
 */
export async function createVehicle(data) {
  const [result] = await db
    .insert(vehicles)
    .values({
      ...data,
      licensePlate: data.licensePlate.trim().toUpperCase(),
      updatedAt: new Date(),
    })
    .returning();

  return result;
}

/**
 * LIST (pagination + search + sort)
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
    id: vehicles.id,
    licensePlate: vehicles.licensePlate,
    vehicleType: vehicles.vehicleType,
    unitName: vehicles.unitName,
    createdAt: vehicles.createdAt,
  };

  const orderColumn = sortableFields[sortField] || vehicles.createdAt;

  const orderBy = sortOrder === "asc" ? asc(orderColumn) : desc(orderColumn);

  let query = db
    .select()
    .from(vehicles)
    .orderBy(orderBy)
    .limit(pageSize)
    .offset(offset);

  if (keyword && keyword.trim() !== "") {
    query = query.where(like(vehicles.licensePlate, `%${keyword.trim()}%`));
  }

  const data = await query;

  let totalQuery = db.select({ count: sql`count(*)` }).from(vehicles);

  if (keyword && keyword.trim() !== "") {
    totalQuery = totalQuery.where(
      like(vehicles.licensePlate, `%${keyword.trim()}%`),
    );
  }

  const totalResult = await totalQuery;

  return {
    data,
    total: Number(totalResult[0].count),
    page,
    pageSize,
  };
}

/**
 * GET BY ID
 */
export async function getVehicleById(id) {
  const [result] = await db.select().from(vehicles).where(eq(vehicles.id, id));

  return result;
}

/**
 * UPDATE
 */
export async function updateVehicle(id, data) {
  const [result] = await db
    .update(vehicles)
    .set({
      ...data,
      licensePlate: data.licensePlate?.trim().toUpperCase(),
      updatedAt: new Date(),
    })
    .where(eq(vehicles.id, id))
    .returning();

  return result;
}

/**
 * DELETE
 */
export async function deleteVehicle(id) {
  const [result] = await db
    .delete(vehicles)
    .where(eq(vehicles.id, id))
    .returning();

  return result;
}

export async function getVehicles() {
  return await db.select().from(vehicles).orderBy(vehicles.licensePlate);
}
