import { relations } from "drizzle-orm";

import {
  users,
  units,
  vehicles,
  repairOrders,
  repairTeamMembers,
  repairTeamAssignments,
  repairMaterials,
} from "./schema.js";

/* =========================
   USERS
========================= */

export const usersRelations = relations(users, ({ many }) => ({
  repairOrders: many(repairOrders),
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

    teamAssignments: many(repairTeamAssignments),

    materials: many(repairMaterials),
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
   REPAIR MATERIALS
========================= */

export const repairMaterialsRelations = relations(
  repairMaterials,
  ({ one }) => ({
    repairOrder: one(repairOrders, {
      fields: [repairMaterials.repairOrderId],
      references: [repairOrders.id],
    }),
  }),
);
