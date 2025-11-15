import { type User, type InsertUser, type Habit, type InsertHabit } from "@shared/schema";
import { randomUUID } from "crypto";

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
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private habits: Map<string, Habit>;

  constructor() {
    this.users = new Map();
    this.habits = new Map();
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
}

export const storage = new MemStorage();
