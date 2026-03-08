import db from "../db/db.js";
import { repairTasks, repairTeams } from "../db/schema.js";
import { eq } from "drizzle-orm";

export async function createRepairTask(data) {
  const [result] = await db
    .insert(repairTasks)
    .values({
      repairOrderId: data.repairOrderId,

      title: data.title.trim(),

      description: data.description || null,

      teamId: data.teamId,

      status: data.status || "pending",
    })
    .returning();

  return result;
}

export async function updateRepairTask(id, data) {
  const [result] = await db
    .update(repairTasks)
    .set({
      title: data.title.trim(),

      description: data.description || null,

      teamId: data.teamId,

      status: data.status,

      updatedAt: new Date(),
    })
    .where(eq(repairTasks.id, id))
    .returning();

  return result;
}

export async function deleteRepairTask(id) {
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

      team: {
        id: repairTeams.id,
        name: repairTeams.name,
      },
    })
    .from(repairTasks)
    .leftJoin(repairTeams, eq(repairTasks.teamId, repairTeams.id))
    .where(eq(repairTasks.repairOrderId, repairOrderId));

  return tasks;
}
