import db from "../db/db.js";
import { users } from "../db/schema.js";
import { hashPassword, verifyPassword } from "./auth.js";
import { asc, desc, like, sql, eq } from "drizzle-orm";

export async function createUser(data) {
  const [result] = await db
    .insert(users)
    .values({
      username: data.username.trim(),
      password: hashPassword(data.password),
      fullName: data.fullName.trim(),
      rank: data.rank,
      role: data.role,
    })
    .returning();

  return { id: result.id };
}

export async function listUsers({
  page = 1,
  pageSize = 10,
  sortField = "createdAt",
  sortOrder = "desc",
  keyword = "",
} = {}) {
  const offset = (page - 1) * pageSize;

  const sortableFields = {
    username: users.username,
    fullName: users.fullName,
    role: users.role,
    createdAt: users.createdAt,
  };

  const orderColumn = sortableFields[sortField] || users.createdAt;

  const orderBy = sortOrder === "asc" ? asc(orderColumn) : desc(orderColumn);

  const whereClause = keyword
    ? like(users.username, `%${keyword}%`)
    : undefined;

  const data = await db
    .select({
      id: users.id,
      username: users.username,
      fullName: users.fullName,
      rank: users.rank,
      role: users.role,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(whereClause)
    .orderBy(orderBy)
    .limit(pageSize)
    .offset(offset);

  const totalResult = await db
    .select({ count: sql`count(*)` })
    .from(users)
    .where(whereClause);

  return {
    data,
    total: Number(totalResult[0].count),
    page,
    pageSize,
  };
}

export async function getUserDetail(id) {
  const [user] = await db
    .select({
      id: users.id,
      username: users.username,
      fullName: users.fullName,
      rank: users.rank,
      role: users.role,
    })
    .from(users)
    .where(eq(users.id, id));

  if (!user) {
    throw new Error("User not found");
  }

  return user;
}

export async function updateUser(id, data) {
  await db
    .update(users)
    .set({
      username: data.username.trim(),
      fullName: data.fullName.trim(),
      rank: data.rank,
      role: data.role,
      updatedAt: new Date(),
    })
    .where(eq(users.id, id));

  return { success: true };
}

export async function deleteUser(id) {
  await db.delete(users).where(eq(users.id, id));

  return { success: true };
}

export async function changePassword(id, oldPassword, newPassword) {
  const [user] = await db.select().from(users).where(eq(users.id, id));

  if (!user) {
    throw new Error("User not found");
  }

  const valid = verifyPassword(oldPassword, user.password);

  if (!valid) {
    throw new Error("Mật khẩu cũ không đúng");
  }

  const newHash = hashPassword(newPassword);

  await db
    .update(users)
    .set({
      password: newHash,
      updatedAt: new Date(),
    })
    .where(eq(users.id, id));

  return { success: true };
}
