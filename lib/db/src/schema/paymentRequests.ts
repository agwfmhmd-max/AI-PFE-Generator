import { pgTable, varchar, text, integer, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./auth";

export const paymentRequestsTable = pgTable("payment_requests", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  specialty: varchar("specialty").notNull(),
  ideaDescription: text("idea_description").notNull().default(""),
  amount: integer("amount").notNull(),
  paymentMethod: varchar("payment_method").notNull(),
  proofPath: varchar("proof_path").notNull(),
  status: varchar("status").notNull().default("pending"),
  adminNotes: text("admin_notes").notNull().default(""),
  consumed: integer("consumed").notNull().default(0),
  // Sondage fields (mandatory)
  institutionName: varchar("institution_name").notNull().default(""),
  academicYear: varchar("academic_year").notNull().default(""),
  supervisorName: varchar("supervisor_name").notNull().default(""),
  targetAudience: text("target_audience").notNull().default(""),
  objectives: text("objectives").notNull().default(""),
  preferredTechnologies: text("preferred_technologies").notNull().default(""),
  durationMonths: integer("duration_months").notNull().default(3),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
});

export const insertPaymentRequestSchema = createInsertSchema(paymentRequestsTable).omit({
  id: true,
  status: true,
  adminNotes: true,
  consumed: true,
  createdAt: true,
  reviewedAt: true,
});
export type InsertPaymentRequest = z.infer<typeof insertPaymentRequestSchema>;
export type PaymentRequest = typeof paymentRequestsTable.$inferSelect;
