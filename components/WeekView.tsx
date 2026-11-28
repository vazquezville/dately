import { View, Text, Pressable, StyleSheet, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CalendarEvent } from "../types";
import { getCategory } from "../constants/categories";
import {
  fonts,
  onCategory,
  Palette,
  useStyles,
  useTheme,
} from "../constants/theme";
import { addDays, toDateStr, WEEKDAYS } from "../utils/date";
import { describeEvent } from "../utils/events";

interface Props {
  weekStart: Date;
  events: CalendarEvent[];
  selectedDate?: string;
  onDayPress: (date: string) => void;
}

export function WeekView({
  weekStart,
  events,
  selectedDate,
  onDayPress,
}: Props) {
  const router = useRouter();
  const colors = useTheme();
  const styles = useStyles(makeStyles);
  const insets = useSafeAreaInsets();
  const todayStr = toDateStr(new Date());

  const eventMap: Record<string, CalendarEvent[]> = {};
  for (const e of events) {
    if (!eventMap[e.date]) eventMap[e.date] = [];
    eventMap[e.date].push(e);
  }

  return (
    <ScrollView
      style={styles.sheet}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: insets.bottom + 8 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {WEEKDAYS.map((weekday, i) => {
        const day = addDays(weekStart, i);
        const dateStr = toDateStr(day);
        const isToday = dateStr === todayStr;
        const isSelected = dateStr === selectedDate && !isToday;

        return (
          <Pressable
            key={dateStr}
            style={[styles.row, i > 0 && styles.divider]}
            onPress={() => onDayPress(dateStr)}
          >
            <View style={styles.dayColumn}>
              <Text style={[styles.weekday, i >= 5 && styles.weekend]}>
                {weekday}
              </Text>
              <View
                style={[
                  styles.circle,
                  isToday && styles.today,
                  isSelected && styles.selected,
                ]}
              >
                <Text
                  style={[
                    styles.number,
                    i >= 5 && styles.weekend,
                    isToday && styles.numberToday,
                  ]}
                >
                  {day.getDate()}
                </Text>
              </View>
            </View>

            <View style={styles.events}>
              {(eventMap[dateStr] ?? []).map((event) => (
                <Pressable
                  key={event.id}
                  style={[
                    styles.chip,
                    { backgroundColor: getCategory(event.category).color },
                  ]}
                  onPress={() => router.push(`/event/${event.id}`)}
                  accessibilityRole="button"
                >
                  <Text style={styles.chipTitle}>{event.title}</Text>
                  <Text style={styles.chipMeta}>
                    {describeEvent(event, day.getFullYear())}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Pressable
              style={styles.add}
              onPress={() => router.push(`/event/new?date=${dateStr}`)}
              accessibilityRole="button"
              accessibilityLabel={`Add event on ${weekday} ${day.getDate()}`}
            >
              <Ionicons name="add" size={22} color={colors.textDim} />
            </Pressable>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    sheet: {
      flex: 1,
      backgroundColor: colors.sheet,
      borderTopLeftRadius: 26,
      borderTopRightRadius: 26,
    },
    content: {
      flexGrow: 1,
      paddingTop: 6,
      paddingLeft: 12,
      paddingRight: 6,
    },
    row: {
      flexGrow: 1,
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      minHeight: 72,
      paddingVertical: 6,
    },
    divider: {
      borderTopWidth: 1,
      borderTopColor: colors.line,
    },
    dayColumn: {
      width: 48,
      alignItems: "center",
    },
    weekday: {
      color: colors.textDim,
      fontFamily: fonts.sansSemibold,
      fontSize: 13,
    },
    weekend: {
      color: colors.accentText,
    },
    circle: {
      width: 40,
      height: 40,
      borderRadius: 20,
      borderWidth: 2,
      borderColor: "transparent",
      alignItems: "center",
      justifyContent: "center",
    },
    today: {
      backgroundColor: colors.accent,
      borderColor: colors.accent,
    },
    selected: {
      borderColor: colors.selected,
    },
    number: {
      color: colors.text,
      fontFamily: fonts.serif,
      fontSize: 20,
    },
    numberToday: {
      color: colors.onAccent,
    },
    events: {
      flex: 1,
      gap: 4,
    },
    chip: {
      borderRadius: 12,
      paddingHorizontal: 12,
      paddingVertical: 6,
    },
    chipTitle: {
      color: onCategory,
      fontFamily: fonts.sansSemibold,
      fontSize: 15,
    },
    chipMeta: {
      color: onCategory,
      fontFamily: fonts.sans,
      fontSize: 13,
    },
    add: {
      width: 40,
      height: 44,
      alignItems: "center",
      justifyContent: "center",
    },
  });
