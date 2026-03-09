import db from "../db/db.js";
import { materials } from "../db/schema.js";
import { asc, desc, like, sql, eq, and } from "drizzle-orm";

/*
|--------------------------------------------------------------------------
| CREATE MATERIAL
|--------------------------------------------------------------------------
*/
export async function createMaterial(data) {
  const [result] = await db
    .insert(materials)
    .values({
      ...data,
      isActive: true,
    })
    .returning();

  return result;
}

/*
|--------------------------------------------------------------------------
| LIST MATERIALS
|--------------------------------------------------------------------------
*/
export async function listMaterials({
  page = 1,
  pageSize = 10,
  sortField = "id",
  sortOrder = "desc",
  keyword = "",
} = {}) {
  const offset = (page - 1) * pageSize;

  // tránh SQL injection
  const sortableFields = {
    id: materials.id,
    name: materials.name,
    quantity: materials.quantity,
    price: materials.price,
    createdAt: materials.createdAt,
  };

  const orderColumn = sortableFields[sortField] || materials.id;

  const orderBy = sortOrder === "asc" ? asc(orderColumn) : desc(orderColumn);

  const whereClause = and(
    eq(materials.isActive, true),
    keyword ? like(materials.name, `%${keyword}%`) : undefined,
  );

  const data = await db
    .select()
    .from(materials)
    .where(whereClause)
    .orderBy(orderBy)
    .limit(pageSize)
    .offset(offset);

  const totalResult = await db
    .select({ count: sql`count(*)` })
    .from(materials)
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
| GET MATERIAL BY ID
|--------------------------------------------------------------------------
*/
export async function getMaterialById(id) {
  const [result] = await db
    .select()
    .from(materials)
    .where(eq(materials.id, id));

  return result;
}

/*
|--------------------------------------------------------------------------
| UPDATE MATERIAL
|--------------------------------------------------------------------------
*/
export async function updateMaterial(id, data) {
  const [result] = await db
    .update(materials)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(materials.id, id))
    .returning();

  return result;
}

/*
|--------------------------------------------------------------------------
| SOFT DELETE MATERIAL
|--------------------------------------------------------------------------
*/
export async function deleteMaterial(id) {
  const [result] = await db
    .update(materials)
    .set({
      isActive: false,
      updatedAt: new Date(),
    })
    .where(eq(materials.id, id))
    .returning();

  return result;
}
