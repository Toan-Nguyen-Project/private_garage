import { int, real, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { relations, sql } from "drizzle-orm";

export const USER_ROLES = ["admin", "employee"];

export const REPAIR_STATUSES = [
  "pending_intake",
  "intaking",
  "repairing",
  "waiting_parts",
  "completed",
  "released",
  "cancelled",
];

export const REPAIR_REASONS = ["repair", "scheduled_maintenance", "emergency"];

export const users = sqliteTable("users", {
  id: int("id").primaryKey({ autoIncrement: true }),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  fullName: text("full_name").notNull(),
  role: text("role", { enum: USER_ROLES }).notNull(),
  createdAt: int("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),

  updatedAt: int("updated_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const materials = sqliteTable("materials", {
  id: int("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull().unique(),
  unit: text("unit").notNull(),
  quantity: int("quantity").notNull().default(0),
  price: real("price").notNull(),
  source: text("source").notNull(),
  createdAt: int("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),

  updatedAt: int("updated_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const vehicles = sqliteTable("vehicles", {
  id: int("id").primaryKey({ autoIncrement: true }),
  licensePlate: text("license_plate").notNull().unique(),
  vehicleType: text("vehicle_type").notNull(),
  unitName: text("unit_name").notNull(),
  createdAt: int("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),

  updatedAt: int("updated_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const vehiclesRelations = relations(vehicles, ({ many }) => ({
  repairOrders: many(repairOrders),
}));

export const repairOrders = sqliteTable("repair_orders", {
  id: int("id").primaryKey({ autoIncrement: true }),

  vehicleId: int("vehicle_id")
    .references(() => vehicles.id)
    .notNull(),

  entryTime: int("entry_time", { mode: "timestamp" })
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),

  exitTime: int("exit_time", { mode: "timestamp" }),

  status: text("status", { enum: REPAIR_STATUSES }).notNull(),
  reason: text("reason", { enum: REPAIR_REASONS }).notNull(),

  initialCondition: text("initial_condition").notNull(),
  finalCondition: text("final_condition"),

  // ===== ENTRY (khi xe vào xưởng) =====
  entryCommander: text("entry_commander").notNull(), // Chỉ huy nhận xe
  entryDeliverer: text("entry_deliverer").notNull(), // Người giao xe

  // ===== EXIT (khi xe ra xưởng) =====
  exitCommander: text("exit_commander"), // Chỉ huy giao xe
  exitReceiver: text("exit_receiver"), // Người nhận xe

  createdAt: int("created_at", { mode: "timestamp" })
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),

  updatedAt: int("updated_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const repairTeams = sqliteTable("repair_teams", {
  id: int("id").primaryKey({ autoIncrement: true }),

  name: text("name").notNull(), // Tổ động cơ, tổ điện...

  leaderId: int("leader_id"), // người phụ trách

  description: text("description"),

  createdAt: int("created_at", { mode: "timestamp" })
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
});

export const teamMembers = sqliteTable("team_members", {
  id: int("id").primaryKey({ autoIncrement: true }),

  teamId: int("team_id")
    .references(() => repairTeams.id)
    .notNull(),

  name: text("name").notNull(),

  rank: text("rank"), // cấp bậc nếu là quân đội

  role: text("role"), // thợ chính / thợ phụ
});

export const repairTasks = sqliteTable("repair_tasks", {
  id: int("id").primaryKey({ autoIncrement: true }),

  repairOrderId: int("repair_order_id")
    .references(() => repairOrders.id)
    .notNull(),

  teamId: int("team_id").references(() => repairTeams.id),

  title: text("title").notNull(),

  description: text("description"),

  status: text("status", {
    enum: ["pending", "doing", "done"],
  }).notNull(),

  startedAt: int("started_at", { mode: "timestamp" }),

  finishedAt: int("finished_at", { mode: "timestamp" }),
});

export const repairOrdersRelations = relations(
  repairOrders,
  ({ one, many }) => ({
    vehicle: one(vehicles, {
      fields: [repairOrders.vehicleId],
      references: [vehicles.id],
    }),

    tasks: many(repairTasks),
  }),
);

export const repairTasksRelations = relations(repairTasks, ({ one, many }) => ({
  order: one(repairOrders, {
    fields: [repairTasks.repairOrderId],
    references: [repairOrders.id],
  }),

  team: one(repairTeams, {
    fields: [repairTasks.teamId],
    references: [repairTeams.id],
  }),

  materials: many(repairTaskMaterials),
}));

export const repairTeamsRelations = relations(repairTeams, ({ many }) => ({
  members: many(teamMembers),
  tasks: many(repairTasks),
}));

export const teamMembersRelations = relations(teamMembers, ({ one }) => ({
  team: one(repairTeams, {
    fields: [teamMembers.teamId],
    references: [repairTeams.id],
  }),
}));

export const repairTaskMaterials = sqliteTable("repair_task_materials", {
  id: int("id").primaryKey({ autoIncrement: true }),

  repairTaskId: int("repair_task_id")
    .references(() => repairTasks.id)
    .notNull(),

  materialId: int("material_id")
    .references(() => materials.id)
    .notNull(),

  quantity: int("quantity").notNull(),

  price: real("price"),

  createdAt: int("created_at", { mode: "timestamp" })
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
});

export const repairTaskMaterialsRelations = relations(
  repairTaskMaterials,
  ({ one }) => ({
    task: one(repairTasks, {
      fields: [repairTaskMaterials.repairTaskId],
      references: [repairTasks.id],
    }),

    material: one(materials, {
      fields: [repairTaskMaterials.materialId],
      references: [materials.id],
    }),
  }),
);

export const materialsRelations = relations(materials, ({ many }) => ({
  tasks: many(repairTaskMaterials),
}));
