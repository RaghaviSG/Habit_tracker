import { type User, type InsertUser, type Habit, type InsertHabit, type CompletionHistory, type InsertCompletionHistory } from "@shared/schema";
import { randomUUID } from "crypto";
import { drizzle } from "drizzle-orm/neon-serverless";
import { Pool, neonConfig } from "@neondatabase/serverless";
import { habits, users, completionHistory } from "@shared/schema";
import { eq, desc } from "drizzle-orm";
import ws from "ws";

// Configure WebSocket for Neon
neonConfig.webSocketConstructor = ws;

export interface IStorage {
  // User methods (legacy)
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Habit methods
  getAllHabits(): Promise<Habit[]>;
  getHabit(id: string): Promise<Habit | undefined>;
  createHabit(habit: InsertHabit): Promise<Habit>;
  updateHabit(id: string, updates: Partial<Habit>): Promise<Habit | undefined>;
  deleteHabit(id: string): Promise<boolean>;
  completeHabit(id: string): Promise<Habit | undefined>;
  
  // Completion history methods
  getCompletionHistory(habitId: string): Promise<CompletionHistory[]>;
  createCompletionRecord(record: InsertCompletionHistory): Promise<CompletionHistory>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private habits: Map<string, Habit>;
  private completions: Map<string, CompletionHistory>;

  constructor() {
    this.users = new Map();
    this.habits = new Map();
    this.completions = new Map();
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Habit methods
  async getAllHabits(): Promise<Habit[]> {
    const today = new Date().toISOString().split('T')[0];
    
    // Dynamically calculate completedToday based on lastCompletedDate
    const habits = Array.from(this.habits.values()).map(habit => ({
      ...habit,
      completedToday: habit.lastCompletedDate === today,
    }));
    
    return habits.sort((a, b) => {
      const aTime = new Date(a.createdAt).getTime();
      const bTime = new Date(b.createdAt).getTime();
      return bTime - aTime;
    });
  }

  async getHabit(id: string): Promise<Habit | undefined> {
    const habit = this.habits.get(id);
    if (!habit) return undefined;
    
    const today = new Date().toISOString().split('T')[0];
    return {
      ...habit,
      completedToday: habit.lastCompletedDate === today,
    };
  }

  async createHabit(insertHabit: InsertHabit): Promise<Habit> {
    const id = randomUUID();
    const habit: Habit = {
      id,
      ...insertHabit,
      completedToday: false,
      lastCompletedDate: null,
      currentStreak: "0",
      createdAt: new Date().toISOString(),
    };
    this.habits.set(id, habit);
    return habit;
  }

  async updateHabit(id: string, updates: Partial<Habit>): Promise<Habit | undefined> {
    const habit = this.habits.get(id);
    if (!habit) return undefined;

    const updatedHabit = { ...habit, ...updates };
    this.habits.set(id, updatedHabit);
    return updatedHabit;
  }

  async deleteHabit(id: string): Promise<boolean> {
    return this.habits.delete(id);
  }

  async completeHabit(id: string): Promise<Habit | undefined> {
    const habit = this.habits.get(id);
    if (!habit) return undefined;

    const today = new Date().toISOString().split('T')[0];
    const lastCompleted = habit.lastCompletedDate;
    
    // Check if already completed today
    if (lastCompleted === today) {
      return {
        ...habit,
        completedToday: true,
      };
    }
    
    let newStreak = parseInt(habit.currentStreak || "0");

    // Calculate streak
    if (!lastCompleted) {
      // First completion
      newStreak = 1;
    } else {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      if (lastCompleted === yesterdayStr) {
        // Consecutive day
        newStreak += 1;
      } else {
        // Streak broken, restart
        newStreak = 1;
      }
    }

    const updatedHabit: Habit = {
      ...habit,
      completedToday: true,
      lastCompletedDate: today,
      currentStreak: newStreak.toString(),
    };

    this.habits.set(id, updatedHabit);
    return updatedHabit;
  }

  async getCompletionHistory(habitId: string): Promise<CompletionHistory[]> {
    return Array.from(this.completions.values())
      .filter(c => c.habitId === habitId)
      .sort((a, b) => b.completedDate.localeCompare(a.completedDate));
  }

  async createCompletionRecord(record: InsertCompletionHistory): Promise<CompletionHistory> {
    const id = randomUUID();
    const completion: CompletionHistory = {
      id,
      ...record,
      createdAt: new Date().toISOString(),
    };
    this.completions.set(id, completion);
    return completion;
  }
}

export class PgStorage implements IStorage {
  private db;

