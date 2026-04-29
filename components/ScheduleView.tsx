import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";
import { CalendarEvent } from "../types";
import { CATEGORIES } from "../constants/categories";
import { colors } from "../constants/theme";
import { ordinal } from "../notifications";

const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

interface Props {
  events: CalendarEvent[];
}

export function ScheduleView({ events }: Props) {
  const router = useRouter();
  const currentYear = new Date().getFullYear();

  // Group by month (0-indexed), sort by day within each group
  const byMonth: CalendarEvent[][] = Array.from({ length: 12 }, () => []);
  for (const e of events) {
    const m = parseInt(e.date.slice(5, 7), 10) - 1;
    if (m >= 0 && m < 12) byMonth[m].push(e);
  }
  for (const group of byMonth) {
    group.sort(
      (a, b) => parseInt(a.date.slice(8), 10) - parseInt(b.date.slice(8), 10),
    );
  }

  const hasAny = byMonth.some((g) => g.length > 0);

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {!hasAny && (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No events yet</Text>
        </View>
      )}
      {byMonth.map((group, monthIndex) => {
        if (group.length === 0) return null;
        return (
          <View key={monthIndex} style={styles.section}>
            <Text style={styles.monthHeader}>{months[monthIndex]}</Text>
            {group.map((event) => {
              const cat = CATEGORIES[event.category as keyof typeof CATEGORIES];
              const day = parseInt(event.date.slice(8), 10);
              const count =
                event.startYear != null ? currentYear - event.startYear : null;
              return (
                <TouchableOpacity
                  key={`${event.id}-${event.date}`}
                  style={styles.row}
                  onPress={() => router.push(`/event/${event.id}`)}
                  activeOpacity={0.75}
                >
                  <View
                    style={[
                      styles.dot,
                      { backgroundColor: cat?.color ?? colors.accent },
                    ]}
                  />
                  <View style={styles.info}>
                    <Text style={styles.title}>{event.title}</Text>
                    {count != null && count > 0 && (
                      <Text style={styles.count}>{ordinal(count)} year</Text>
                    )}
                  </View>
                  <Text style={styles.day}>{String(day).padStart(2, "0")}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 20,
  },
  empty: {
    paddingVertical: 40,
    alignItems: "center",
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: 14,
  },
  section: {
    gap: 2,
  },
  monthHeader: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 4,
    gap: 10,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  info: {
    flex: 1,
    gap: 1,
  },
  title: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "500",
  },
  count: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  day: {
    color: colors.textMuted,
    fontSize: 18,
    fontWeight: "300",
    minWidth: 28,
    textAlign: "right",
  },
});
