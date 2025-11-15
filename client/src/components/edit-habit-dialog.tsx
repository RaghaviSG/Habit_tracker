import { useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Bell } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { insertHabitSchema, type InsertHabit, type Habit } from "@shared/schema";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

interface EditHabitDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  habit: Habit | null;
}

export default function EditHabitDialog({ open, onOpenChange, habit }: EditHabitDialogProps) {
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

  useEffect(() => {
    if (habit) {
      form.reset({
        name: habit.name,
        category: habit.category,
        frequency: habit.frequency,
        reminderTime: habit.reminderTime || "",
      });
    }
  }, [habit, form]);

  const updateMutation = useMutation({
    mutationFn: async (data: InsertHabit) => {
      if (!habit) throw new Error("No habit selected");
      return await apiRequest("PUT", `/api/habits/${habit.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/habits"] });
      toast({
        title: "Habit updated!",
        description: "Your habit has been updated successfully.",
      });
      onOpenChange(false);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update habit",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertHabit) => {
    updateMutation.mutate(data);
  };

  const defaultCategories = ["health", "fitness", "learning", "productivity", "mindfulness", "social"];
  
  const categories = habit && !defaultCategories.includes(habit.category) 
    ? [...defaultCategories, habit.category]
    : defaultCategories;
  const frequencies = [
    { value: "daily", label: "Daily" },
    { value: "weekly", label: "Weekly" },
    { value: "monthly", label: "Monthly" },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg" data-testid="dialog-edit-habit">
        <DialogHeader>
          <DialogTitle className="text-2xl">Edit Habit</DialogTitle>
          <DialogDescription>
            Update your habit details to better match your goals
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-semibold">Habit Name</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="e.g., Morning workout"
                      className="h-11"
                      data-testid="input-edit-habit-name"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-semibold">Category</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                    data-testid="select-edit-category"
                  >
                    <FormControl>
                      <SelectTrigger className="h-11">
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem
                          key={cat}
                          value={cat}
                          data-testid={`option-edit-${cat}`}
                        >
                          {cat.charAt(0).toUpperCase() + cat.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="frequency"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-semibold">Frequency</FormLabel>
                  <FormControl>
                    <div className="flex gap-3">
                      {frequencies.map((freq) => (
                        <Button
                          key={freq.value}
                          type="button"
                          variant={field.value === freq.value ? "default" : "outline"}
                          onClick={() => field.onChange(freq.value)}
                          className="flex-1 h-11"
                          data-testid={`button-edit-frequency-${freq.value}`}
                        >
                          {freq.label}
                        </Button>
                      ))}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="reminderTime"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-semibold flex items-center gap-2">
                    <Bell className="w-4 h-4" />
                    Daily Reminder (Optional)
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="time"
                      {...field}
                      value={field.value || ""}
                      className="h-11"
                      data-testid="input-edit-reminder-time"
                    />
                  </FormControl>
                  <p className="text-xs text-muted-foreground">
                    Get a browser notification to complete your habit at this time
                  </p>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="flex-1 h-11"
                data-testid="button-cancel-edit"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={updateMutation.isPending}
                className="flex-1 h-11"
                data-testid="button-save-habit"
              >
                {updateMutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
