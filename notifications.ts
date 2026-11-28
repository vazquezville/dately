import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { CalendarEvent } from "./types";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function requestNotificationPermissions(): Promise<boolean> {
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === "granted") return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === "granted";
}

export function setupAndroidChannel(): void {
  if (Platform.OS === "android") {
    Notifications.setNotificationChannelAsync("dately-events", {
      name: "Event Reminders",
      importance: Notifications.AndroidImportance.DEFAULT,
      sound: "default",
    });
  }
}

export async function scheduleEventNotification(
  event: CalendarEvent,
  hour: number,
  minute: number,
): Promise<void> {
  await cancelEventNotification(event.id);

  const [year, month, day] = event.date.split("-").map(Number);
  const now = new Date();

  const androidChannel =
    Platform.OS === "android" ? { channelId: "dately-events" } : {};

  if (event.recurring === 1 && event.startYear != null) {
    // Schedule individual DATE triggers for each of the next 10 years, so we can bake the correct ordinal into each notification body
    const currentYear = now.getFullYear();
    for (let i = 0; i < 10; i++) {
      const fireYear = currentYear + i;
      const count = fireYear - event.startYear;
      if (count <= 0) continue;
      const fireDate = new Date(fireYear, month - 1, day, hour, minute, 0);
      if (fireDate <= now) continue;
      await Notifications.scheduleNotificationAsync({
        identifier: `event-${event.id}-${fireYear}`,
        content: {
          title: event.title,
          body: buildBody(event, count),
          sound: true,
          ...androidChannel,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: fireDate,
        },
      });
    }
  } else if (event.recurring === 1) {
    // No start_year — use repeating YEARLY trigger with static body
    await Notifications.scheduleNotificationAsync({
      identifier: `event-${event.id}`,
      content: {
        title: event.title,
        body: event.note?.trim() || categoryLabel(event.category),
        sound: true,
        ...androidChannel,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.YEARLY,
        // Expo months are 0-11
        month: month - 1,
        day,
        hour,
        minute,
      },
    });
  } else {
    // Non-recurring single DATE trigger
    const fireDate = new Date(year, month - 1, day, hour, minute, 0);
    if (fireDate <= now) return;
    const count = event.startYear != null ? year - event.startYear : null;
    const body =
      count != null && count > 0
        ? buildBody(event, count)
        : event.note?.trim() || categoryLabel(event.category);
    await Notifications.scheduleNotificationAsync({
      identifier: `event-${event.id}`,
      content: { title: event.title, body, sound: true, ...androidChannel },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: fireDate,
      },
    });
  }
}

export async function cancelEventNotification(id: number): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(`event-${id}`).catch(
    () => {},
  );
  const currentYear = new Date().getFullYear();
  for (let i = -1; i < 11; i++) {
    await Notifications.cancelScheduledNotificationAsync(
      `event-${id}-${currentYear + i}`,
    ).catch(() => {});
  }
}

export async function rescheduleAllNotifications(
  events: CalendarEvent[],
  hour: number,
  minute: number,
): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  await Promise.all(
    events.map((e) => scheduleEventNotification(e, hour, minute)),
  );
}

export function ordinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return `${n}${s[(v - 20) % 10] ?? s[v] ?? s[0]}`;
}

function buildBody(event: CalendarEvent, count: number): string {
  const ord = ordinal(count);
  switch (event.category) {
    case "birthday":
      return `${ord} birthday`;
    case "anniversary":
      return `${ord} anniversary`;
    case "memorial":
      return `${ord} year`;
    default:
      return `${ord} year`;
  }
}

function categoryLabel(category: string): string {
  const labels: Record<string, string> = {
    anniversary: "Anniversary",
    birthday: "Birthday",
    memorial: "Memorial",
    custom: "Custom event",
  };
  return labels[category] ?? "Event reminder";
}
