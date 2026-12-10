import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  foreignKey,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  smallint,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { user, userRole } from "./auth-schema";

export * from "./auth-schema";

export const customerProfile = pgTable(
  "customer_profile",
  {
    userId: uuid("user_id").primaryKey(),
    role: userRole("role").default("customer").notNull(),
    address: text("address").notNull(),
  },
  (table) => [
    foreignKey({
      name: "customer_profile_user_role_fk",
      columns: [table.userId, table.role],
      foreignColumns: [user.id, user.role],
    }).onDelete("cascade"),
    check("customer_profile_customer_role", sql`${table.role} = 'customer'`),
    check("customer_profile_address_required", sql`btrim(${table.address}) <> ''`),
  ],
);

export const serviceProvider = pgTable(
  "service_provider",
  {
    userId: uuid("user_id").primaryKey(),
    role: userRole("role").default("provider").notNull(),
  },
  (table) => [
    foreignKey({
      name: "service_provider_user_role_fk",
      columns: [table.userId, table.role],
      foreignColumns: [user.id, user.role],
    }).onDelete("cascade"),
    check("service_provider_provider_role", sql`${table.role} = 'provider'`),
  ],
);

export const service = pgTable("service", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull().unique(),
});

export const providerService = pgTable(
  "provider_service",
  {
    providerId: uuid("provider_id")
      .notNull()
      .references(() => serviceProvider.userId, { onDelete: "cascade" }),
    serviceId: uuid("service_id")
      .notNull()
      .references(() => service.id, { onDelete: "cascade" }),
    active: boolean("active").default(true).notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.providerId, table.serviceId] }),
    index().on(table.serviceId),
  ],
);

export const providerAvailability = pgTable(
  "provider_availability",
  {
    providerId: uuid("provider_id")
      .notNull()
      .references(() => serviceProvider.userId, { onDelete: "cascade" }),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.providerId, table.startsAt, table.endsAt] }),
    check("provider_availability_ordered_times", sql`${table.startsAt} < ${table.endsAt}`),
  ],
);

export const recurrenceUnit = pgEnum("recurrence_unit", ["day", "week", "month"]);

export const recurringRequest = pgTable(
  "recurring_request",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    customerId: uuid("customer_id").notNull().references(() => customerProfile.userId),
    providerId: uuid("provider_id").notNull(),
    serviceId: uuid("service_id").notNull(),
    description: text("description").notNull(),
    address: text("address").notNull(),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }),
    timeZone: text("time_zone").default("UTC").notNull(),
    repeatUnit: recurrenceUnit("repeat_unit").notNull(),
    repeatEvery: integer("repeat_every").default(1).notNull(),
    durationMinutes: integer("duration_minutes").notNull(),
  },
  (table) => [
    foreignKey({
      name: "recurring_request_provider_service_fk",
      columns: [table.providerId, table.serviceId],
      foreignColumns: [providerService.providerId, providerService.serviceId],
    }),
    unique("recurring_request_assignment_unique")
      .on(table.id, table.customerId, table.providerId, table.serviceId),
    index().on(table.customerId),
    check("recurring_request_positive_interval", sql`${table.repeatEvery} > 0 and ${table.durationMinutes} > 0`),
    check("recurring_request_ordered_times", sql`${table.endsAt} is null or ${table.startsAt} < ${table.endsAt}`),
    check("recurring_request_time_zone", sql`timezone(${table.timeZone}, ${table.startsAt}) is not null`),
    check("recurring_request_details_required", sql`btrim(${table.description}) <> '' and btrim(${table.address}) <> ''`),
  ],
);

export const requestStatus = pgEnum("request_status", [
  "pending",
  "accepted",
  "declined",
  "completed",
]);

export const serviceRequest = pgTable(
  "service_request",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    customerId: uuid("customer_id").notNull().references(() => customerProfile.userId),
    providerId: uuid("provider_id").notNull(),
    serviceId: uuid("service_id").notNull(),
    recurringRequestId: uuid("recurring_request_id"),
    description: text("description").notNull(),
    address: text("address").notNull(),
    status: requestStatus("status").default("pending").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    respondedAt: timestamp("responded_at", { withTimezone: true }),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    scheduledStartAt: timestamp("scheduled_start_at", { withTimezone: true }),
    scheduledEndAt: timestamp("scheduled_end_at", { withTimezone: true }),
  },
  (table) => [
    foreignKey({
      name: "service_request_provider_service_fk",
      columns: [table.providerId, table.serviceId],
      foreignColumns: [providerService.providerId, providerService.serviceId],
    }),
    foreignKey({
      name: "service_request_availability_fk",
      columns: [table.providerId, table.scheduledStartAt, table.scheduledEndAt],
      foreignColumns: [providerAvailability.providerId, providerAvailability.startsAt, providerAvailability.endsAt],
    }),
    foreignKey({
      name: "service_request_recurrence_fk",
      columns: [table.recurringRequestId, table.customerId, table.providerId, table.serviceId],
      foreignColumns: [recurringRequest.id, recurringRequest.customerId, recurringRequest.providerId, recurringRequest.serviceId],
    }),
    unique("service_request_occurrence_unique").on(table.recurringRequestId, table.scheduledStartAt),
    unique("service_request_customer_status_unique").on(table.id, table.customerId, table.status),
    uniqueIndex("service_request_booked_slot_unique")
      .on(table.providerId, table.scheduledStartAt)
      .where(sql`${table.scheduledStartAt} is not null and ${table.status} in ('accepted', 'completed')`),
    index().on(table.customerId, table.createdAt),
    index().on(table.providerId, table.createdAt),
    check("service_request_details_required", sql`btrim(${table.description}) <> '' and btrim(${table.address}) <> ''`),
    check("service_request_slot_pair", sql`(${table.scheduledStartAt} is null) = (${table.scheduledEndAt} is null)`),
    check("service_request_recurrence_needs_slot", sql`${table.recurringRequestId} is null or ${table.scheduledStartAt} is not null`),
    check("service_request_status_times", sql`
      (${table.status} = 'pending') = (${table.respondedAt} is null)
      and (${table.status} = 'completed') = (${table.completedAt} is not null)
      and (${table.respondedAt} is null or ${table.respondedAt} >= ${table.createdAt})
      and (${table.completedAt} is null or ${table.completedAt} >= ${table.respondedAt})
    `),
  ],
);

export const serviceFeedback = pgTable(
  "service_feedback",
  {
    requestId: uuid("request_id").primaryKey(),
    customerId: uuid("customer_id").notNull(),
    requestStatus: requestStatus("request_status").default("completed").notNull(),
    rating: smallint("rating").notNull(),
    comment: text("comment"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    foreignKey({
      name: "service_feedback_completed_request_fk",
      columns: [table.requestId, table.customerId, table.requestStatus],
      foreignColumns: [serviceRequest.id, serviceRequest.customerId, serviceRequest.status],
    }),
    check("service_feedback_completed_only", sql`${table.requestStatus} = 'completed'`),
    check("service_feedback_rating_range", sql`${table.rating} between 1 and 5`),
  ],
);
