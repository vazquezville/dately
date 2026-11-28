import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { getAllEvents, getNotifyTime } from "./db";
import { CalendarEvent } from "./types";

// Android allows 500 alarms per app, this leaves some margin
const MAX_REMINDERS = 450;
const YEARS_AHEAD = 10;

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

type Reminder = {
  // Next time it fires, used to keep the soonest ones
  next: Date;
  request: Notifications.NotificationRequestInput;
};

function getEventReminders(
  event: CalendarEvent,
  hour: number,
  minute: number,
  now: Date,
): Reminder[] {
  const [year, month, day] = event.date.split("-").map(Number);
  const on = (y: number) => new Date(y, month - 1, day, hour, minute, 0);
  const androidChannel =
    Platform.OS === "android" ? { channelId: "dately-events" } : {};

  const reminder = (
    identifier: string,
    next: Date,
    count: number | null,
    trigger: Notifications.NotificationTriggerInput = {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: next,
    },
  ): Reminder => ({
    next,
    request: {
      identifier,
      content: {
        title: event.title,
        body:
          count != null && count > 0
            ? buildBody(event, count)
            : event.note?.trim() || categoryLabel(event.category),
        sound: true,
        ...androidChannel,
      },
      trigger,
    },
  });

  // Invalid dates never compare as future, so they are left out
  if (event.recurring !== 1) {
    const date = on(year);
    if (!(date > now)) return [];
    const count = event.startYear != null ? year - event.startYear : null;
    return [reminder(`event-${event.id}`, date, count)];
  }

  if (event.startYear == null) {
    // One repeating alarm covers every year
    const thisYear = on(now.getFullYear());
    const next = thisYear > now ? thisYear : on(now.getFullYear() + 1);
    if (!(next > now)) return [];
    return [
      reminder(`event-${event.id}`, next, null, {
        type: Notifications.SchedulableTriggerInputTypes.YEARLY,
        // Expo months are 0-11
        month: month - 1,
        day,
        hour,
        minute,
      }),
    ];
  }

  // One alarm per year so each body carries the right ordinal
  const reminders: Reminder[] = [];
  for (let i = 0; i < YEARS_AHEAD; i++) {
    const fireYear = now.getFullYear() + i;
    const count = fireYear - event.startYear;
    const date = on(fireYear);
    if (count > 0 && date > now) {
      reminders.push(reminder(`event-${event.id}-${fireYear}`, date, count));
    }
  }
  return reminders;
}

async function replaceReminders(): Promise<void> {
  const { hour, minute } = getNotifyTime();
  const now = new Date();
  const wanted = getAllEvents()
    .flatMap((event) => getEventReminders(event, hour, minute, now))
    .sort((a, b) => a.next.getTime() - b.next.getTime())
    .slice(0, MAX_REMINDERS);
  const wantedIds = new Set(wanted.map((r) => r.request.identifier));

  // Cancel leftovers first so the total never goes over the limit
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .filter((s) => !wantedIds.has(s.identifier))
      .map((s) => Notifications.cancelScheduledNotificationAsync(s.identifier)),
  );

  // Scheduling an existing identifier replaces it
  let failed = 0;
  await Promise.all(
    wanted.map((r) =>
      Notifications.scheduleNotificationAsync(r.request).catch(() => failed++),
    ),
  );
  if (failed > 0) throw new Error(`${failed} reminders could not be scheduled`);
}

let queue: Promise<unknown> = Promise.resolve();

// Syncs run one after another so quick changes never overlap
export function syncReminders(): Promise<void> {
  const run = queue.then(replaceReminders);
  queue = run.catch(() => {});
  return run;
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
