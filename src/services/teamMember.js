import db from "../db/db.js";
import { repairTeamAssignments, repairTeamMembers } from "../db/schema.js";
import { asc, desc, like, sql, eq } from "drizzle-orm";

export async function createTeamMember(data) {
  const [result] = await db
    .insert(repairTeamMembers)
    .values({
      name: data.name,
      rank: data.rank,
      position: data.position,
    })
    .returning();

  return result;
}

export async function listTeamMembers({
  page = 1,
  pageSize = 10,
  sortField = "name",
  sortOrder = "asc",
  keyword = "",
} = {}) {
  const offset = (page - 1) * pageSize;

  const sortableFields = {
    id: repairTeamMembers.id,
    name: repairTeamMembers.name,
    rank: repairTeamMembers.rank,
    position: repairTeamMembers.position,
  };

  const orderColumn = sortableFields[sortField] || repairTeamMembers.name;

  const orderBy = sortOrder === "asc" ? asc(orderColumn) : desc(orderColumn);

  const whereClause = keyword
    ? like(repairTeamMembers.name, `%${keyword}%`)
    : undefined;

  const data = await db
    .select()
    .from(repairTeamMembers)
    .where(whereClause)
    .orderBy(orderBy)
    .limit(pageSize)
    .offset(offset);

  const totalResult = await db
    .select({ count: sql`count(*)` })
    .from(repairTeamMembers)
    .where(whereClause);

  return {
    data,
    total: Number(totalResult[0].count),
    page,
    pageSize,
  };
}

export async function getTeamMemberById(id) {
  const [result] = await db
    .select()
    .from(repairTeamMembers)
    .where(eq(repairTeamMembers.id, id));

  return result;
}

export async function updateTeamMember(id, data) {
  const [result] = await db
    .update(repairTeamMembers)
    .set({
      name: data.name,
      rank: data.rank,
      position: data.position,
    })
    .where(eq(repairTeamMembers.id, id))
    .returning();

  return result;
}

export async function deleteTeamMember(id) {
  const existingAssignments = await db
    .select({ count: sql`count(*)` })
    .from(repairTeamAssignments)
    .where(eq(repairTeamAssignments.memberId, id));

  const count = Number(existingAssignments[0].count);

  if (count > 0) {
    throw new Error(`Không thể xóa: Thành viên này đã tham gia vào ${count} công việc sửa chữa. Hãy kiểm tra lại lịch sử.`);
  }

  const [result] = await db
    .delete(repairTeamMembers)
    .where(eq(repairTeamMembers.id, id))
    .returning();

  return result;
}