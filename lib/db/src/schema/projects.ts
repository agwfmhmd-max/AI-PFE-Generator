import { pgTable, varchar, text, integer, serial, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./auth";
import { paymentRequestsTable } from "./paymentRequests";

export type ProjectChapter = {
  title: string;
  content: string;
};

export type ProjectPlanSection = {
  title: string;
  items: string[];
};

export type ProjectSlide = {
  title: string;
  bullets: string[];
};

export const projectsTable = pgTable("projects", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  paymentRequestId: integer("payment_request_id")
    .notNull()
    .references(() => paymentRequestsTable.id, { onDelete: "cascade" }),
  specialty: varchar("specialty").notNull(),
  ideaDescription: text("idea_description").notNull().default(""),
  title: varchar("title").notNull(),
  problematique: text("problematique").notNull(),
  plan: jsonb("plan").$type<ProjectPlanSection[]>().notNull(),
  introduction: text("introduction").notNull(),
  conclusion: text("conclusion").notNull(),
  chapters: jsonb("chapters").$type<ProjectChapter[]>().notNull(),
  implementationDetails: text("implementation_details").notNull(),
  slides: jsonb("slides").$type<ProjectSlide[]>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const insertProjectSchema = createInsertSchema(projectsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertProject = z.infer<typeof insertProjectSchema>;
export type Project = typeof projectsTable.$inferSelect;