  constructor() {
    const pool = new Pool({ connectionString: process.env.DATABASE_URL });
    this.db = drizzle(pool);
  }

  async getUser(id: string): Promise<User | undefined> {
    const result = await this.db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await this.db.select().from(users).where(eq(users.username, username));
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await this.db.insert(users).values(insertUser).returning();
    return result[0];
  }

  async getAllHabits(): Promise<Habit[]> {
    const today = new Date().toISOString().split('T')[0];
    const allHabits = await this.db.select().from(habits).orderBy(desc(habits.createdAt));
    
    return allHabits.map(habit => ({
      ...habit,
      completedToday: habit.lastCompletedDate === today,
    }));
  }

  async getHabit(id: string): Promise<Habit | undefined> {
    const result = await this.db.select().from(habits).where(eq(habits.id, id));
    if (!result[0]) return undefined;
    
    const today = new Date().toISOString().split('T')[0];
    return {
      ...result[0],
      completedToday: result[0].lastCompletedDate === today,
    };
  }

  async createHabit(insertHabit: InsertHabit): Promise<Habit> {
    const result = await this.db.insert(habits).values({
      ...insertHabit,
      completedToday: false,
      lastCompletedDate: null,
      currentStreak: "0",
      createdAt: new Date().toISOString(),
    }).returning();
    return result[0];
  }

  async updateHabit(id: string, updates: Partial<Habit>): Promise<Habit | undefined> {
    const result = await this.db.update(habits)
      .set(updates)
      .where(eq(habits.id, id))
      .returning();
    return result[0];
  }

  async deleteHabit(id: string): Promise<boolean> {
    const result = await this.db.delete(habits).where(eq(habits.id, id)).returning();
    return result.length > 0;
  }

  async completeHabit(id: string): Promise<Habit | undefined> {
    const habit = await this.getHabit(id);
    if (!habit) return undefined;

    const today = new Date().toISOString().split('T')[0];
    const lastCompleted = habit.lastCompletedDate;
    
    if (lastCompleted === today) {
      return {
        ...habit,
        completedToday: true,
      };
    }
    
    let newStreak = parseInt(habit.currentStreak || "0");

    if (!lastCompleted) {
      newStreak = 1;
    } else {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      if (lastCompleted === yesterdayStr) {
        newStreak += 1;
      } else {
        newStreak = 1;
      }
    }

    await this.createCompletionRecord({
      habitId: id,
      completedDate: today,
    });

    const result = await this.db.update(habits)
      .set({
        lastCompletedDate: today,
        currentStreak: newStreak.toString(),
      })
      .where(eq(habits.id, id))
      .returning();

    return result[0] ? {
      ...result[0],
      completedToday: true,
    } : undefined;
  }

  async getCompletionHistory(habitId: string): Promise<CompletionHistory[]> {
    return await this.db.select()
      .from(completionHistory)
      .where(eq(completionHistory.habitId, habitId))
      .orderBy(desc(completionHistory.completedDate));
  }

  async createCompletionRecord(record: InsertCompletionHistory): Promise<CompletionHistory> {
    const result = await this.db.insert(completionHistory).values({
      ...record,
      createdAt: new Date().toISOString(),
    }).returning();
    return result[0];
  }
}

export const storage = process.env.DATABASE_URL ? new PgStorage() : new MemStorage();
