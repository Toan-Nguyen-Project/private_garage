import { int, real, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { relations, sql } from "drizzle-orm";

/*
|--------------------------------------------------------------------------
| ENUMS
|--------------------------------------------------------------------------
*/

export const USER_ROLES = ["admin", "leader", "technician"];

export const REPAIR_STATUSES = [
  "pending", // mới tiếp nhận
  "assigned", // đã phân công
  "repairing", // đang sửa
  "waiting_parts", // chờ phụ tùng
  "completed", // sửa xong
  "returned", // trả xe
];

export const REPAIR_REASONS = [
  "repair", // sửa chữa
  "maintenance", // bảo dưỡng định kỳ
  "emergency", // đột xuất
];

export const TASK_STATUSES = ["pending", "doing", "waiting_parts", "done"];

/*
|--------------------------------------------------------------------------
| USERS
|--------------------------------------------------------------------------
*/

export const users = sqliteTable("users", {
  id: int("id").primaryKey({ autoIncrement: true }),

  username: text("username").notNull().unique(),
  password: text("password").notNull(),

  fullName: text("full_name").notNull(),
  rank: text("rank"),

  role: text("role", { enum: USER_ROLES }).notNull(),

  createdAt: int("created_at", { mode: "timestamp_ms" })
    .$defaultFn(() => new Date())
    .notNull(),

  updatedAt: int("updated_at", { mode: "timestamp_ms" })
    .$defaultFn(() => new Date())
    .notNull(),
});

/*
|--------------------------------------------------------------------------
| VEHICLES
|--------------------------------------------------------------------------
*/

export const vehicles = sqliteTable("vehicles", {
  id: int("id").primaryKey({ autoIncrement: true }),

  licensePlate: text("license_plate").notNull().unique(),

  vehicleType: text("vehicle_type").notNull(),

  unitName: text("unit_name").notNull(),

  createdAt: int("created_at", { mode: "timestamp_ms" })
    .$defaultFn(() => new Date())
    .notNull(),

  updatedAt: int("updated_at", { mode: "timestamp_ms" })
    .$defaultFn(() => new Date())
    .notNull(),
});

/*
|--------------------------------------------------------------------------
| REPAIR TEAMS
|--------------------------------------------------------------------------
*/

export const repairTeams = sqliteTable("repair_teams", {
  id: int("id").primaryKey({ autoIncrement: true }),

  name: text("name").notNull(),

  leaderId: int("leader_id").references(() => users.id),

  description: text("description"),

  createdAt: int("created_at", { mode: "timestamp_ms" })
    .$defaultFn(() => new Date())
    .notNull(),

  updatedAt: int("updated_at", { mode: "timestamp_ms" })
    .$defaultFn(() => new Date())
    .notNull(),
});

/*
|--------------------------------------------------------------------------
| TEAM MEMBERS
|--------------------------------------------------------------------------
*/

export const teamMembers = sqliteTable("team_members", {
  id: int("id").primaryKey({ autoIncrement: true }),

  teamId: int("team_id")
    .references(() => repairTeams.id)
    .notNull(),

  userId: int("user_id")
    .references(() => users.id)
    .notNull(),

  createdAt: int("created_at", { mode: "timestamp_ms" })
    .$defaultFn(() => new Date())
    .notNull(),

  updatedAt: int("updated_at", { mode: "timestamp_ms" })
    .$defaultFn(() => new Date())
    .notNull(),
});

/*
|--------------------------------------------------------------------------
| MATERIALS
|--------------------------------------------------------------------------
*/

export const materials = sqliteTable("materials", {
  id: int("id").primaryKey({ autoIncrement: true }),

  name: text("name").notNull().unique(),

  unit: text("unit").notNull(),

  quantity: int("quantity").notNull().default(0),

  price: real("price").notNull(),

  source: text("source").notNull(),

  isActive: int("is_active", { mode: "boolean" }).notNull().default(true),

  createdAt: int("created_at", { mode: "timestamp_ms" })
    .$defaultFn(() => new Date())
    .notNull(),

  updatedAt: int("updated_at", { mode: "timestamp_ms" })
    .$defaultFn(() => new Date())
    .notNull(),
});

/*
|--------------------------------------------------------------------------
| REPAIR ORDERS
|--------------------------------------------------------------------------
*/

export const repairOrders = sqliteTable("repair_orders", {
  id: int("id").primaryKey({ autoIncrement: true }),

  vehicleId: int("vehicle_id")
    .references(() => vehicles.id)
    .notNull(),

  entryTime: int("entry_time", { mode: "timestamp_ms" })
    .$defaultFn(() => new Date())
    .notNull(),

  exitTime: int("exit_time", { mode: "timestamp_ms" }),

  status: text("status", { enum: REPAIR_STATUSES })
    .default("pending")
    .notNull(),

  reason: text("reason", { enum: REPAIR_REASONS }).default("repair").notNull(),

  initialCondition: text("initial_condition").notNull(),

  finalCondition: text("final_condition"),

  entryCommander: text("entry_commander").notNull(),

  entryDeliverer: text("entry_deliverer").notNull(),

  exitCommander: text("exit_commander"),

  exitReceiver: text("exit_receiver"),

  createdAt: int("created_at", { mode: "timestamp_ms" })
    .$defaultFn(() => new Date())
    .notNull(),

  updatedAt: int("updated_at", { mode: "timestamp_ms" })
    .$defaultFn(() => new Date())
    .notNull(),
});

/*
|--------------------------------------------------------------------------
| REPAIR TASKS
|--------------------------------------------------------------------------
*/

export const repairTasks = sqliteTable("repair_tasks", {
  id: int("id").primaryKey({ autoIncrement: true }),

  repairOrderId: int("repair_order_id")
    .references(() => repairOrders.id)
    .notNull(),

  title: text("title").notNull(),

  description: text("description"),

  teamId: int("team_id").references(() => repairTeams.id),

  status: text("status", { enum: TASK_STATUSES }).default("pending").notNull(),

  // startedAt: int("started_at", { mode: "timestamp_ms" }),

  // finishedAt: int("finished_at", { mode: "timestamp_ms" }),

  createdAt: int("created_at", { mode: "timestamp_ms" })
    .$defaultFn(() => new Date())
    .notNull(),

  updatedAt: int("updated_at", { mode: "timestamp_ms" })
    .$defaultFn(() => new Date())
    .notNull(),
});

/*
|--------------------------------------------------------------------------
| TASK MATERIALS
|--------------------------------------------------------------------------
*/

export const repairTaskMaterials = sqliteTable("repair_task_materials", {
  id: int("id").primaryKey({ autoIncrement: true }),

  repairTaskId: int("repair_task_id")
    .references(() => repairTasks.id)
    .notNull(),

  materialId: int("material_id").references(() => materials.id),

  materialName: text("material_name").notNull(),

  quantityRequired: int("quantity_required").notNull(),

  quantityUsed: int("quantity_used").notNull().default(0),

  price: real("price"),

  createdAt: int("created_at", { mode: "timestamp_ms" })
    .$defaultFn(() => new Date())
    .notNull(),

  updatedAt: int("updated_at", { mode: "timestamp_ms" })
    .$defaultFn(() => new Date())
    .notNull(),
});

/*
|--------------------------------------------------------------------------
| RELATIONS
|--------------------------------------------------------------------------
*/

export const vehiclesRelations = relations(vehicles, ({ many }) => ({
  repairOrders: many(repairOrders),
}));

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

export const repairTeamsRelations = relations(repairTeams, ({ one, many }) => ({
  leader: one(users, {
    fields: [repairTeams.leaderId],
    references: [users.id],
  }),

  members: many(teamMembers),

  tasks: many(repairTasks),
}));

export const teamMembersRelations = relations(teamMembers, ({ one }) => ({
  team: one(repairTeams, {
    fields: [teamMembers.teamId],
    references: [repairTeams.id],
  }),

  user: one(users, {
    fields: [teamMembers.userId],
    references: [users.id],
  }),
}));

export const materialsRelations = relations(materials, ({ many }) => ({
  tasks: many(repairTaskMaterials),
}));
