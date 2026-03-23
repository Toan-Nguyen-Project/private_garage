import db from "../db/db.js";
import { units } from "../db/schema.js";
import { asc, desc, like, sql, eq } from "drizzle-orm";
import { vehicles } from "../db/schema.js";
/*
|--------------------------------------------------------------------------
| CREATE UNIT
|--------------------------------------------------------------------------
*/
export async function createUnit(data) {
  const [result] = await db
    .insert(units)
    .values({
      name: data.name,
    })
    .returning();

  return result;
}

/*
|--------------------------------------------------------------------------
| LIST UNITS
|--------------------------------------------------------------------------
*/
export async function listUnits({
  page = 1,
  pageSize = 10,
  sortField = "id",
  sortOrder = "desc",
  keyword = "",
} = {}) {
  const offset = (page - 1) * pageSize;

  const sortableFields = {
    id: units.id,
    name: units.name,
    createdAt: units.createdAt,
  };

  const orderColumn = sortableFields[sortField] || units.id;

  const orderBy = sortOrder === "asc" ? asc(orderColumn) : desc(orderColumn);

  const whereClause = keyword ? like(units.name, `%${keyword}%`) : undefined;

  const data = await db
    .select()
    .from(units)
    .where(whereClause)
    .orderBy(orderBy)
    .limit(pageSize)
    .offset(offset);

  const totalResult = await db
    .select({ count: sql`count(*)` })
    .from(units)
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
| GET UNIT BY ID
|--------------------------------------------------------------------------
*/
export async function getUnitById(id) {
  const [result] = await db.select().from(units).where(eq(units.id, id));

  return result;
}

/*
|--------------------------------------------------------------------------
| UPDATE UNIT
|--------------------------------------------------------------------------
*/
export async function updateUnit(id, data) {
  const [result] = await db
    .update(units)
    .set({
      name: data.name,
      updatedAt: new Date(),
    })
    .where(eq(units.id, id))
    .returning();

  return result;
}

/*
|--------------------------------------------------------------------------
| DELETE UNIT
|--------------------------------------------------------------------------
*/

export async function deleteUnit(id) {
  const used = await db.select().from(vehicles).where(eq(vehicles.unitId, id));

  if (used.length > 0) {
    throw new Error("Không thể xóa vì đơn vị đang có xe");
  }

  return await db.delete(units).where(eq(units.id, id));
}

/*
|--------------------------------------------------------------------------
| GET ALL UNITS (for dropdown)
|--------------------------------------------------------------------------
*/
export async function getUnits() {
  return await db
    .select({
      id: units.id,
      name: units.name,
    })
    .from(units)
    .orderBy(asc(units.name));
}
