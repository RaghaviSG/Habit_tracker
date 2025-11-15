import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { Plus, Trash2, CheckCircle2, Circle, Flame, Calendar, Target, Pencil, BarChart3, Trophy, Award, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Habit } from "@shared/schema";
import AddHabitDialog from "@/components/add-habit-dialog";
import EditHabitDialog from "@/components/edit-habit-dialog";
import CompletionHistoryComponent from "@/components/completion-history";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function Dashboard() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [deleteHabitId, setDeleteHabitId] = useState<string | null>(null);
  const { toast } = useToast();

  // Fetch habits
  const { data: habits, isLoading } = useQuery<Habit[]>({
    queryKey: ["/api/habits"],
  });

  // Fetch achievements
  const { data: achievementsMap } = useQuery<Record<string, any[]>>({
    queryKey: ["/api/achievements"],
  });

  // Complete habit mutation
  const completeMutation = useMutation({
    mutationFn: async (habitId: string) => {
      return await apiRequest("PUT", `/api/habits/${habitId}/complete`, {});
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/habits"] });
      queryClient.invalidateQueries({ queryKey: ["/api/achievements"] });
      
      // Check for new achievements
      if (data.newAchievements && data.newAchievements.length > 0) {
        data.newAchievements.forEach((achievement: any) => {
          const milestone = parseInt(achievement.milestone);
          toast({
            title: `Milestone Achieved!`,
            description: `Congratulations! You've reached a ${milestone}-day streak!`,
            duration: 5000,
          });
        });
      } else {
        toast({
          title: "Habit completed!",
          description: "Great job on building your streak!",
        });
      }
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to complete habit",
        variant: "destructive",
      });
    },
  });

  // Delete habit mutation
  const deleteMutation = useMutation({
    mutationFn: async (habitId: string) => {
      return await apiRequest("DELETE", `/api/habits/${habitId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/habits"] });
      setDeleteHabitId(null);
      toast({
        title: "Habit deleted",
        description: "The habit has been removed",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete habit",
        variant: "destructive",
      });
    },
  });

  // Calculate stats
  const totalHabits = habits?.length || 0;
  const completedToday = habits?.filter((h) => h.completedToday).length || 0;
  const totalStreak = habits?.reduce((sum, h) => sum + parseInt(h.currentStreak || "0"), 0) || 0;
  const weeklyProgress = totalHabits > 0 ? Math.round((completedToday / totalHabits) * 100) : 0;

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      health: "bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20",
      fitness: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20",
      learning: "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20",
      productivity: "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20",
      mindfulness: "bg-pink-500/10 text-pink-700 dark:text-pink-400 border-pink-500/20",
      social: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border-cyan-500/20",
    };
    return colors[category.toLowerCase()] || "bg-gray-500/10 text-gray-700 dark:text-gray-400 border-gray-500/20";
  };

  const getFrequencyLabel = (frequency: string) => {
    const labels: Record<string, string> = {
      daily: "Daily",
      weekly: "Weekly",
      monthly: "Monthly",
    };
    return labels[frequency.toLowerCase()] || frequency;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">My Habits</h1>
            <p className="text-sm text-muted-foreground">Track your daily progress</p>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link href="/analytics" data-testid="link-analytics">
              <Button variant="outline" size="default" className="gap-2" data-testid="button-analytics">
                <BarChart3 className="w-4 h-4" />
                <span className="hidden sm:inline">Analytics</span>
              </Button>
            </Link>
            <Button
              onClick={() => setIsAddDialogOpen(true)}
              size="default"
              className="gap-2"
              data-testid="button-add-habit"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Add Habit</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-8 md:py-12">
        {/* Stats Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8 md:mb-12">
          <Card data-testid="card-stat-total">
            <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
              <p className="text-sm font-medium text-muted-foreground">Total Habits</p>
              <Target className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-foreground" data-testid="text-total-habits">
                {totalHabits}
              </p>
            </CardContent>
          </Card>

          <Card data-testid="card-stat-completed">
            <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
              <p className="text-sm font-medium text-muted-foreground">Completed Today</p>
              <CheckCircle2 className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-primary" data-testid="text-completed-today">
                {completedToday}
              </p>
            </CardContent>
          </Card>

          <Card data-testid="card-stat-streak">
            <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
              <p className="text-sm font-medium text-muted-foreground">Total Streak</p>
              <Flame className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-orange-600 dark:text-orange-500" data-testid="text-total-streak">
                {totalStreak}
              </p>
            </CardContent>
          </Card>

          <Card data-testid="card-stat-progress">
            <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
              <p className="text-sm font-medium text-muted-foreground">Today's Progress</p>
              <Calendar className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-foreground" data-testid="text-weekly-progress">
                {weeklyProgress}%
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Habits List */}
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-foreground">Your Habits</h2>

          {isLoading ? (
            <div className="space-y-4" data-testid="loading-habits">
              {[1, 2, 3].map((i) => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <Skeleton className="w-10 h-10 rounded-lg" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-5 w-48" />
                        <Skeleton className="h-4 w-24" />
                      </div>
                      <Skeleton className="h-8 w-16" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : habits && habits.length > 0 ? (
            <div className="space-y-4" data-testid="habit-list">
              {habits.map((habit) => (
                <Card
                  key={habit.id}
                  className="hover-elevate transition-all"
                  data-testid={`card-habit-${habit.id}`}
                >
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      {/* Checkbox */}
                      <button
                        onClick={() => !habit.completedToday && completeMutation.mutate(habit.id)}
                        disabled={habit.completedToday || completeMutation.isPending}
                        className={`flex-shrink-0 w-10 h-10 rounded-lg border-2 flex items-center justify-center transition-all ${
                          habit.completedToday
                            ? "bg-primary border-primary text-primary-foreground"
                            : "border-input hover:border-primary hover:bg-primary/5"
                        }`}
                        data-testid={`button-complete-${habit.id}`}
                      >
                        {habit.completedToday ? (
                          <CheckCircle2 className="w-6 h-6" />
                        ) : (
                          <Circle className="w-6 h-6" />
                        )}
                      </button>

                      {/* Habit Info */}
                      <div className="flex-1 min-w-0">
                        <h3
                          className={`text-lg font-semibold mb-2 ${
                            habit.completedToday ? "text-muted-foreground line-through" : "text-foreground"
                          }`}
                          data-testid={`text-habit-name-${habit.id}`}
                        >
                          {habit.name}
                        </h3>
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge
                            variant="outline"
                            className={`${getCategoryColor(habit.category)} border`}
                            data-testid={`badge-category-${habit.id}`}
                          >
                            {habit.category}
                          </Badge>
                          <span className="text-sm text-muted-foreground" data-testid={`text-frequency-${habit.id}`}>
                            {getFrequencyLabel(habit.frequency)}
                          </span>
                          {/* Achievement Badges */}
                          {achievementsMap && achievementsMap[habit.id] && (
                            <>
                              {achievementsMap[habit.id].some((a: any) => a.milestone === '100') && (
                                <Badge variant="outline" className="bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/20" data-testid={`badge-achievement-100-${habit.id}`}>
                                  <Trophy className="w-3 h-3 mr-1" />
                                  100 Days
                                </Badge>
                              )}
                              {achievementsMap[habit.id].some((a: any) => a.milestone === '30') && (
                                <Badge variant="outline" className="bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20" data-testid={`badge-achievement-30-${habit.id}`}>
                                  <Award className="w-3 h-3 mr-1" />
                                  30 Days
                                </Badge>
                              )}
                              {achievementsMap[habit.id].some((a: any) => a.milestone === '7') && (
                                <Badge variant="outline" className="bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20" data-testid={`badge-achievement-7-${habit.id}`}>
                                  <Star className="w-3 h-3 mr-1" />
                                  7 Days
                                </Badge>
                              )}
                            </>
                          )}
                        </div>
                      </div>

                      {/* Streak & Actions */}
                      <div className="flex items-center gap-2">
                        <div className="text-right hidden sm:block">
                          <div className="flex items-center gap-1 text-orange-600 dark:text-orange-500">
                            <Flame className="w-4 h-4" />
                            <span className="font-bold" data-testid={`text-streak-${habit.id}`}>
                              {habit.currentStreak}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground">day streak</p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setEditingHabit(habit);
                            setIsEditDialogOpen(true);
                          }}
                          className="text-muted-foreground flex-shrink-0"
                          data-testid={`button-edit-${habit.id}`}
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeleteHabitId(habit.id)}
                          className="text-muted-foreground hover:text-destructive flex-shrink-0"
                          data-testid={`button-delete-${habit.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    {/* Completion History */}
                    <CompletionHistoryComponent habitId={habit.id} />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="border-dashed" data-testid="empty-state">
              <CardContent className="p-12 text-center">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                  <Target className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-2 text-foreground">No habits yet</h3>
                <p className="text-muted-foreground mb-6">
                  Start building better habits by adding your first one
                </p>
                <Button onClick={() => setIsAddDialogOpen(true)} data-testid="button-add-first-habit">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Your First Habit
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      {/* Add Habit Dialog */}
      <AddHabitDialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen} />

      {/* Edit Habit Dialog */}
      <EditHabitDialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen} habit={editingHabit} />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteHabitId} onOpenChange={() => setDeleteHabitId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Habit</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this habit? This action cannot be undone and you will lose all progress.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteHabitId && deleteMutation.mutate(deleteHabitId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Floating Add Button (Mobile) */}
      <Button
        onClick={() => setIsAddDialogOpen(true)}
        size="icon"
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full shadow-lg sm:hidden"
        data-testid="button-add-habit-floating"
      >
        <Plus className="w-6 h-6" />
      </Button>
    </div>
  );
}
