import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Habit } from "@shared/schema";
import {
  requestNotificationPermission,
  checkNotificationPermission,
  scheduleRecurringNotification,
  cancelReminder,
  type ScheduledReminder,
} from "@/lib/notifications";

export function useHabitReminders() {
  const [permissionGranted, setPermissionGranted] = useState(false);
  const scheduledReminders = useRef<Map<string, ScheduledReminder>>(new Map());

  const { data: habits } = useQuery<Habit[]>({
    queryKey: ["/api/habits"],
  });

  // Check initial permission status
  useEffect(() => {
    const permission = checkNotificationPermission();
    setPermissionGranted(permission.granted);
  }, []);

  // Request permission on mount if needed
  useEffect(() => {
    const initPermission = async () => {
      const permission = checkNotificationPermission();
      if (permission.default) {
        const result = await requestNotificationPermission();
        setPermissionGranted(result.granted);
      }
    };
    initPermission();
  }, []);

  // Schedule/reschedule notifications when habits change
  useEffect(() => {
    if (!habits || !permissionGranted) return;

    // Cancel all existing reminders
    scheduledReminders.current.forEach((reminder) => {
      cancelReminder(reminder);
    });
    scheduledReminders.current.clear();

    // Schedule new reminders for habits with reminder times
    habits.forEach((habit) => {
      if (habit.reminderTime) {
        const reminder = scheduleRecurringNotification(habit.name, habit.reminderTime);
        if (reminder !== null) {
          scheduledReminders.current.set(habit.id, reminder);
        }
      }
    });

    // Cleanup on unmount
    return () => {
      scheduledReminders.current.forEach((reminder) => {
        cancelReminder(reminder);
      });
      scheduledReminders.current.clear();
    };
  }, [habits, permissionGranted]);

  const requestPermission = async () => {
    const result = await requestNotificationPermission();
    setPermissionGranted(result.granted);
    return result;
  };

  return {
    permissionGranted,
    requestPermission,
  };
}
