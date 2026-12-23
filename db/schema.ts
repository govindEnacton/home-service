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
    address: text("address"),
    postalCode: text("postal_code"),
  },
  (table) => [
    foreignKey({
      name: "customer_profile_user_role_fk",
      columns: [table.userId, table.role],
      foreignColumns: [user.id, user.role],
    }).onDelete("cascade"),
    check("customer_profile_customer_role", sql`${table.role} = 'customer'`),
    check("customer_profile_address_required", sql`btrim(${table.address}) <> ''`),
    check("customer_profile_location_required", sql`${table.address} is not null or ${table.postalCode} is not null`),
  ],
);

export const adminProfile = pgTable("admin_profile", {
  userId: uuid("user_id").primaryKey(),
  role: userRole("role").default("admin").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  foreignKey({
    name: "admin_profile_user_role_fk",
    columns: [table.userId, table.role],
    foreignColumns: [user.id, user.role],
  }).onDelete("cascade"),
  check("admin_profile_admin_role", sql`${table.role} = 'admin'`),
  uniqueIndex("admin_profile_single_admin").on(sql`(true)`),
]);

export const approvalStatus = pgEnum("approval_status", ["pending", "approved", "rejected"]);

export const providerSetupDraft = pgTable("provider_setup_draft", {
  userId: uuid("user_id").primaryKey().references(() => user.id, { onDelete: "cascade" }),
  revision: integer("revision").notNull().default(0),
  phone: text("phone"),
  serviceIds: uuid("service_ids").array(),
  suggestion: text("suggestion"),
  address: text("address"),
  area: text("area"),
  city: text("city"),
  state: text("state"),
  postalCodes: text("postal_codes").array(),
});

export const serviceProvider = pgTable(
  "service_provider",
  {
    userId: uuid("user_id").primaryKey(),
    role: userRole("role").default("provider").notNull(),
    address: text("address"),
    approval: approvalStatus("approval").default("pending").notNull(),
    reviewedBy: uuid("reviewed_by").references(() => user.id),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    rejectionReason: text("rejection_reason"),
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

export const providerServiceArea = pgTable(
  "provider_service_area",
  {
    providerId: uuid("provider_id").notNull().references(() => serviceProvider.userId, { onDelete: "cascade" }),
    postalCode: text("postal_code").notNull(),
  },
  (table) => [primaryKey({ columns: [table.providerId, table.postalCode] }), index().on(table.postalCode)],
);

export const service = pgTable("service", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull().unique(),
});

export const servicePackage = pgTable("service_package", {
  slug: text("slug").primaryKey(),
  serviceId: uuid("service_id").notNull().references(() => service.id),
  name: text("name").notNull(),
  description: text("description").notNull(),
  minutes: integer("minutes").notNull(),
  testAmount: integer("test_amount"),
}, (table) => [index().on(table.serviceId), check("service_package_positive_minutes", sql`${table.minutes} > 0`),
  check("service_package_positive_test_amount", sql`${table.testAmount} > 0`)]);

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
    disabledByAdminAt: timestamp("disabled_by_admin_at", { withTimezone: true }),
    approval: approvalStatus("approval").default("pending").notNull(),
    reviewedBy: uuid("reviewed_by").references(() => user.id),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    rejectionReason: text("rejection_reason"),
  },
  (table) => [
    primaryKey({ columns: [table.providerId, table.serviceId] }),
    index().on(table.serviceId),
  ],
);

export const availabilityStatus = pgEnum("availability_status", ["available", "busy", "unavailable"]);

