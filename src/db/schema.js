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

  deliveredBy: text("delivered_by"),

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
   STATUS HISTORY
========================= */

export const repairStatusHistory = sqliteTable("repair_status_history", {
  id: integer("id").primaryKey({ autoIncrement: true }),

  repairOrderId: integer("repair_order_id")
    .notNull()
    .references(() => repairOrders.id),

  status: text("status").notNull(),

  changedBy: integer("changed_by").references(() => users.id),

  note: text("note"),

  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(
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

/* =========================
   MATERIALS
========================= */

export const materials = sqliteTable("materials", {
  id: integer("id").primaryKey({ autoIncrement: true }),

  name: text("name").notNull(),

  unit: text("unit"), // chai, cái, bộ...

  minStock: integer("min_stock").default(0), // cảnh báo tồn kho thấp

  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(
    () => new Date(),
  ),

  updatedAt: integer("updated_at", { mode: "timestamp" }).$onUpdate(
    () => new Date(),
  ),
});

/* =========================
   MATERIALS USED
========================= */

export const repairMaterials = sqliteTable("repair_materials", {
  id: integer("id").primaryKey({ autoIncrement: true }),

  repairOrderId: integer("repair_order_id")
    .notNull()
    .references(() => repairOrders.id),

  materialId: integer("material_id")
    .notNull()
    .references(() => materials.id),

  requiredMaterialId: integer("required_material_id").references(
    () => repairRequiredMaterials.id,
  ),

  quantity: integer("quantity").notNull(),

  price: integer("price"),

  source: text("source"), // kho | nhà cung cấp | xe khác

  issuedBy: integer("issued_by").references(() => users.id),

  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(
    () => new Date(),
  ),
});
/* =========================
   REQUIRED MATERIALS
========================= */

export const repairRequiredMaterials = sqliteTable(
  "repair_required_materials",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),

    repairOrderId: integer("repair_order_id")
      .notNull()
      .references(() => repairOrders.id),

    materialId: integer("material_id")
      .notNull()
      .references(() => materials.id),

    requiredQuantity: integer("required_quantity").notNull(),

    status: text("status").default("waiting"),
    // waiting | approved | issued | cancelled

    note: text("note"),

    requestedBy: integer("requested_by").references(() => users.id),

    createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(
      () => new Date(),
    ),

    updatedAt: integer("updated_at", { mode: "timestamp" }).$onUpdate(
      () => new Date(),
    ),
  },
);

export const materialTransactions = sqliteTable("material_transactions", {
  id: integer("id").primaryKey({ autoIncrement: true }),

  materialId: integer("material_id")
    .notNull()
    .references(() => materials.id),

  type: text("type").notNull(),
  // import | used | adjust

  quantity: integer("quantity").notNull(),

  price: integer("price"),

  source: text("source"), // nhà cung cấp

  repairMaterialId: integer("repair_material_id").references(
    () => repairMaterials.id,
  ),

  createdBy: integer("created_by").references(() => users.id),

  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(
    () => new Date(),
  ),
});
