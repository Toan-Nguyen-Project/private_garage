import { relations } from "drizzle-orm";

import {
  users,
  units,
  vehicles,
  repairOrders,
  repairStatusHistory,
  repairTeamMembers,
  repairTeamAssignments,
  materials,
  repairMaterials,
  repairRequiredMaterials,
  materialTransactions,
} from "./schema.js";

/* =========================
   USERS
========================= */

export const usersRelations = relations(users, ({ many }) => ({
  repairOrders: many(repairOrders),

  statusChanges: many(repairStatusHistory),

  requestedMaterials: many(repairRequiredMaterials),

  issuedMaterials: many(repairMaterials),

  materialTransactions: many(materialTransactions),
}));

/* =========================
   UNITS
========================= */

export const unitsRelations = relations(units, ({ many }) => ({
  vehicles: many(vehicles),
}));

/* =========================
   VEHICLES
========================= */

export const vehiclesRelations = relations(vehicles, ({ one, many }) => ({
  unit: one(units, {
    fields: [vehicles.unitId],
    references: [units.id],
  }),

  repairs: many(repairOrders),
}));

/* =========================
   REPAIR ORDERS
========================= */

export const repairOrdersRelations = relations(
  repairOrders,
  ({ one, many }) => ({
    vehicle: one(vehicles, {
      fields: [repairOrders.vehicleId],
      references: [vehicles.id],
    }),

    createdByUser: one(users, {
      fields: [repairOrders.createdBy],
      references: [users.id],
    }),

    statusHistory: many(repairStatusHistory),

    teamAssignments: many(repairTeamAssignments),

    materialsUsed: many(repairMaterials),

    requiredMaterials: many(repairRequiredMaterials),
  }),
);

/* =========================
   STATUS HISTORY
========================= */

export const repairStatusHistoryRelations = relations(
  repairStatusHistory,
  ({ one }) => ({
    repairOrder: one(repairOrders, {
      fields: [repairStatusHistory.repairOrderId],
      references: [repairOrders.id],
    }),

    changedByUser: one(users, {
      fields: [repairStatusHistory.changedBy],
      references: [users.id],
    }),
  }),
);

/* =========================
   TEAM MEMBERS
========================= */

export const repairTeamMembersRelations = relations(
  repairTeamMembers,
  ({ many }) => ({
    assignments: many(repairTeamAssignments),
  }),
);

/* =========================
   TEAM ASSIGNMENTS
========================= */

export const repairTeamAssignmentsRelations = relations(
  repairTeamAssignments,
  ({ one }) => ({
    repairOrder: one(repairOrders, {
      fields: [repairTeamAssignments.repairOrderId],
      references: [repairOrders.id],
    }),

    member: one(repairTeamMembers, {
      fields: [repairTeamAssignments.memberId],
      references: [repairTeamMembers.id],
    }),
  }),
);

/* =========================
   MATERIALS
========================= */

export const materialsRelations = relations(materials, ({ many }) => ({
  usedInRepairs: many(repairMaterials),

  requiredInRepairs: many(repairRequiredMaterials),

  transactions: many(materialTransactions),
}));

/* =========================
   REPAIR MATERIALS
========================= */

export const repairMaterialsRelations = relations(
  repairMaterials,
  ({ one, many }) => ({
    repairOrder: one(repairOrders, {
      fields: [repairMaterials.repairOrderId],
      references: [repairOrders.id],
    }),

    material: one(materials, {
      fields: [repairMaterials.materialId],
      references: [materials.id],
    }),

    requiredMaterial: one(repairRequiredMaterials, {
      fields: [repairMaterials.requiredMaterialId],
      references: [repairRequiredMaterials.id],
    }),

    issuedByUser: one(users, {
      fields: [repairMaterials.issuedBy],
      references: [users.id],
    }),

    transactions: many(materialTransactions),
  }),
);

/* =========================
   REQUIRED MATERIALS
========================= */

export const repairRequiredMaterialsRelations = relations(
  repairRequiredMaterials,
  ({ one, many }) => ({
    repairOrder: one(repairOrders, {
      fields: [repairRequiredMaterials.repairOrderId],
      references: [repairOrders.id],
    }),

    material: one(materials, {
      fields: [repairRequiredMaterials.materialId],
      references: [materials.id],
    }),

    requestedByUser: one(users, {
      fields: [repairRequiredMaterials.requestedBy],
      references: [users.id],
    }),

    issuedMaterials: many(repairMaterials),
  }),
);

export const materialTransactionsRelations = relations(
  materialTransactions,
  ({ one }) => ({
    material: one(materials, {
      fields: [materialTransactions.materialId],
      references: [materials.id],
    }),

    repairMaterial: one(repairMaterials, {
      fields: [materialTransactions.repairMaterialId],
      references: [repairMaterials.id],
    }),

    createdByUser: one(users, {
      fields: [materialTransactions.createdBy],
      references: [users.id],
    }),
  }),
);
