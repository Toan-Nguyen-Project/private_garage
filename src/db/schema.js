import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

/* =========================
   USERS
========================= */

export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),

  username: text("username").notNull().unique(),

  passwordHash: text("password_hash").notNull(),

  fullName: text("full_name"),

  role: text("role").default("staff"),

  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(
    () => new Date(),
  ),

  updatedAt: integer("updated_at", { mode: "timestamp" }).$onUpdate(
    () => new Date(),
  ),
});

/* =========================
   UNITS
========================= */

export const units = sqliteTable("units", {
  id: integer("id").primaryKey({ autoIncrement: true }),

  name: text("name").notNull(),

  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(
    () => new Date(),
  ),

  updatedAt: integer("updated_at", { mode: "timestamp" }).$onUpdate(
    () => new Date(),
  ),
});

/* =========================
   VEHICLES
========================= */

export const vehicles = sqliteTable("vehicles", {
  id: integer("id").primaryKey({ autoIncrement: true }),

  licensePlate: text("license_plate").notNull().unique(),

  vehicleType: text("vehicle_type"),

  unitId: integer("unit_id").references(() => units.id),

  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(
    () => new Date(),
  ),

  updatedAt: integer("updated_at", { mode: "timestamp" }).$onUpdate(
    () => new Date(),
  ),
});

/* =========================
   REPAIR ORDERS
========================= */

export const repairOrders = sqliteTable("repair_orders", {
  id: integer("id").primaryKey({ autoIncrement: true }),

  vehicleId: integer("vehicle_id")
    .notNull()
    .references(() => vehicles.id),

  receivedBy: text("received_by"),

  initialCondition: text("initial_condition"),

  repairReason: text("repair_reason").default("repair"),

  status: text("status").default("pending"),

  startTime: integer("start_time", { mode: "timestamp" }),

  finishTime: integer("finish_time", { mode: "timestamp" }),

  exitTime: integer("exit_time", { mode: "timestamp" }),

  handoverPerson: text("handover_person"),

  receiverPerson: text("receiver_person"),

  finalCondition: text("final_condition"),

  createdBy: integer("created_by").references(() => users.id),

  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(
    () => new Date(),
  ),

  updatedAt: integer("updated_at", { mode: "timestamp" }).$onUpdate(
    () => new Date(),
  ),
});


/* =========================
   REPAIR TEAM MEMBERS
========================= */
export const repairTeamMembers = sqliteTable("repair_team_members", {
  id: integer("id").primaryKey({ autoIncrement: true }),

  name: text("name").notNull(),

  rank: text("rank"),

  position: text("position"),
});

/* =========================
   TEAM ASSIGNMENTS
========================= */

export const repairTeamAssignments = sqliteTable("repair_team_assignments", {
  id: integer("id").primaryKey({ autoIncrement: true }),

  repairOrderId: integer("repair_order_id")
    .notNull()
    .references(() => repairOrders.id),

  memberId: integer("member_id")
    .notNull()
    .references(() => repairTeamMembers.id),

  isLeader: integer("is_leader", { mode: "boolean" }).default(false),

  workDescription: text("work_description"),

  workStart: integer("work_start", { mode: "timestamp" }),

  workEnd: integer("work_end", { mode: "timestamp" }),

  technicalNote: text("technical_note"),
});

export const repairMaterials = sqliteTable("repair_materials", {
  id: integer("id").primaryKey({ autoIncrement: true }),

  repairOrderId: integer("repair_order_id")
    .notNull()
    .references(() => repairOrders.id),

  name: text("name").notNull(),

  quantity: integer("quantity").notNull(),

  note: text("note"),

  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(
    () => new Date(),
  ),
});
