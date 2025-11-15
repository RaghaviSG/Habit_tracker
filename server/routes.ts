import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertHabitSchema, suggestionRequestSchema } from "@shared/schema";

// Rule-based AI suggestion engine
const habitSuggestions: Record<string, string[]> = {
  health: [
    "Drink 8 glasses of water",
    "Take vitamins daily",
    "Get 7-8 hours of sleep",
    "Eat a healthy breakfast",
    "Limit sugar intake",
    "Track daily calories",
  ],
  fitness: [
    "30-minute morning workout",
    "10,000 steps daily",
    "Stretch for 10 minutes",
    "Do 20 push-ups",
    "Evening yoga session",
    "Bike ride for 30 minutes",
  ],
  learning: [
    "Read for 30 minutes",
    "Learn a new word",
    "Watch educational video",
    "Practice coding daily",
    "Study a new language",
    "Complete one online course lesson",
  ],
  productivity: [
    "Plan tomorrow's tasks",
    "Review daily goals",
    "Clean workspace",
    "Inbox zero by evening",
    "No phone for first hour",
    "Time-block calendar",
  ],
  mindfulness: [
    "10-minute meditation",
    "Practice gratitude journaling",
    "Deep breathing exercises",
    "Mindful morning routine",
    "Evening reflection",
    "Digital detox hour",
  ],
  social: [
    "Call a friend or family",
    "Send appreciation message",
    "Join community event",
    "Random act of kindness",
    "Share a meal with someone",
    "Connect with old friend",
  ],
};

export async function registerRoutes(app: Express): Promise<Server> {
  // GET /api/habits - Get all habits
  app.get("/api/habits", async (req, res) => {
    try {
      const habits = await storage.getAllHabits();
      res.json(habits);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch habits" });
    }
  });

  // POST /api/habits - Create a new habit
  app.post("/api/habits", async (req, res) => {
    try {
      const validatedData = insertHabitSchema.parse(req.body);
      const habit = await storage.createHabit(validatedData);
      res.status(201).json(habit);
    } catch (error) {
      console.error("Validation error:", error);
      res.status(400).json({ error: "Invalid habit data", details: error });
    }
  });

  // PUT /api/habits/reorder - Reorder habits (must be before /:id route)
  app.put("/api/habits/reorder", async (req, res) => {
    try {
      const habitOrder = req.body as { id: string; displayOrder: number }[];
      
      if (!Array.isArray(habitOrder)) {
        return res.status(400).json({ error: "Invalid request body" });
      }

      await storage.reorderHabits(habitOrder);
      res.status(200).json({ success: true });
    } catch (error) {
      console.error("Reorder error:", error);
      res.status(500).json({ error: "Failed to reorder habits" });
    }
  });

  // PUT /api/habits/:id - Update an existing habit
  app.put("/api/habits/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const validatedData = insertHabitSchema.parse(req.body);
      const habit = await storage.updateHabit(id, validatedData);
      
      if (!habit) {
        return res.status(404).json({ error: "Habit not found" });
      }

      res.json(habit);
    } catch (error) {
      console.error("Update validation error:", error);
      res.status(400).json({ error: "Invalid habit data" });
    }
  });

  // PUT /api/habits/:id/complete - Mark habit as completed
  app.put("/api/habits/:id/complete", async (req, res) => {
    try {
      const { id } = req.params;
      const habit = await storage.completeHabit(id);
      
      if (!habit) {
        return res.status(404).json({ error: "Habit not found" });
      }

      // Check for milestone achievements
      const currentStreak = parseInt(habit.currentStreak || '0');
      const milestones = ['7', '30', '100'];
      const newAchievements = [];
      
      for (const milestone of milestones) {
        const milestoneNum = parseInt(milestone);
        if (currentStreak >= milestoneNum) {
          const hasAchievement = await storage.hasAchievement(id, milestone);
          if (!hasAchievement) {
            const achievement = await storage.createAchievement({
              habitId: id,
              milestone,
              achievedDate: new Date().toISOString().split('T')[0],
            });
            newAchievements.push(achievement);
          }
        }
      }

      res.json({ 
        habit,
        newAchievements,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to complete habit" });
    }
  });

  // GET /api/habits/:id/history - Get completion history for a habit
  app.get("/api/habits/:id/history", async (req, res) => {
    try {
      const { id } = req.params;
      
      // Verify habit exists
      const habit = await storage.getHabit(id);
      if (!habit) {
        return res.status(404).json({ error: "Habit not found" });
      }
      
      const history = await storage.getCompletionHistory(id);
      res.json(history);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch completion history" });
    }
  });

  // GET /api/achievements - Get all achievements for all habits
  app.get("/api/achievements", async (req, res) => {
    try {
      const habits = await storage.getAllHabits();
      const achievementsMap: Record<string, any[]> = {};
      
      for (const habit of habits) {
        const achievements = await storage.getAchievements(habit.id);
        achievementsMap[habit.id] = achievements;
      }
      
      res.json(achievementsMap);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch achievements" });
    }
  });

  // DELETE /api/habits/:id - Delete a habit
  app.delete("/api/habits/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteHabit(id);
      
      if (!deleted) {
        return res.status(404).json({ error: "Habit not found" });
      }

      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete habit" });
    }
  });

  // POST /api/suggest - Get AI-powered habit suggestions
  app.post("/api/suggest", async (req, res) => {
    try {
      const { category } = suggestionRequestSchema.parse(req.body);
      const categoryLower = category.toLowerCase();
      
      const suggestions = habitSuggestions[categoryLower] || [];
      
      if (suggestions.length === 0) {
        return res.status(400).json({ 
          error: "Invalid category",
          suggestions: []
        });
      }

      // Return 3-5 random suggestions
      const numSuggestions = Math.min(5, suggestions.length);
      const shuffled = [...suggestions].sort(() => Math.random() - 0.5);
      const selected = shuffled.slice(0, numSuggestions);

      res.json({ 
        category,
        suggestions: selected
      });
    } catch (error) {
      res.status(400).json({ error: "Invalid request data" });
    }
  });

  // GET /api/analytics - Get analytics data
  app.get("/api/analytics", async (_req, res) => {
    try {
      const analytics = await storage.getAnalytics();
      res.json(analytics);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch analytics" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
