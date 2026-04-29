import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
} from "react-native";
import { CalendarEvent } from "../types";
import { colors } from "../constants/theme";

interface Props {
  year: number;
  events: CalendarEvent[];
  onMonthPress: (month: number) => void;
}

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

const today = new Date();
const todayYear = today.getFullYear();
const todayMonth = today.getMonth() + 1;
const todayDay = today.getDate();

const screenWidth = Dimensions.get("window").width;
const cellWidth = (screenWidth - 48) / 3; // 3 columns, 16px padding each side + gaps

function getMonthStartOffset(year: number, month: number): number {
  return (new Date(year, month - 1, 1).getDay() + 6) % 7;
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

function MiniMonth({
  year,
  month,
  eventDays,
  onPress,
}: {
  year: number;
  month: number;
  eventDays: Set<number>;
  onPress: () => void;
}) {
  const offset = getMonthStartOffset(year, month);
  const daysInMonth = getDaysInMonth(year, month);
  const isCurrentMonth = year === todayYear && month === todayMonth;

  const cells: (number | null)[] = [
    ...Array(offset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const rows: (number | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));

  return (
    <TouchableOpacity
      style={styles.miniMonth}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <Text
        style={[styles.monthName, isCurrentMonth && styles.monthNameActive]}
      >
        {months[month - 1]}
      </Text>
      <View style={styles.miniGrid}>
        {rows.map((row, ri) => (
          <View key={ri} style={styles.miniRow}>
            {row.map((day, ci) => {
              if (day === null)
                return <View key={ci} style={styles.miniCell} />;
              const isToday = isCurrentMonth && day === todayDay;
              const hasEvent = eventDays.has(day);
              const isWeekend = ci >= 5;
              return (
                <View key={ci} style={styles.miniCell}>
                  <View
                    style={[
                      styles.miniCircle,
                      isToday && styles.miniTodayCircle,
                    ]}
                  >
                    <Text
                      style={[
                        styles.miniDay,
                        isWeekend && !isToday && styles.miniWeekend,
                        isToday && styles.miniTodayDay,
                      ]}
                    >
                      {day}
                    </Text>
                  </View>
                  {hasEvent && !isToday && <View style={styles.miniDot} />}
                </View>
              );
            })}
          </View>
        ))}
      </View>
    </TouchableOpacity>
  );
}

export function YearView({ year, events, onMonthPress }: Props) {
  // Build a map: month (1-12) -> set of days with events
  const monthEventDays: Record<number, Set<number>> = {};
  for (const e of events) {
    const m = parseInt(e.date.slice(5, 7));
    const d = parseInt(e.date.slice(8, 10));
    if (!monthEventDays[m]) monthEventDays[m] = new Set();
    monthEventDays[m].add(d);
  }

  const rows = [
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 9],
    [10, 11, 12],
  ];

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {rows.map((row, ri) => (
        <View key={ri} style={styles.row}>
          {row.map((month) => (
            <MiniMonth
              key={month}
              year={year}
              month={month}
              eventDays={monthEventDays[month] ?? new Set()}
              onPress={() => onMonthPress(month)}
            />
          ))}
        </View>
      ))}
    </ScrollView>
  );
}

const dayCell = Math.floor((cellWidth - 8) / 7);

const styles = StyleSheet.create({
  container: {
    padding: 12,
    gap: 12,
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  miniMonth: {
    width: cellWidth,
    backgroundColor: colors.card,
    borderRadius: 10,
    padding: 8,
    gap: 4,
  },
  monthName: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: "600",
    marginBottom: 2,
  },
  monthNameActive: {
    color: colors.accent,
  },
  miniGrid: {
    gap: 1,
  },
  miniRow: {
    flexDirection: "row",
  },
  miniCell: {
    width: dayCell,
    height: dayCell + 2,
    alignItems: "center",
    justifyContent: "center",
  },
  miniCircle: {
    width: dayCell - 1,
    height: dayCell - 1,
    borderRadius: (dayCell - 1) / 2,
    alignItems: "center",
    justifyContent: "center",
  },
  miniTodayCircle: {
    backgroundColor: colors.accent,
  },
  miniDay: {
    color: colors.textSecondary,
    fontSize: 8,
  },
  miniWeekend: {
    color: colors.weekend,
  },
  miniTodayDay: {
    color: "#fff",
    fontWeight: "700",
  },
  miniDot: {
    position: "absolute",
    bottom: 0,
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: colors.accent,
  },
});
