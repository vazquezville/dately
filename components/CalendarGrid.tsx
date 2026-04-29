import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { CalendarEvent } from "../types";
import { colors } from "../constants/theme";
import { CATEGORIES } from "../constants/categories";

interface Props {
  year: number;
  month: number; // 1–12
  events: CalendarEvent[];
  selectedDate?: string;
  onDayPress: (date: string) => void;
}

const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const today = new Date();
const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

function getMonthStartOffset(year: number, month: number): number {
  // 0 = Monday … 6 = Sunday
  return (new Date(year, month - 1, 1).getDay() + 6) % 7;
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function CalendarGrid({
  year,
  month,
  events,
  selectedDate,
  onDayPress,
}: Props) {
  const offset = getMonthStartOffset(year, month);
  const daysInMonth = getDaysInMonth(year, month);

  // date string → set of categories that have events on that day
  const eventMap: Record<string, Set<string>> = {};
  for (const e of events) {
    if (!eventMap[e.date]) eventMap[e.date] = new Set();
    eventMap[e.date].add(e.category);
  }

  const cells: (number | null)[] = [
    ...Array(offset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const rows: (number | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        {weekDays.map((label, i) => (
          <Text
            key={label}
            style={[styles.dayLabel, i >= 5 && styles.weekendLabel]}
          >
            {label}
          </Text>
        ))}
      </View>

      {rows.map((row, ri) => (
        <View key={ri} style={styles.row}>
          {row.map((day, ci) => {
            if (day === null) return <View key={ci} style={styles.cell} />;

            const dateStr = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
            const isToday = dateStr === todayStr;
            const isSelected = dateStr === selectedDate && !isToday;
            const isWeekend = ci >= 5;
            const cats = eventMap[dateStr] ? Array.from(eventMap[dateStr]) : [];

            return (
              <TouchableOpacity
                key={ci}
                style={styles.cell}
                onPress={() => onDayPress(dateStr)}
                activeOpacity={0.65}
              >
                <View
                  style={[
                    styles.dayCircle,
                    isToday && styles.todayCircle,
                    isSelected && styles.selectedCircle,
                  ]}
                >
                  <Text
                    style={[
                      styles.dayText,
                      isWeekend &&
                        !isToday &&
                        !isSelected &&
                        styles.weekendText,
                      isToday && styles.todayText,
                      isSelected && styles.selectedText,
                    ]}
                  >
                    {day}
                  </Text>
                </View>
                <View style={styles.dots}>
                  {cats.slice(0, 3).map((cat) => (
                    <View
                      key={cat}
                      style={[
                        styles.dot,
                        {
                          backgroundColor:
                            CATEGORIES[cat as keyof typeof CATEGORIES]?.color ??
                            colors.accent,
                        },
                      ]}
                    />
                  ))}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 8,
  },
  headerRow: {
    flexDirection: "row",
    marginBottom: 4,
  },
  dayLabel: {
    flex: 1,
    textAlign: "center",
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: "600",
    paddingVertical: 6,
  },
  weekendLabel: {
    color: colors.weekend,
  },
  row: {
    flexDirection: "row",
  },
  cell: {
    flex: 1,
    height: 46,
    alignItems: "center",
    justifyContent: "flex-start",
    paddingTop: 4,
  },
  dayCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  todayCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.accent,
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 6,
    elevation: 6,
  },
  selectedCircle: {
    borderWidth: 1.5,
    borderColor: colors.accent,
  },
  dayText: {
    color: colors.text,
    fontSize: 15,
  },
  weekendText: {
    color: colors.weekend,
  },
  todayText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
  selectedText: {
    color: colors.accent,
    fontWeight: "600",
  },
  dots: {
    flexDirection: "row",
    gap: 3,
    marginTop: 2,
    height: 6,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
});