export const providerAccessEvent = pgTable("provider_access_event", {
  id: uuid("id").primaryKey().defaultRandom(),
  providerId: uuid("provider_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  adminId: uuid("admin_id").notNull().references(() => user.id),
  serviceName: text("service_name"),
  enabled: boolean("enabled").notNull(),
  reason: text("reason"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [index().on(table.providerId, table.createdAt)]);

export const providerAvailability = pgTable(
  "provider_availability",
  {
    providerId: uuid("provider_id")
      .notNull()
      .references(() => serviceProvider.userId, { onDelete: "cascade" }),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
    status: availabilityStatus("status").default("available").notNull(),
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
  "expired",
  "cancelled",
  "in_progress",
  "ended_early",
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
    postalCode: text("postal_code"),
    responseDeadline: timestamp("response_deadline", { withTimezone: true }),
    status: requestStatus("status").default("pending").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    respondedAt: timestamp("responded_at", { withTimezone: true }),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    closedAt: timestamp("closed_at", { withTimezone: true }),
    closedBy: uuid("closed_by").references(() => user.id),
    closeReason: text("close_reason"),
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
    unique("service_request_id_provider_unique").on(table.id, table.providerId),
    index().on(table.responseDeadline).where(sql`${table.status} = 'pending'`),
    uniqueIndex("service_request_booked_slot_unique")
      .on(table.providerId, table.scheduledStartAt)
      .where(sql`${table.scheduledStartAt} is not null and ${table.status} in ('accepted', 'completed')`),
    index().on(table.customerId, table.createdAt),
    index().on(table.providerId, table.createdAt),
    check("service_request_details_required", sql`btrim(${table.description}) <> '' and btrim(${table.address}) <> ''`),
    check("service_request_slot_pair", sql`(${table.scheduledStartAt} is null) = (${table.scheduledEndAt} is null)`),
    check("service_request_recurrence_needs_slot", sql`${table.recurringRequestId} is null or ${table.scheduledStartAt} is not null`),
    check("service_request_status_times", sql`
      (${table.status} <> 'pending' or ${table.respondedAt} is null)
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
    rating: smallint("rating"),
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
    check("service_feedback_has_content", sql`${table.rating} is not null or coalesce(btrim(${table.comment}), '') <> ''`),
  ],
);

export const visit = pgTable("visit", {
  id: uuid("id").primaryKey().defaultRandom(),
  requestId: uuid("request_id").notNull(),
  providerId: uuid("provider_id").notNull(),
  startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
  endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
  holdUntil: timestamp("hold_until", { withTimezone: true }).notNull(),
  confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
  releasedAt: timestamp("released_at", { withTimezone: true }),
  startedAt: timestamp("started_at", { withTimezone: true }),
  endedAt: timestamp("ended_at", { withTimezone: true }),
  codeNonce: uuid("code_nonce"),
  codeExpiresAt: timestamp("code_expires_at", { withTimezone: true }),
  codeAttempts: integer("code_attempts").notNull().default(0),
}, (table) => [
  foreignKey({
    name: "visit_request_provider_fk",
    columns: [table.requestId, table.providerId],
    foreignColumns: [serviceRequest.id, serviceRequest.providerId],
  }),
  foreignKey({
    name: "visit_slot_fk",
    columns: [table.providerId, table.startsAt, table.endsAt],
    foreignColumns: [providerAvailability.providerId, providerAvailability.startsAt, providerAvailability.endsAt],
  }),
  uniqueIndex("visit_active_slot_unique").on(table.providerId, table.startsAt).where(sql`${table.releasedAt} is null`),
  uniqueIndex("visit_active_request_unique").on(table.requestId).where(sql`${table.releasedAt} is null`),
  index().on(table.holdUntil).where(sql`${table.confirmedAt} is null and ${table.releasedAt} is null`),
]);

export const notification = pgTable("notification", {
  id: uuid("id").primaryKey().defaultRandom(),
  recipientId: uuid("recipient_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  message: text("message").notNull(),
  requestId: uuid("request_id").references(() => serviceRequest.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  readAt: timestamp("read_at", { withTimezone: true }),
}, (table) => [index().on(table.recipientId, table.createdAt, table.id)]);

export const slotBooking = pgTable("slot_booking", {
  id: uuid("id").primaryKey(),
  customerId: uuid("customer_id").notNull().references(() => customerProfile.userId),
  serviceId: uuid("service_id").notNull().references(() => service.id),
  packageSlug: text("package_slug").notNull().references(() => servicePackage.slug),
  quotedAmount: integer("quoted_amount").notNull(),
  durationMinutes: integer("duration_minutes").notNull(),
  postalCode: text("postal_code").notNull(),
  address: text("address").notNull(),
  startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
  responseDeadline: timestamp("response_deadline", { withTimezone: true }).notNull(),
  requestId: uuid("request_id").unique().references(() => serviceRequest.id),
  expiredAt: timestamp("expired_at", { withTimezone: true }),
  cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
}, (table) => [
  index().on(table.customerId),
  check("slot_booking_positive_quote", sql`${table.quotedAmount} > 0 and ${table.durationMinutes} > 0`),
  index().on(table.responseDeadline).where(sql`${table.requestId} is null and ${table.expiredAt} is null and ${table.cancelledAt} is null`),
]);

export const slotBookingOffer = pgTable("slot_booking_offer", {
  bookingId: uuid("booking_id").notNull().references(() => slotBooking.id),
  providerId: uuid("provider_id").notNull().references(() => serviceProvider.userId),
  declinedAt: timestamp("declined_at", { withTimezone: true }),
}, (table) => [primaryKey({ columns: [table.bookingId, table.providerId] }), index().on(table.providerId)]);

export const bookingPaymentStatus = pgEnum("booking_payment_status", ["creating", "pending", "paid", "refund_pending", "refunded", "review"]);

export const bookingPayment = pgTable("booking_payment", {
  bookingId: uuid("booking_id").primaryKey().references(() => slotBooking.id),
  amount: integer("amount").notNull(),
  status: bookingPaymentStatus("status").default("creating").notNull(),
  orderId: text("order_id").unique(),
  paymentId: text("payment_id").unique(),
  refundId: text("refund_id").unique(),
  nextCheckAt: timestamp("next_check_at", { withTimezone: true }).defaultNow().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [index().on(table.status, table.nextCheckAt), check("booking_payment_positive_amount", sql`${table.amount} > 0`)]);

export const categorySuggestion = pgTable("category_suggestion", {
  id: uuid("id").primaryKey().defaultRandom(),
  providerId: uuid("provider_id").notNull().references(() => serviceProvider.userId),
  name: text("name").notNull(),
  approval: approvalStatus("approval").notNull().default("pending"),
  reviewedBy: uuid("reviewed_by").references(() => user.id),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
  rejectionReason: text("rejection_reason"),
}, (table) => [
  index().on(table.providerId),
  uniqueIndex("category_suggestion_pending_unique").on(table.providerId, sql`lower(${table.name})`).where(sql`${table.approval} = 'pending'`),
]);
