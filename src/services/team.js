import db from "../db/db.js";
import { repairTeams, users, teamMembers } from "../db/schema.js";
import { asc, desc, like, sql, eq, and } from "drizzle-orm";

export async function createTeam(data) {
  const [result] = await db
    .insert(repairTeams)
    .values({
      name: data.name,
      leaderId: data.leaderId,
      description: data.description,
    })
    .returning();

  return result;
}

export async function listTeams({
  page = 1,
  pageSize = 10,
  sortField = "id",
  sortOrder = "desc",
  keyword = "",
} = {}) {
  const offset = (page - 1) * pageSize;

  const sortableFields = {
    id: repairTeams.id,
    name: repairTeams.name,
    createdAt: repairTeams.createdAt,
  };

  const orderColumn = sortableFields[sortField] || repairTeams.id;

  const orderBy = sortOrder === "asc" ? asc(orderColumn) : desc(orderColumn);

  const whereClause = keyword
    ? like(repairTeams.name, `%${keyword}%`)
    : undefined;

  const data = await db
    .select({
      id: repairTeams.id,
      name: repairTeams.name,
      description: repairTeams.description,
      leaderId: repairTeams.leaderId,

      leaderName: users.fullName,

      createdAt: repairTeams.createdAt,
    })
    .from(repairTeams)
    .leftJoin(users, eq(repairTeams.leaderId, users.id))
    .where(whereClause)
    .orderBy(orderBy)
    .limit(pageSize)
    .offset(offset);

  const totalResult = await db
    .select({ count: sql`count(*)` })
    .from(repairTeams)
    .where(whereClause);

  return {
    data,
    total: Number(totalResult[0].count),
    page,
    pageSize,
  };
}

export async function getTeamById(id) {
  const [result] = await db
    .select({
      id: repairTeams.id,
      name: repairTeams.name,
      description: repairTeams.description,
      leaderId: repairTeams.leaderId,
      leaderName: users.fullName,
      createdAt: repairTeams.createdAt,
      updatedAt: repairTeams.updatedAt,
    })
    .from(repairTeams)
    .leftJoin(users, eq(repairTeams.leaderId, users.id))
    .where(eq(repairTeams.id, id));

  return result;
}

export async function updateTeam(id, data) {
  const [result] = await db
    .update(repairTeams)
    .set({
      name: data.name,
      leaderId: data.leaderId,
      description: data.description,

      updatedAt: new Date(),
    })
    .where(eq(repairTeams.id, id))
    .returning();

  return result;
}

export async function deleteTeam(id) {
  const [result] = await db
    .delete(repairTeams)
    .where(eq(repairTeams.id, id))
    .returning();

  return result;
}

export async function listTeamMembers(teamId) {
  const data = await db
    .select({
      userId: users.id,
      fullName: users.fullName,
      rank: users.rank,
    })
    .from(teamMembers)
    .leftJoin(users, eq(teamMembers.userId, users.id))
    .where(eq(teamMembers.teamId, teamId));

  return data;
}

export async function addTeamMember({ teamId, userId }) {
  const [result] = await db
    .insert(teamMembers)
    .values({
      teamId,
      userId,
    })
    .returning();

  return result;
}

export async function removeTeamMember({ teamId, userId }) {
  const [result] = await db
    .delete(teamMembers)
    .where(and(eq(teamMembers.teamId, teamId), eq(teamMembers.userId, userId)))
    .returning();

  return result;
}
