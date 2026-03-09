import db from "../db/db.js";
import { repairTasks, repairTeams, repairTaskMaterials } from "../db/schema.js";

import { eq, sql } from "drizzle-orm";

/* ===============================
CREATE
================================ */
export async function createRepairTask(data) {
  const [result] = await db
    .insert(repairTasks)
    .values({
      repairOrderId: data.repairOrderId,

      title: data.title.trim(),

      description: data.description || null,

      teamId: data.teamId || null,

      status: data.status || "pending",
    })
    .returning();

  return result;
}

/* ===============================
UPDATE
================================ */
export async function updateRepairTask(id, data) {
  const [result] = await db
    .update(repairTasks)
    .set({
      title: data.title.trim(),

      description: data.description || null,

      teamId: data.teamId || null,

      status: data.status,

      updatedAt: new Date(),
    })
    .where(eq(repairTasks.id, id))
    .returning();

  return result;
}

/* ===============================
DELETE
================================ */
export async function deleteRepairTask(id) {
  // xoá materials trước
  await db
    .delete(repairTaskMaterials)
    .where(eq(repairTaskMaterials.repairTaskId, id));

  const [result] = await db
    .delete(repairTasks)
    .where(eq(repairTasks.id, id))
    .returning();

  return result;
}

/* ===============================
LIST TASKS BY REPAIR
================================ */

export async function listRepairTasks(repairOrderId) {
  const tasks = await db
    .select({
      id: repairTasks.id,

      title: repairTasks.title,

      description: repairTasks.description,

      status: repairTasks.status,

      createdAt: repairTasks.createdAt,

      team: {
        id: repairTeams.id,
        name: repairTeams.name,
      },

      materialCount: sql`(
        SELECT COUNT(id)
        FROM repair_task_materials m
        WHERE m.repair_task_id = ${repairTasks.id}
      )`.as("materialCount"),
    })
    .from(repairTasks)
    .leftJoin(repairTeams, eq(repairTasks.teamId, repairTeams.id))
    .where(eq(repairTasks.repairOrderId, repairOrderId));

  return tasks;
}
