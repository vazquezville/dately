import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import { CalendarEvent } from "../types";
import { CATEGORIES } from "../constants/categories";
import { colors } from "../constants/theme";

interface Props {
  weekStart: Date;
  events: CalendarEvent[];
  selectedDate?: string;
  onDayPress: (date: string) => void;
}

const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const today = new Date();
const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

function dateToStr(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function WeekView({
  weekStart,
  events,
  selectedDate,
  onDayPress,
}: Props) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    return d;
  });

  const eventMap: Record<string, CalendarEvent[]> = {};
  for (const e of events) {
    if (!eventMap[e.date]) eventMap[e.date] = [];
    eventMap[e.date].push(e);
  }

  return (
    <ScrollView
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.row}>
        {days.map((day, i) => {
          const dateStr = dateToStr(day);
          const isToday = dateStr === todayStr;
          const isSelected = dateStr === selectedDate && !isToday;
          const isWeekend = i >= 5;
          const dayEvents = eventMap[dateStr] ?? [];

          return (
            <TouchableOpacity
              key={dateStr}
              style={styles.column}
              onPress={() => onDayPress(dateStr)}
              activeOpacity={0.7}
            >
              <Text style={[styles.dayLabel, isWeekend && styles.weekendLabel]}>
                {weekDays[i]}
              </Text>
              <View
                style={[
                  styles.dayCircle,
                  isToday && styles.todayCircle,
                  isSelected && styles.selectedCircle,
                ]}
              >
                <Text
                  style={[
                    styles.dayNumber,
                    isWeekend &&
                      !isToday &&
                      !isSelected &&
                      styles.weekendNumber,
                    isToday && styles.todayNumber,
                    isSelected && styles.selectedNumber,
                  ]}
                >
                  {day.getDate()}
                </Text>
              </View>
              <View style={styles.events}>
                {dayEvents.slice(0, 4).map((e) => {
                  const cat = CATEGORIES[e.category as keyof typeof CATEGORIES];
                  return (
                    <View
                      key={`${e.id}-${e.date}`}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: (cat?.color ?? colors.accent) + "30",
                        },
                      ]}
                    >
                      <View
                        style={[
                          styles.chipDot,
                          { backgroundColor: cat?.color ?? colors.accent },
                        ]}
                      />
                      <Text
                        style={[
                          styles.chipText,
                          { color: cat?.color ?? colors.text },
                        ]}
                        numberOfLines={1}
                      >
                        {e.title}
                      </Text>
                    </View>
                  );
                })}
                {dayEvents.length > 4 && (
                  <Text style={styles.more}>+{dayEvents.length - 4}</Text>
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
  },
  row: {
    flexDirection: "row",
    paddingHorizontal: 8,
    paddingTop: 4,
  },
  column: {
    flex: 1,
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 1,
  },
  dayLabel: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: "600",
  },
  weekendLabel: {
    color: colors.weekend,
  },
  dayCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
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
  dayNumber: {
    color: colors.text,
    fontSize: 15,
  },
  weekendNumber: {
    color: colors.weekend,
  },
  todayNumber: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "800",
  },
  selectedCircle: {
    borderWidth: 1.5,
    borderColor: colors.accent,
  },
  selectedNumber: {
    color: colors.accent,
    fontWeight: "600",
  },
  events: {
    width: "100%",
    gap: 3,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 4,
    paddingHorizontal: 4,
    paddingVertical: 3,
    gap: 3,
  },
  chipDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    flexShrink: 0,
  },
  chipText: {
    fontSize: 9,
    fontWeight: "500",
    flex: 1,
  },
  more: {
    color: colors.textMuted,
    fontSize: 9,
    textAlign: "center",
    marginTop: 1,
  },
});
