import * as SQLite from "expo-sqlite";
import { Appearance, CalendarEvent, EventCategory } from "../types";
import { parseStartYear } from "../utils/date";

const db = SQLite.openDatabaseSync("dately.db");

export function initDB(): void {
  db.execSync(
    `CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      date TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'custom',
      note TEXT,
      recurring INTEGER NOT NULL DEFAULT 0,
      createdAt TEXT NOT NULL
    );`,
  );
  db.execSync(`CREATE INDEX IF NOT EXISTS idxEventsDate ON events(date);`);
  db.execSync(
    `CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);`,
  );
  // Migration: add startYear for existing installs
  try {
    db.execSync(`ALTER TABLE events ADD COLUMN startYear INTEGER`);
  } catch {}
}

export function getEventsForMonth(
  year: number,
  month: number,
): CalendarEvent[] {
  const monthStr = String(month).padStart(2, "0");
  const yearMonthPrefix = `${year}-${monthStr}`;

  const specific = db.getAllSync<CalendarEvent>(
    "SELECT * FROM events WHERE date LIKE ? AND recurring = 0",
    [`${yearMonthPrefix}-%`],
  );

  const recurring = db.getAllSync<CalendarEvent>(
    "SELECT * FROM events WHERE recurring = 1 AND strftime('%m', date) = ?",
    [monthStr],
  );

  // For recurring events, replace the year with the current displayed year
  const adjustedRecurring = recurring.map((e) => ({
    ...e,
    date: `${year}-${e.date.slice(5)}`,
  }));

  return [...specific, ...adjustedRecurring];
}

export function getEventsForDate(date: string): CalendarEvent[] {
  const monthDay = date.slice(5); // MM-DD

  const specific = db.getAllSync<CalendarEvent>(
    "SELECT * FROM events WHERE date = ? AND recurring = 0",
    [date],
  );

  const recurring = db.getAllSync<CalendarEvent>(
    "SELECT * FROM events WHERE recurring = 1 AND strftime('%m-%d', date) = ?",
    [monthDay],
  );

  const adjustedRecurring = recurring.map((e) => ({ ...e, date }));

  return [...specific, ...adjustedRecurring];
}

export function getEventById(id: number): CalendarEvent | null {
  return db.getFirstSync<CalendarEvent>("SELECT * FROM events WHERE id = ?", [
    id,
  ]);
}

export function insertEvent(
  title: string,
  date: string,
  category: EventCategory,
  note: string | null,
  recurring: boolean,
  startYear: number | null = null,
): number {
  const result = db.runSync(
    "INSERT INTO events (title, date, category, note, recurring, startYear, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [
      title,
      date,
      category,
      note,
      recurring ? 1 : 0,
      startYear,
      new Date().toISOString(),
    ],
  );
  return result.lastInsertRowId;
}

export function updateEvent(
  id: number,
  title: string,
  date: string,
  category: EventCategory,
  note: string | null,
  recurring: boolean,
  startYear: number | null = null,
): void {
  db.runSync(
    "UPDATE events SET title = ?, date = ?, category = ?, note = ?, recurring = ?, startYear = ? WHERE id = ?",
    [title, date, category, note, recurring ? 1 : 0, startYear, id],
  );
}

export function deleteEvent(id: number): void {
  db.runSync("DELETE FROM events WHERE id = ?", [id]);
}

export function getEventsForYear(year: number): CalendarEvent[] {
  const yearStr = String(year);
  const specific = db.getAllSync<CalendarEvent>(
    "SELECT * FROM events WHERE strftime('%Y', date) = ? AND recurring = 0",
    [yearStr],
  );
  const recurring = db.getAllSync<CalendarEvent>(
    "SELECT * FROM events WHERE recurring = 1",
  );
  const adjustedRecurring = recurring.map((e) => ({
    ...e,
    date: `${year}-${e.date.slice(5)}`,
  }));
  return [...specific, ...adjustedRecurring];
}

export function getEventsForWeek(weekStart: Date): CalendarEvent[] {
  const results: CalendarEvent[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    results.push(...getEventsForDate(dateStr));
  }
  return results;
}

export function getAllEvents(): CalendarEvent[] {
  return db.getAllSync<CalendarEvent>("SELECT * FROM events ORDER BY date");
}

