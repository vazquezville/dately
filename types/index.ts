export type EventCategory = "anniversary" | "birthday" | "memorial" | "custom";
export type ViewMode = "year" | "month" | "week" | "schedule";
// "unspecified" follows the system setting
export type Appearance = "unspecified" | "light" | "dark";

export interface CalendarEvent {
  id: number;
  title: string;
  date: string; // YYYY-MM-DD
  category: EventCategory;
  note: string | null;
  recurring: number; // 0 | 1 (SQLite boolean)
  startYear: number | null;
  createdAt: string;
}
