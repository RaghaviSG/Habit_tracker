export interface NotificationPermissionResult {
  granted: boolean;
  denied: boolean;
  default: boolean;
}

export async function requestNotificationPermission(): Promise<NotificationPermissionResult> {
  if (!("Notification" in window)) {
    console.warn("This browser does not support notifications");
    return { granted: false, denied: true, default: false };
  }

  const permission = await Notification.requestPermission();
  
  return {
    granted: permission === "granted",
    denied: permission === "denied",
    default: permission === "default",
  };
}

export function checkNotificationPermission(): NotificationPermissionResult {
  if (!("Notification" in window)) {
    return { granted: false, denied: true, default: false };
  }

  return {
    granted: Notification.permission === "granted",
    denied: Notification.permission === "denied",
    default: Notification.permission === "default",
  };
}

export interface ScheduledReminder {
  timeoutId: number;
  habitName: string;
  time: string;
  cancel: () => void;
}

export function scheduleRecurringNotification(habitName: string, time: string): ScheduledReminder | null {
  const permission = checkNotificationPermission();
  
  if (!permission.granted) {
    console.warn("Notification permission not granted");
    return null;
  }

  let currentTimeoutId: number | null = null;
  let cancelled = false;

  const scheduleNext = () => {
    if (cancelled) return;

    // Parse time (HH:MM format)
    const [hours, minutes] = time.split(":").map(Number);
    
    const now = new Date();
    const scheduledTime = new Date();
    scheduledTime.setHours(hours, minutes, 0, 0);

    // If the time has already passed today, schedule for tomorrow
    if (scheduledTime <= now) {
      scheduledTime.setDate(scheduledTime.getDate() + 1);
    }

    const timeUntilNotification = scheduledTime.getTime() - now.getTime();

    currentTimeoutId = window.setTimeout(() => {
      if (cancelled) return;
      showNotification(habitName);
      // Schedule next occurrence
      scheduleNext();
    }, timeUntilNotification);
  };

  // Start the scheduling chain
  scheduleNext();

  const reminder: ScheduledReminder = {
    timeoutId: currentTimeoutId!,
    habitName,
    time,
    cancel: () => {
      cancelled = true;
      if (currentTimeoutId !== null) {
        window.clearTimeout(currentTimeoutId);
        currentTimeoutId = null;
      }
    },
  };

  return reminder;
}

export function showNotification(habitName: string): void {
  const permission = checkNotificationPermission();
  
  if (!permission.granted) {
    console.warn("Notification permission not granted");
    return;
  }

  new Notification("HabitFlow Reminder", {
    body: `Time to complete your habit: ${habitName}`,
    icon: "/icon-192.png",
    badge: "/icon-192.png",
    tag: `habit-${habitName}`,
    requireInteraction: false,
  });
}

// Legacy function for backward compatibility
export function cancelNotification(timeoutId: number | null): void {
  if (timeoutId !== null) {
    window.clearTimeout(timeoutId);
  }
}

export function cancelReminder(reminder: ScheduledReminder | null): void {
  if (reminder) {
    reminder.cancel();
  }
}
