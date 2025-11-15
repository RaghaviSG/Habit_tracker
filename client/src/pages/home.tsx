import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Sparkles, Target, TrendingUp, CheckCircle2 } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import heroImage from "@assets/generated_images/Hero_growth_progress_illustration_5d0dfb9c.png";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation Header */}
      <header className="absolute top-0 left-0 right-0 z-20 border-b border-white/10 backdrop-blur-sm bg-black/20">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">HabitFlow</h2>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link href="/dashboard" data-testid="link-nav-dashboard">
              <Button variant="outline" className="border-white/20 text-white hover:bg-white/10" data-testid="button-nav-dashboard">
                Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section
        className="relative flex items-center justify-center overflow-hidden"
        style={{ height: "70vh", minHeight: "500px" }}
      >
        {/* Background Image with Dark Wash */}
        <div className="absolute inset-0">
          <img
            src={heroImage}
            alt="Growth and progress illustration"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-black/70" />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
          <div className="backdrop-blur-sm bg-white/10 rounded-xl p-8 md:p-12 border border-white/20">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
              Build Better Habits,
              <br />
              One Day at a Time
            </h1>
            <p className="text-lg md:text-xl text-white/90 mb-8 max-w-2xl mx-auto leading-relaxed">
              Track your daily habits, build meaningful streaks, and achieve your goals with intelligent AI-powered suggestions
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link href="/dashboard" data-testid="link-get-started">
                <Button
                  size="lg"
                  className="px-8 py-6 text-lg font-semibold rounded-lg shadow-lg"
                  data-testid="button-get-started"
                >
                  Get Started
                </Button>
              </Link>
              <a
                href="#features"
                className="text-white/90 hover:text-white font-medium text-lg transition-colors"
                data-testid="link-learn-more"
              >
                Learn More →
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-16 md:py-24 px-6 bg-background">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 text-foreground">
            Everything You Need to Succeed
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <Card className="hover-elevate active-elevate-2" data-testid="card-feature-tracking">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <CheckCircle2 className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3 text-card-foreground">
                  Simple Habit Tracking
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  Effortlessly track your daily, weekly, or monthly habits with an intuitive interface designed for consistency
                </p>
              </CardContent>
            </Card>

            {/* Feature 2 */}
            <Card className="hover-elevate active-elevate-2" data-testid="card-feature-streaks">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <TrendingUp className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3 text-card-foreground">
                  Streak Tracking
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  Stay motivated with visual streak counters that celebrate your progress and encourage daily commitment
                </p>
              </CardContent>
            </Card>

            {/* Feature 3 */}
            <Card className="hover-elevate active-elevate-2" data-testid="card-feature-ai">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Sparkles className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3 text-card-foreground">
                  AI Suggestions
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  Get intelligent habit recommendations based on your chosen categories to help you discover new goals
                </p>
              </CardContent>
            </Card>
          </div>

          {/* AI Showcase Section */}
          <div className="mt-16 text-center">
            <Card className="max-w-3xl mx-auto border-primary/20" data-testid="card-ai-showcase">
              <CardContent className="p-8 md:p-12">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
                  <Target className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-2xl md:text-3xl font-bold mb-4 text-card-foreground">
                  Intelligent Habit Recommendations
                </h3>
                <p className="text-lg text-muted-foreground leading-relaxed mb-6">
                  Our smart suggestion engine analyzes your selected categories and recommends personalized habits tailored to your lifestyle and goals
                </p>
                <Link href="/dashboard" data-testid="link-try-now">
                  <Button variant="outline" size="lg" className="px-8" data-testid="button-try-now">
                    Try It Now
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-border bg-card">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <p className="text-muted-foreground">
            <span className="font-semibold text-foreground">HabitFlow</span> - Build better habits, one day at a time
          </p>
        </div>
      </footer>
    </div>
  );
}
