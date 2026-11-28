import { Alert } from "react-native";
import { getCategory } from "../constants/categories";
import { deleteEvent } from "../db";
import { cancelEventNotification, ordinal } from "../notifications";
import { CalendarEvent } from "../types";

export function getYearCount(
  event: CalendarEvent,
  year: number,
): number | null {
  if (event.startYear == null) return null;
  const count = year - event.startYear;
  return count > 0 ? count : null;
}

export function describeEvent(event: CalendarEvent, year: number): string {
  const { label } = getCategory(event.category);
  const count = getYearCount(event, year);
  if (count == null) return event.recurring ? `${label}, every year` : label;

  const noun =
    event.category === "birthday" || event.category === "anniversary"
      ? event.category
      : "year";
  return `${ordinal(count)} ${noun}`;
}

export function confirmDelete(id: number, onDeleted: () => void): void {
  Alert.alert("Delete event", "This action cannot be undone.", [
    { text: "Cancel", style: "cancel" },
    {
      text: "Delete",
      style: "destructive",
      onPress: () => {
        deleteEvent(id);
        cancelEventNotification(id).catch(() => {});
        onDeleted();
      },
    },
  ]);
}
