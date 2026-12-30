import {
  boolean,
  check,
  index,
  integer,
  pgEnum,
  pgTable,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
  jsonb,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const userRoles = ["admin", "user", "provider"] as const;
export type UserRole = (typeof userRoles)[number];
export const userRoleEnum = pgEnum("user_roles", userRoles);

export const UserTable = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 50 }).notNull(),
  email: varchar("email", { length: 100 }).notNull().unique(),
  password: varchar("password").notNull(),
  salt: varchar("salt", { length: 255 }).notNull(),
  role: userRoleEnum("role").notNull(),
  isProfileComplete: varchar("is_profile_complete").default("false").notNull(),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp({ withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const CustomerTable = pgTable("customers", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => UserTable.id, { onDelete: "cascade" }),
  interests: varchar("interests", { length: 255 }),
  location: varchar("location", { length: 100 }).notNull(),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp({ withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const ProviderTable = pgTable("providers", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .unique()
    .references(() => UserTable.id, { onDelete: "cascade" }),
  businessName: varchar("business_name", { length: 100 }).notNull(),
  serviceCategory: varchar("service_category", { length: 100 }).notNull(),
  description: varchar("description", { length: 255 }),
  location: varchar("location", { length: 100 }).notNull(),
  logoId: varchar("logo_id", { length: 128 }),
  /** The banner on the provider page, also a row in logo_info. Null shows the default one. */
  coverId: varchar("cover_id", { length: 128 }),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp({ withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

/** Images providers uploaded: logos and covers. */
export const logoInfoTable = pgTable("logo_info", {
  logoId: varchar("logo_id", { length: 128 }).primaryKey(),
  logoUrl: varchar("logo_url").notNull(),
  userId: uuid("user_id").references(() => UserTable.id, {
    onDelete: "cascade",
  }),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp({ withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export type StoredDayRange = {
  start: string;
  end: string;
  enabled: boolean;
};

export type StoredWeeklyHours = Record<string, StoredDayRange>;

export const ProviderHoursTable = pgTable("provider_working_hours", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => UserTable.id, { onDelete: "cascade" }),
  hours: jsonb("hours").$type<StoredWeeklyHours>().notNull(),
  closedDates: jsonb("closed_dates").$type<string[]>().notNull().default([]),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp({ withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const servicesTable = pgTable("services", {
  id: uuid("id").primaryKey().defaultRandom(),
  providerId: uuid("provider_id")
    .notNull()
    .references(() => ProviderTable.userId, { onDelete: "cascade" }),
  name: varchar("name", { length: 100 }).notNull(),
  description: varchar("description", { length: 255 }),
  price: integer("price").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp({ withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export type Service = typeof servicesTable.$inferSelect;

export const appoinmentsTable = pgTable("appointments", {
  id: uuid("id").primaryKey().defaultRandom(),
  providerId: uuid("provider_id")
    .notNull()
    .references(() => ProviderTable.userId, { onDelete: "cascade" }),
  customerId: uuid("customer_id")
    .notNull()
    .references(() => UserTable.id, { onDelete: "cascade" }),
  startAt: timestamp({ withTimezone: true }).notNull(), // ex 2025-06-01T12:00:00.000Z
  endAt: timestamp({ withTimezone: true }).notNull(),
  notes: varchar("notes", { length: 100 }),
  status: varchar("status", { length: 50 }).notNull().default("scheduled"),
  serviceId: uuid("service_id").references(() => servicesTable.id),
  serviceName: varchar("service_name", { length: 100 }),
  servicePrice: integer("service_price"), // price when it was booked, in euros
  cancelledBy: varchar("cancelled_by", { length: 20 }).$type<"customer" | "provider" | "system">(),
  cancelReason: varchar("cancel_reason", { length: 200 }),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp({ withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const conversationsTable = pgTable(
  "conversations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    customerId: uuid("customer_id")
      .notNull()
      .references(() => UserTable.id, { onDelete: "cascade" }),
    providerId: uuid("provider_id")
      .notNull()
      .references(() => ProviderTable.userId, { onDelete: "cascade" }),
    lastMessageAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    customerLastReadAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow(),
    providerLastReadAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    uniqueIndex("conversations_customer_provider_idx").on(
      table.customerId,
      table.providerId
    ),
    index("conversations_provider_idx").on(table.providerId),
  ]
);

export type Conversation = typeof conversationsTable.$inferSelect;

export const messagesTable = pgTable(
  "messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    conversationId: uuid("conversation_id")
      .notNull()
      .references(() => conversationsTable.id, { onDelete: "cascade" }),
    senderId: uuid("sender_id")
      .notNull()
      .references(() => UserTable.id, { onDelete: "cascade" }),
    body: varchar("body", { length: 2000 }).notNull(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("messages_conversation_created_idx").on(
      table.conversationId,
      table.createdAt
    ),
  ]
);

export type Message = typeof messagesTable.$inferSelect;

export const ratingsTable = pgTable(
  "ratings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    providerId: uuid("provider_id")
      .notNull()
      .references(() => ProviderTable.userId, { onDelete: "cascade" }),
    customerId: uuid("customer_id")
      .notNull()
      .references(() => UserTable.id, { onDelete: "cascade" }),
    stars: integer("stars").notNull(),
    review: varchar("review", { length: 500 }),
    reply: varchar("reply", { length: 500 }),
    repliedAt: timestamp({ withTimezone: true }),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    uniqueIndex("ratings_provider_customer_idx").on(
      table.providerId,
      table.customerId
    ),
    check("ratings_stars_range", sql`${table.stars} between 1 and 5`),
  ]
);

export type Rating = typeof ratingsTable.$inferSelect;

export const notificationTypes = [
  "booking_new",
  "booking_rescheduled",
  "booking_confirmed",
  "booking_cancelled",
  "booking_expired",
  "account_deleted",
  "review_new",
  "review_reply",
] as const;
export type NotificationType = (typeof notificationTypes)[number];

// Names, service and time are copies, so later changes don't rewrite what happened.
export const notificationsTable = pgTable(
  "notifications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => UserTable.id, { onDelete: "cascade" }),
    type: varchar("type", { length: 30 }).$type<NotificationType>().notNull(),
    actorId: uuid("actor_id").references(() => UserTable.id, { onDelete: "set null" }),
    actorName: varchar("actor_name", { length: 255 }),
    appointmentId: uuid("appointment_id").references(() => appoinmentsTable.id, {
      onDelete: "set null",
    }),
    serviceName: varchar("service_name", { length: 100 }),
    startAt: timestamp({ withTimezone: true }),
    stars: integer("stars"),
    readAt: timestamp({ withTimezone: true }),
    // Milliseconds, like a JS Date, so a value read from here compares equal in a query.
    createdAt: timestamp({ withTimezone: true, precision: 3 }).notNull().defaultNow(),
  },
  (table) => [index("notifications_user_created_idx").on(table.userId, table.createdAt)]
);

export type NewNotification = typeof notificationsTable.$inferInsert;

// Database mapping for drizzle generic
export type Database = {
  UserTable: typeof UserTable;
  CustomerTable: typeof CustomerTable;
  ProviderTable: typeof ProviderTable;
  ProviderHoursTable: typeof ProviderHoursTable;
  servicesTable: typeof servicesTable;
  conversationsTable: typeof conversationsTable;
  messagesTable: typeof messagesTable;
  ratingsTable: typeof ratingsTable;
  notificationsTable: typeof notificationsTable;
};
