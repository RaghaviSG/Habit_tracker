import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Sparkles, Loader2, Bell } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { insertHabitSchema, type InsertHabit } from "@shared/schema";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

interface AddHabitDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function AddHabitDialog({ open, onOpenChange }: AddHabitDialogProps) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const { toast } = useToast();

  const form = useForm<InsertHabit>({
    resolver: zodResolver(insertHabitSchema),
    defaultValues: {
      name: "",
      category: "",
      frequency: "daily",
      reminderTime: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertHabit) => {
      return await apiRequest("POST", "/api/habits", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/habits"] });
      toast({
        title: "Habit created!",
        description: "Your new habit has been added successfully.",
      });
      form.reset();
      setSuggestions([]);
      onOpenChange(false);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create habit",
        variant: "destructive",
      });
    },
  });

  const getSuggestions = async () => {
    const category = form.getValues("category");
    if (!category) {
      toast({
        title: "Select a category",
        description: "Please select a category to get AI suggestions",
        variant: "destructive",
      });
      return;
    }

    setIsLoadingSuggestions(true);
    try {
      const response = await fetch("/api/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category }),
      });

      if (!response.ok) throw new Error("Failed to get suggestions");

      const data = await response.json();
      setSuggestions(data.suggestions || []);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to get AI suggestions",
        variant: "destructive",
      });
    } finally {
      setIsLoadingSuggestions(false);
    }
  };

  const onSubmit = (data: InsertHabit) => {
    createMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto" data-testid="dialog-add-habit">
        <DialogHeader>
          <DialogTitle className="text-2xl">Add New Habit</DialogTitle>
          <DialogDescription>
            Create a new habit to track your progress and build consistency
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Habit Name */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Habit Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., Morning meditation"
                      {...field}
                      className="rounded-lg"
                      data-testid="input-habit-name"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Category */}
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="rounded-lg" data-testid="select-category">
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="health" data-testid="option-health">Health</SelectItem>
                      <SelectItem value="fitness" data-testid="option-fitness">Fitness</SelectItem>
                      <SelectItem value="learning" data-testid="option-learning">Learning</SelectItem>
                      <SelectItem value="productivity" data-testid="option-productivity">Productivity</SelectItem>
                      <SelectItem value="mindfulness" data-testid="option-mindfulness">Mindfulness</SelectItem>
                      <SelectItem value="social" data-testid="option-social">Social</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Frequency */}
            <FormField
              control={form.control}
              name="frequency"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Frequency</FormLabel>
                  <div className="flex gap-2">
                    {["daily", "weekly", "monthly"].map((freq) => (
                      <Button
                        key={freq}
                        type="button"
                        variant={field.value === freq ? "default" : "outline"}
                        onClick={() => field.onChange(freq)}
                        className="flex-1 rounded-lg"
                        data-testid={`button-frequency-${freq}`}
                      >
                        {freq.charAt(0).toUpperCase() + freq.slice(1)}
                      </Button>
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Reminder Time */}
            <FormField
              control={form.control}
              name="reminderTime"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <Bell className="w-4 h-4" />
                    Daily Reminder (Optional)
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="time"
                      {...field}
                      value={field.value || ""}
                      className="rounded-lg"
                      data-testid="input-reminder-time"
                    />
                  </FormControl>
                  <p className="text-xs text-muted-foreground">
                    Get a browser notification to complete your habit at this time
                  </p>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* AI Suggestions */}
            <div className="space-y-4">
              <Separator />
              <div>
                <Label className="text-base font-semibold mb-2 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  AI Habit Suggestions
                </Label>
                <p className="text-sm text-muted-foreground mb-4">
                  Get personalized habit recommendations based on your selected category
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={getSuggestions}
                  disabled={isLoadingSuggestions}
                  className="w-full rounded-lg"
                  data-testid="button-get-suggestions"
                >
                  {isLoadingSuggestions ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Loading suggestions...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      Get AI Suggestions
                    </>
                  )}
                </Button>
              </div>

              {suggestions.length > 0 && (
                <div className="space-y-2" data-testid="suggestions-list">
                  <p className="text-sm font-medium">Suggested habits:</p>
                  <div className="flex flex-wrap gap-2">
                    {suggestions.map((suggestion, index) => (
                      <Badge
                        key={index}
                        variant="secondary"
                        className="cursor-pointer hover-elevate active-elevate-2 px-3 py-2"
                        onClick={() => form.setValue("name", suggestion)}
                        data-testid={`suggestion-${index}`}
                      >
                        {suggestion}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Form Actions */}
            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  form.reset();
                  setSuggestions([]);
                  onOpenChange(false);
                }}
                className="flex-1 rounded-lg"
                data-testid="button-cancel"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createMutation.isPending}
                className="flex-1 rounded-lg"
                data-testid="button-create-habit"
              >
                {createMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Create Habit"
                )}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
