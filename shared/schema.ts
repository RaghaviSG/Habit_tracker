import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Habit schema
export const habits = pgTable("habits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  category: text("category").notNull(),
  frequency: text("frequency").notNull(), // "daily", "weekly", "monthly"
  completedToday: boolean("completed_today").notNull().default(false),
  lastCompletedDate: text("last_completed_date"), // ISO date string
  currentStreak: varchar("current_streak").notNull().default("0"),
  reminderTime: text("reminder_time"), // HH:MM format (24-hour), optional
  displayOrder: integer("display_order").notNull().default(0), // Custom sort order
  createdAt: text("created_at").notNull(), // ISO date string
});

export const insertHabitSchema = createInsertSchema(habits).omit({
  id: true,
  completedToday: true,
  lastCompletedDate: true,
  currentStreak: true,
  displayOrder: true,
  createdAt: true,
}).extend({
  name: z.string().min(1, "Habit name is required"),
  category: z.string().min(1, "Category is required"),
  frequency: z.string().min(1, "Frequency is required"),
  reminderTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Invalid time format (use HH:MM)").optional().or(z.literal("")),
});

export type InsertHabit = z.infer<typeof insertHabitSchema>;
export type Habit = typeof habits.$inferSelect;

// AI Suggestion request schema
export const suggestionRequestSchema = z.object({
  category: z.string(),
});

export type SuggestionRequest = z.infer<typeof suggestionRequestSchema>;

// Legacy user schema (keeping for compatibility)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Completion History schema
export const completionHistory = pgTable("completion_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  habitId: varchar("habit_id").notNull().references(() => habits.id, { onDelete: 'cascade' }),
  completedDate: text("completed_date").notNull(), // ISO date string
  createdAt: text("created_at").notNull(), // ISO date string when the completion was recorded
});

export const insertCompletionHistorySchema = createInsertSchema(completionHistory).omit({
  id: true,
  createdAt: true,
});

export type InsertCompletionHistory = z.infer<typeof insertCompletionHistorySchema>;
export type CompletionHistory = typeof completionHistory.$inferSelect;

// Achievements schema
export const achievements = pgTable("achievements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  habitId: varchar("habit_id").notNull().references(() => habits.id, { onDelete: 'cascade' }),
  milestone: varchar("milestone").notNull(), // "7", "30", "100"
  achievedDate: text("achieved_date").notNull(), // ISO date string
  createdAt: text("created_at").notNull(), // ISO date string
});

export const insertAchievementSchema = createInsertSchema(achievements).omit({
  id: true,
  createdAt: true,
});

export type InsertAchievement = z.infer<typeof insertAchievementSchema>;
export type Achievement = typeof achievements.$inferSelect;
