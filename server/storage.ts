import { type User, type InsertUser, type Habit, type InsertHabit, type CompletionHistory, type InsertCompletionHistory, type Achievement, type InsertAchievement } from "@shared/schema";
import { randomUUID } from "crypto";
import { drizzle } from "drizzle-orm/neon-serverless";
import { Pool, neonConfig } from "@neondatabase/serverless";
import { habits, users, completionHistory, achievements } from "@shared/schema";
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
  reorderHabits(habitOrder: { id: string; displayOrder: number }[]): Promise<void>;
  
  // Completion history methods
  getCompletionHistory(habitId: string): Promise<CompletionHistory[]>;
  createCompletionRecord(record: InsertCompletionHistory): Promise<CompletionHistory>;
  
  // Achievement methods
  getAchievements(habitId: string): Promise<Achievement[]>;
  createAchievement(achievement: InsertAchievement): Promise<Achievement>;
  hasAchievement(habitId: string, milestone: string): Promise<boolean>;
  
  // Analytics methods
  getAnalytics(): Promise<{
    totalHabits: number;
    totalCompletions: number;
    completionsByCategory: Record<string, number>;
    completionsByDate: Record<string, number>;
    streakDistribution: Record<string, number>;
  }>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private habits: Map<string, Habit>;
  private completions: Map<string, CompletionHistory>;
  private achievements: Map<string, Achievement>;

  constructor() {
    this.users = new Map();
    this.habits = new Map();
    this.completions = new Map();
    this.achievements = new Map();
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
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    
    // Dynamically calculate completedToday and currentStreak
    const habits = Array.from(this.habits.values()).map(habit => {
      const completedToday = habit.lastCompletedDate === today;
      
      // Calculate effective streak (0 if broken)
      let currentStreak = habit.currentStreak;
      if (habit.lastCompletedDate && habit.lastCompletedDate !== today && habit.lastCompletedDate !== yesterdayStr) {
        currentStreak = '0'; // Broken streak
      }
      
      return {
        ...habit,
        completedToday,
        currentStreak,
      };
    });
    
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
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    
    // Calculate effective streak (0 if broken)
    let currentStreak = habit.currentStreak;
    if (habit.lastCompletedDate && habit.lastCompletedDate !== today && habit.lastCompletedDate !== yesterdayStr) {
      currentStreak = '0'; // Broken streak
    }
    
    return {
      ...habit,
      completedToday: habit.lastCompletedDate === today,
      currentStreak,
    };
  }

  async createHabit(insertHabit: InsertHabit): Promise<Habit> {
    const id = randomUUID();
    
    // Calculate next display order (highest + 1)
    const existingHabits = Array.from(this.habits.values());
    const maxOrder = existingHabits.length > 0 
      ? Math.max(...existingHabits.map(h => h.displayOrder)) 
      : -1;
    
    const habit: Habit = {
      id,
      ...insertHabit,
      reminderTime: insertHabit.reminderTime || null,
      completedToday: false,
      lastCompletedDate: null,
      currentStreak: "0",
      displayOrder: maxOrder + 1,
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

    // Create completion record
    await this.createCompletionRecord({
      habitId: id,
      completedDate: today,
    });

    const updatedHabit: Habit = {
      ...habit,
      completedToday: true,
      lastCompletedDate: today,
      currentStreak: newStreak.toString(),
    };

    this.habits.set(id, updatedHabit);
    return updatedHabit;
  }

  async reorderHabits(habitOrder: { id: string; displayOrder: number }[]): Promise<void> {
    for (const { id, displayOrder } of habitOrder) {
      const habit = this.habits.get(id);
      if (habit) {
        this.habits.set(id, { ...habit, displayOrder });
      }
    }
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

  async getAchievements(habitId: string): Promise<Achievement[]> {
    return Array.from(this.achievements.values())
      .filter(a => a.habitId === habitId)
      .sort((a, b) => b.achievedDate.localeCompare(a.achievedDate));
  }

  async createAchievement(achievement: InsertAchievement): Promise<Achievement> {
    const id = randomUUID();
    const newAchievement: Achievement = {
      id,
      ...achievement,
      createdAt: new Date().toISOString(),
    };
    this.achievements.set(id, newAchievement);
    return newAchievement;
  }

  async hasAchievement(habitId: string, milestone: string): Promise<boolean> {
    return Array.from(this.achievements.values()).some(
      a => a.habitId === habitId && a.milestone === milestone
    );
  }

  async getAnalytics() {
    const allHabits = await this.getAllHabits(); // This now resets broken streaks
    const allCompletions = Array.from(this.completions.values());
    
    const completionsByCategory: Record<string, number> = {};
    const completionsByDate: Record<string, number> = {};
    const streakDistribution: Record<string, number> = {
      '0': 0,
      '1-7': 0,
      '8-30': 0,
      '31+': 0,
    };
    
    // Category completions
    for (const habit of allHabits) {
      const habitCompletions = allCompletions.filter(c => c.habitId === habit.id);
      completionsByCategory[habit.category] = (completionsByCategory[habit.category] || 0) + habitCompletions.length;
    }
    
    // Completions by date
    for (const completion of allCompletions) {
      completionsByDate[completion.completedDate] = (completionsByDate[completion.completedDate] || 0) + 1;
    }
    
    // Streak distribution (streaks are already validated by getAllHabits)
    for (const habit of allHabits) {
      const currentStreak = parseInt(habit.currentStreak || '0');
      
      if (currentStreak === 0) {
        streakDistribution['0']++;
      } else if (currentStreak <= 7) {
        streakDistribution['1-7']++;
      } else if (currentStreak <= 30) {
        streakDistribution['8-30']++;
      } else {
        streakDistribution['31+']++;
      }
    }
    
    return {
      totalHabits: allHabits.length,
      totalCompletions: allCompletions.length,
      completionsByCategory,
      completionsByDate,
      streakDistribution,
    };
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
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    
    const allHabits = await this.db.select().from(habits).orderBy(desc(habits.createdAt));
    
    // Calculate effective streaks (0 if broken)
    return allHabits.map(habit => {
      const completedToday = habit.lastCompletedDate === today;
      
      // Calculate effective streak (0 if broken)
      let currentStreak = habit.currentStreak;
      if (habit.lastCompletedDate && habit.lastCompletedDate !== today && habit.lastCompletedDate !== yesterdayStr) {
        currentStreak = '0'; // Broken streak
      }
      
      return {
        ...habit,
        completedToday,
        currentStreak,
      };
    });
  }

  async getHabit(id: string): Promise<Habit | undefined> {
    const result = await this.db.select().from(habits).where(eq(habits.id, id));
    if (!result[0]) return undefined;
    
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    
    const habit = result[0];
    
    // Calculate effective streak (0 if broken)
    let currentStreak = habit.currentStreak;
    if (habit.lastCompletedDate && habit.lastCompletedDate !== today && habit.lastCompletedDate !== yesterdayStr) {
      currentStreak = '0'; // Broken streak
    }
    
    return {
      ...habit,
      completedToday: habit.lastCompletedDate === today,
      currentStreak,
    };
  }

  async createHabit(insertHabit: InsertHabit): Promise<Habit> {
    // Get the highest display order
    const allHabits = await this.db.select().from(habits);
    const maxOrder = allHabits.length > 0 
      ? Math.max(...allHabits.map(h => h.displayOrder)) 
      : -1;
    
    const result = await this.db.insert(habits).values({
      ...insertHabit,
      reminderTime: insertHabit.reminderTime || null,
      completedToday: false,
      lastCompletedDate: null,
      currentStreak: "0",
      displayOrder: maxOrder + 1,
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

  async reorderHabits(habitOrder: { id: string; displayOrder: number }[]): Promise<void> {
    // Update each habit's display order in a transaction-like manner
    for (const { id, displayOrder } of habitOrder) {
      await this.db.update(habits)
        .set({ displayOrder })
        .where(eq(habits.id, id));
    }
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

  async getAchievements(habitId: string): Promise<Achievement[]> {
    return await this.db.select()
      .from(achievements)
      .where(eq(achievements.habitId, habitId))
      .orderBy(desc(achievements.achievedDate));
  }

  async createAchievement(achievement: InsertAchievement): Promise<Achievement> {
    const result = await this.db.insert(achievements).values({
      ...achievement,
      createdAt: new Date().toISOString(),
    }).returning();
    return result[0];
  }

  async hasAchievement(habitId: string, milestone: string): Promise<boolean> {
    const result = await this.db.select()
      .from(achievements)
      .where(eq(achievements.habitId, habitId));
    return result.some(a => a.milestone === milestone);
  }

  async getAnalytics() {
    const allHabits = await this.getAllHabits(); // This now resets broken streaks
    const allCompletions = await this.db.select().from(completionHistory);
    
    const completionsByCategory: Record<string, number> = {};
    const completionsByDate: Record<string, number> = {};
    const streakDistribution: Record<string, number> = {
      '0': 0,
      '1-7': 0,
      '8-30': 0,
      '31+': 0,
    };
    
    // Category completions
    for (const habit of allHabits) {
      const habitCompletions = allCompletions.filter(c => c.habitId === habit.id);
      completionsByCategory[habit.category] = (completionsByCategory[habit.category] || 0) + habitCompletions.length;
    }
    
    // Completions by date
    for (const completion of allCompletions) {
      completionsByDate[completion.completedDate] = (completionsByDate[completion.completedDate] || 0) + 1;
    }
    
    // Streak distribution (streaks are already validated by getAllHabits)
    for (const habit of allHabits) {
      const currentStreak = parseInt(habit.currentStreak || '0');
      
      if (currentStreak === 0) {
        streakDistribution['0']++;
      } else if (currentStreak <= 7) {
        streakDistribution['1-7']++;
      } else if (currentStreak <= 30) {
        streakDistribution['8-30']++;
      } else {
        streakDistribution['31+']++;
      }
    }
    
    return {
      totalHabits: allHabits.length,
      totalCompletions: allCompletions.length,
      completionsByCategory,
      completionsByDate,
      streakDistribution,
    };
  }
}

export const storage = process.env.DATABASE_URL ? new PgStorage() : new MemStorage();
