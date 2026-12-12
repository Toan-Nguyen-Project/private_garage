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

export const usersRelations = relations(users, ({ many }) => ({
  repairOrders: many(repairOrders),
}));

export const unitsRelations = relations(units, ({ many }) => ({
  vehicles: many(vehicles),
}));

export const vehiclesRelations = relations(vehicles, ({ one, many }) => ({
  unit: one(units, {
    fields: [vehicles.unitId],
    references: [units.id],
  }),

  repairs: many(repairOrders),
}));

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

export const repairTeamMembersRelations = relations(
  repairTeamMembers,
  ({ many }) => ({
    assignments: many(repairTeamAssignments),
  }),
);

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

export const repairMaterialsRelations = relations(
  repairMaterials,
  ({ one }) => ({
    repairOrder: one(repairOrders, {
      fields: [repairMaterials.repairOrderId],
      references: [repairOrders.id],
    }),
  }),
);
