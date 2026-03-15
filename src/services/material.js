import db from "../db/db.js";
import {
  materials,
  materialTransactions,
  repairMaterials,
} from "../db/schema.js";
import { asc, desc, like, sql, eq } from "drizzle-orm";

/*
|--------------------------------------------------------------------------
| CREATE MATERIAL
|--------------------------------------------------------------------------
*/
export async function createMaterial(data) {
  const [result] = await db
    .insert(materials)
    .values({
      name: data.name,
      unit: data.unit,
      minStock: data.minStock ?? 0,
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

  const sortableFields = {
    id: materials.id,
    name: materials.name,
    createdAt: materials.createdAt,
  };

  const orderColumn = sortableFields[sortField] || materials.id;
  const orderBy = sortOrder === "asc" ? asc(orderColumn) : desc(orderColumn);

  const whereClause = keyword
    ? like(materials.name, `%${keyword}%`)
    : undefined;

  const data = await db
    .select({
      id: materials.id,
      name: materials.name,
      unit: materials.unit,
      minStock: materials.minStock,
      createdAt: materials.createdAt,
      updatedAt: materials.updatedAt,

      stock: sql`
        COALESCE(
          SUM(
            CASE
              WHEN ${materialTransactions.type} = 'import'
              THEN ${materialTransactions.quantity}

              WHEN ${materialTransactions.type} = 'used'
              THEN -${materialTransactions.quantity}

              ELSE 0
            END
          ), 0
        )
      `.as("stock"),
    })
    .from(materials)
    .leftJoin(
      materialTransactions,
      eq(materialTransactions.materialId, materials.id),
    )
    .where(whereClause)
    .groupBy(materials.id)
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
    .select({
      id: materials.id,
      name: materials.name,
      unit: materials.unit,
      minStock: materials.minStock,
      createdAt: materials.createdAt,
      updatedAt: materials.updatedAt,

      stock: sql`
        COALESCE(
          SUM(
            CASE
              WHEN ${materialTransactions.type} = 'import'
              THEN ${materialTransactions.quantity}

              WHEN ${materialTransactions.type} = 'used'
              THEN -${materialTransactions.quantity}

              ELSE 0
            END
          ), 0
        )
      `.as("stock"),
    })
    .from(materials)
    .leftJoin(
      materialTransactions,
      eq(materialTransactions.materialId, materials.id),
    )
    .where(eq(materials.id, id))
    .groupBy(materials.id);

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
      name: data.name,
      unit: data.unit,
      minStock: data.minStock,
      updatedAt: new Date(),
    })
    .where(eq(materials.id, id))
    .returning();

  return result;
}

/*
|--------------------------------------------------------------------------
| DELETE MATERIAL
|--------------------------------------------------------------------------
*/
export async function deleteMaterial(id) {
  const result = await db.delete(materials).where(eq(materials.id, id));

  const used = await db
    .select()
    .from(repairMaterials)
    .where(eq(repairMaterials.materialId, id));

  if (used.length) {
    throw new Error("Vật tư đã được sử dụng, không thể xoá");
  }

  return result;
}

export async function importMaterial(data) {
  if (!data.materialId) throw new Error("Thiếu vật tư");
  if (!data.quantity || data.quantity <= 0)
    throw new Error("Số lượng phải > 0");

  let price = data.price;

  // Nếu không nhập giá -> lấy giá lần nhập gần nhất
  if (!price || price <= 0) {
    const [lastImport] = await db
      .select({ price: materialTransactions.price })
      .from(materialTransactions)
      .where(eq(materialTransactions.materialId, data.materialId))
      .orderBy(desc(materialTransactions.createdAt))
      .limit(1);

    price = lastImport?.price ?? 0;
  }

  const [result] = await db
    .insert(materialTransactions)
    .values({
      materialId: data.materialId,
      type: "import",
      quantity: data.quantity,
      price: price,
      source: data.source ?? null,
      createdBy: data.userId ?? null,
    })
    .returning();

  return result;
}
