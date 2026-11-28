import { View, Text, Pressable, StyleSheet } from "react-native";
import { CalendarEvent } from "../types";
import { fonts, onCategory, Palette, useStyles } from "../constants/theme";
import { getCategory } from "../constants/categories";
import { getMonthRows, toDateStr, WEEKDAYS } from "../utils/date";

interface Props {
  year: number;
  month: number; // 1–12
  events: CalendarEvent[];
  selectedDate?: string;
  onDayPress: (date: string) => void;
}

export function CalendarGrid({
  year,
  month,
  events,
  selectedDate,
  onDayPress,
}: Props) {
  const styles = useStyles(makeStyles);
  const todayStr = toDateStr(new Date());

  // date string → set of categories that have events on that day
  const eventMap: Record<string, Set<string>> = {};
  for (const e of events) {
    if (!eventMap[e.date]) eventMap[e.date] = new Set();
    eventMap[e.date].add(e.category);
  }

  // Always six weeks so the day panel does not jump between months
  const rows = getMonthRows(year, month);
  while (rows.length < 6) rows.push(Array(7).fill(null));

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        {WEEKDAYS.map((label, i) => (
          <Text key={label} style={[styles.weekday, i >= 5 && styles.weekend]}>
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
            const cats = Array.from(eventMap[dateStr] ?? []);
            const fill = cats.length > 0 && !isToday;

            return (
              <Pressable
                key={ci}
                style={styles.cell}
                onPress={() => onDayPress(dateStr)}
                accessibilityRole="button"
                accessibilityLabel={`${day}${isToday ? ", today" : ""}${cats.length ? ", has events" : ""}`}
                accessibilityState={{ selected: dateStr === selectedDate }}
              >
                <View style={[styles.ring, isSelected && styles.ringSelected]}>
                  <View
                    style={[
                      styles.tile,
                      fill && {
                        backgroundColor: getCategory(cats[0]).color,
                      },
                      isToday && styles.today,
                    ]}
                  >
                    <Text
                      style={[
                        styles.day,
                        ci >= 5 && styles.weekend,
                        fill && styles.dayFilled,
                        isToday && styles.dayToday,
                      ]}
                    >
                      {day}
                    </Text>
                    {/* Extra categories on the same day show as a bottom stripe */}
                    {fill && cats.length > 1 && (
                      <View style={styles.stripe}>
                        {cats.slice(1).map((cat) => (
                          <View
                            key={cat}
                            style={{
                              flex: 1,
                              backgroundColor: getCategory(cat).color,
                            }}
                          />
                        ))}
                      </View>
                    )}
                    {isToday && cats.length > 0 && (
                      <View style={styles.todayDot} />
                    )}
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    container: {
      paddingHorizontal: 10,
      paddingBottom: 10,
    },
    row: {
      flexDirection: "row",
    },
    weekday: {
      flex: 1,
      textAlign: "center",
      color: colors.textDim,
      fontFamily: fonts.sansSemibold,
      fontSize: 13,
      paddingBottom: 6,
    },
    weekend: {
      color: colors.accentText,
    },
    cell: {
      flex: 1,
      height: 46,
      alignItems: "center",
      justifyContent: "center",
    },
    ring: {
      width: 44,
      height: 44,
      borderRadius: 15,
      borderWidth: 2,
      borderColor: "transparent",
      padding: 2,
    },
    ringSelected: {
      borderColor: colors.selected,
    },
    tile: {
      flex: 1,
      borderRadius: 11,
      overflow: "hidden",
      alignItems: "center",
      justifyContent: "center",
    },
    today: {
      borderRadius: 18,
      backgroundColor: colors.accent,
    },
    day: {
      color: colors.text,
      fontFamily: fonts.serifMedium,
      fontSize: 16,
    },
    dayFilled: {
      color: onCategory,
      fontFamily: fonts.serifBold,
    },
    dayToday: {
      color: colors.onAccent,
      fontFamily: fonts.serifBold,
    },
    stripe: {
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 0,
      height: 6,
      flexDirection: "row",
    },
    todayDot: {
      position: "absolute",
      bottom: 3,
      width: 5,
      height: 5,
      borderRadius: 2.5,
      backgroundColor: colors.onAccent,
    },
  });