export function getNotifyTime(): { hour: number; minute: number } {
  const row = db.getFirstSync<{ value: string }>(
    "SELECT value FROM settings WHERE key = ?",
    ["notifyTime"],
  );
  if (!row) return { hour: 9, minute: 0 };
  const [h, m] = row.value.split(":").map(Number);
  return { hour: h, minute: m };
}

export function setNotifyTime(hour: number, minute: number): void {
  db.runSync("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)", [
    "notifyTime",
    `${hour}:${minute}`,
  ]);
}

export function getAppearance(): Appearance {
  const row = db.getFirstSync<{ value: string }>(
    "SELECT value FROM settings WHERE key = ?",
    ["appearance"],
  );
  return row?.value === "light" || row?.value === "dark"
    ? row.value
    : "unspecified";
}

export function setAppearance(appearance: Appearance): void {
  db.runSync("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)", [
    "appearance",
    appearance,
  ]);
}

export function exportAllEventsJSON(): string {
  const all = db.getAllSync<CalendarEvent>(
    "SELECT * FROM events ORDER BY date",
  );
  return JSON.stringify(all, null, 2);
}

export function exportAllEventsCSV(): string {
  const all = db.getAllSync<CalendarEvent>(
    "SELECT * FROM events ORDER BY date",
  );
  const header = "id,title,date,category,note,recurring,createdAt,startYear";
  const rows = all.map((e) =>
    [
      e.id,
      `"${(e.title ?? "").replace(/"/g, '""')}"`,
      e.date,
      e.category,
      `"${(e.note ?? "").replace(/"/g, '""')}"`,
      e.recurring,
      e.createdAt,
      e.startYear ?? "",
    ].join(","),
  );
  return [header, ...rows].join("\n");
}

export function importEventsFromJSON(json: string): {
  imported: number;
  skipped: number;
} {
  const data = JSON.parse(json);
  if (!Array.isArray(data)) throw new Error("Expected a JSON array");
  let imported = 0,
    skipped = 0;
  for (const e of data) {
    if (!e.title || !e.date || !e.category) {
      skipped++;
      continue;
    }
    try {
      db.runSync(
        "INSERT INTO events (title, date, category, note, recurring, startYear, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [
          e.title,
          e.date,
          e.category,
          e.note ?? null,
          e.recurring ?? 0,
          parseStartYear(e.startYear),
          e.createdAt ?? new Date().toISOString(),
        ],
      );
      imported++;
    } catch {
      skipped++;
    }
  }
  return { imported, skipped };
}

export function importEventsFromCSV(csv: string): {
  imported: number;
  skipped: number;
} {
  const [header, ...rows] = parseCSV(csv);
  if (rows.length === 0) return { imported: 0, skipped: 0 };

  const idx = (name: string) => header.findIndex((h) => h.trim() === name);
  const titleIdx = idx("title"),
    dateIdx = idx("date");
  const categoryIdx = idx("category"),
    noteIdx = idx("note"),
    recurringIdx = idx("recurring"),
    startYearIdx = idx("startYear");

  if (titleIdx === -1 || dateIdx === -1)
    throw new Error("Missing required columns: title, date");

  let imported = 0,
    skipped = 0;
  for (const cols of rows) {
    try {
      const title = cols[titleIdx]?.trim();
      const date = cols[dateIdx]?.trim();
      if (!title || !date) {
        skipped++;
        continue;
      }
      const category = cols[categoryIdx]?.trim() || "custom";
      const note = cols[noteIdx]?.trim() || null;
      const recurring =
        recurringIdx >= 0 ? parseInt(cols[recurringIdx] ?? "0") : 0;
      const startYear = parseStartYear(cols[startYearIdx]);
      db.runSync(
        "INSERT INTO events (title, date, category, note, recurring, startYear, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [
          title,
          date,
          category,
          note,
          recurring,
          startYear,
          new Date().toISOString(),
        ],
      );
      imported++;
    } catch {
      skipped++;
    }
  }
  return { imported, skipped };
}

// Quoted fields may contain commas, quotes and line breaks
function parseCSV(csv: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < csv.length; i++) {
    const char = csv[i];
    if (inQuotes) {
      if (char !== '"') field += char;
      else if (csv[i + 1] === '"') field += csv[++i];
      else inQuotes = false;
    } else if (char === '"' && !field.trim()) {
      field = "";
      inQuotes = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n") {
      rows.push([...row, field]);
      row = [];
      field = "";
    } else if (char !== "\r") {
      field += char;
    }
  }
  rows.push([...row, field]);
  return rows.filter((r) => r.some((f) => f.trim()));
}
