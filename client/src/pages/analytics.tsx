import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { ArrowLeft, TrendingUp, Users, Award, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ThemeToggle } from "@/components/theme-toggle";
import { BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

interface Analytics {
  totalHabits: number;
  totalCompletions: number;
  completionsByCategory: Record<string, number>;
  completionsByDate: Record<string, number>;
  streakDistribution: Record<string, number>;
}

export default function Analytics() {
  const { data: analytics, isLoading } = useQuery<Analytics>({
    queryKey: ["/api/analytics"],
  });

  const getCategoryData = () => {
    if (!analytics) return [];
    return Object.entries(analytics.completionsByCategory).map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      completions: value,
    }));
  };

  const getDateData = () => {
    if (!analytics) return [];
    const sorted = Object.entries(analytics.completionsByDate)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-14);
    return sorted.map(([date, count]) => ({
      date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      completions: count,
    }));
  };

  const getStreakData = () => {
    if (!analytics) return [];
    return Object.entries(analytics.streakDistribution).map(([range, count]) => ({
      range,
      count,
    }));
  };

  const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <Link href="/dashboard" data-testid="link-back-dashboard">
              <Button variant="ghost" size="icon" data-testid="button-back">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-foreground" data-testid="text-page-title">Analytics</h1>
              <p className="text-muted-foreground mt-1">Track your progress and insights</p>
            </div>
          </div>
          <ThemeToggle />
        </div>

        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
          </div>
        ) : (
          <>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
              <Card data-testid="card-total-habits">
                <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                  <h3 className="text-sm font-medium text-muted-foreground">Total Habits</h3>
                  <Users className="w-4 h-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="text-total-habits">{analytics?.totalHabits || 0}</div>
                  <p className="text-xs text-muted-foreground mt-1">Active habits being tracked</p>
                </CardContent>
              </Card>

              <Card data-testid="card-total-completions">
                <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                  <h3 className="text-sm font-medium text-muted-foreground">Total Completions</h3>
                  <Award className="w-4 h-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="text-total-completions">{analytics?.totalCompletions || 0}</div>
                  <p className="text-xs text-muted-foreground mt-1">All-time completed habits</p>
                </CardContent>
              </Card>

              <Card data-testid="card-avg-completions">
                <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                  <h3 className="text-sm font-medium text-muted-foreground">Avg per Habit</h3>
                  <TrendingUp className="w-4 h-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="text-avg-completions">
                    {analytics?.totalHabits ? Math.round((analytics.totalCompletions / analytics.totalHabits) * 10) / 10 : 0}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Completions per habit</p>
                </CardContent>
              </Card>

              <Card data-testid="card-active-streaks">
                <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                  <h3 className="text-sm font-medium text-muted-foreground">Active Streaks</h3>
                  <BarChart3 className="w-4 h-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="text-active-streaks">
                    {analytics?.streakDistribution ? 
                      (analytics.streakDistribution['1-7'] || 0) + 
                      (analytics.streakDistribution['8-30'] || 0) + 
                      (analytics.streakDistribution['31+'] || 0) : 
                      0}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Habits with ongoing streaks</p>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-2 mb-8">
              <Card data-testid="card-completions-trend">
                <CardHeader>
                  <h3 className="text-lg font-semibold">Completions Over Time</h3>
                  <p className="text-sm text-muted-foreground">Last 14 days</p>
                </CardHeader>
                <CardContent>
                  {getDateData().length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={getDateData()}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" />
                        <YAxis stroke="hsl(var(--muted-foreground))" />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: 'hsl(var(--card))', 
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px'
                          }}
                        />
                        <Line type="monotone" dataKey="completions" stroke="hsl(var(--primary))" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                      No completion data yet
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card data-testid="card-category-breakdown">
                <CardHeader>
                  <h3 className="text-lg font-semibold">Completions by Category</h3>
                  <p className="text-sm text-muted-foreground">Distribution across categories</p>
                </CardHeader>
                <CardContent>
                  {getCategoryData().length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={getCategoryData()}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          outerRadius={80}
                          fill="hsl(var(--primary))"
                          dataKey="completions"
                        >
                          {getCategoryData().map((_, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: 'hsl(var(--card))', 
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px'
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                      No category data yet
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <Card data-testid="card-streak-distribution">
              <CardHeader>
                <h3 className="text-lg font-semibold">Streak Distribution</h3>
                <p className="text-sm text-muted-foreground">How your habits are performing</p>
              </CardHeader>
              <CardContent>
                {getStreakData().length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={getStreakData()}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="range" stroke="hsl(var(--muted-foreground))" />
                      <YAxis stroke="hsl(var(--muted-foreground))" />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--card))', 
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px'
                        }}
                      />
                      <Legend />
                      <Bar dataKey="count" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                    No streak data yet
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
