import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CalendarEvent } from "../types";
import { getCategory } from "../constants/categories";
import { fonts, onCategory, Palette, useStyles } from "../constants/theme";
import { getMonthRows, MONTHS, toDateStr } from "../utils/date";

interface Props {
  year: number;
  events: CalendarEvent[];
  onMonthPress: (month: number) => void;
}

const SCREEN_PADDING = 12;
const GAP = 8;
const CARD_PADDING = 6;

function MiniMonth({
  year,
  month,
  eventDays,
  width,
  onPress,
}: {
  year: number;
  month: number;
  eventDays: Map<number, string>;
  width: number;
  onPress: () => void;
}) {
  const styles = useStyles(makeStyles);
  const todayStr = toDateStr(new Date());
  const monthPrefix = `${year}-${String(month).padStart(2, "0")}`;
  const isCurrentMonth = todayStr.startsWith(monthPrefix);
  const todayDay = isCurrentMonth ? Number(todayStr.slice(8)) : null;
  const size = Math.floor((width - CARD_PADDING * 2) / 7);

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        { width },
        pressed && styles.pressed,
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${MONTHS[month - 1]} ${year}`}
    >
      <Text style={[styles.name, isCurrentMonth && styles.nameCurrent]}>
        {MONTHS[month - 1]}
      </Text>
      {getMonthRows(year, month).map((row, ri) => (
        <View key={ri} style={styles.week}>
          {row.map((day, ci) => {
            const category = day != null ? eventDays.get(day) : undefined;
            const isToday = day != null && day === todayDay;
            return (
              <View
                key={ci}
                style={[
                  { width: size, height: size + 2 },
                  styles.cell,
                  category != null && {
                    backgroundColor: getCategory(category).color,
                  },
                  isToday && styles.today,
                ]}
              >
                <Text
                  style={[
                    styles.day,
                    ci >= 5 && styles.weekend,
                    category != null && styles.dayFilled,
                    isToday && styles.dayToday,
                  ]}
                  allowFontScaling={false}
                >
                  {day}
                </Text>
              </View>
            );
          })}
        </View>
      ))}
    </Pressable>
  );
}

export function YearView({ year, events, onMonthPress }: Props) {
  const styles = useStyles(makeStyles);
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  // Floored so rounding never pushes the third card to the next line
  const cardWidth = Math.floor((width - SCREEN_PADDING * 2 - GAP * 2) / 3);

  // month (1-12) → day → category of its first event
  const monthEventDays: Record<number, Map<number, string>> = {};
  for (const e of events) {
    const m = parseInt(e.date.slice(5, 7), 10);
    const d = parseInt(e.date.slice(8, 10), 10);
    if (!monthEventDays[m]) monthEventDays[m] = new Map();
    if (!monthEventDays[m].has(d)) monthEventDays[m].set(d, e.category);
  }

  return (
    <ScrollView
      contentContainerStyle={[
        styles.grid,
        { paddingBottom: insets.bottom + 12 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {MONTHS.map((name, i) => (
        <MiniMonth
          key={name}
          year={year}
          month={i + 1}
          eventDays={monthEventDays[i + 1] ?? new Map()}
          width={cardWidth}
          onPress={() => onMonthPress(i + 1)}
        />
      ))}
    </ScrollView>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    grid: {
      flexDirection: "row",
      flexWrap: "wrap",
      paddingHorizontal: SCREEN_PADDING,
      gap: GAP,
    },
    card: {
      backgroundColor: colors.sheet,
      borderRadius: 14,
      padding: CARD_PADDING,
    },
    pressed: {
      opacity: 0.7,
    },
    name: {
      color: colors.text,
      fontFamily: fonts.serif,
      fontSize: 13,
      marginBottom: 4,
      marginLeft: 2,
    },
    nameCurrent: {
      color: colors.accentText,
    },
    week: {
      flexDirection: "row",
      alignSelf: "center",
    },
    cell: {
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 4,
      overflow: "hidden",
    },
    today: {
      backgroundColor: colors.accent,
      borderRadius: 8,
    },
    day: {
      color: colors.textDim,
      fontFamily: fonts.sansSemibold,
      fontSize: 9,
    },
    weekend: {
      color: colors.accentText,
    },
    dayFilled: {
      color: onCategory,
      fontFamily: fonts.sansBold,
    },
    dayToday: {
      color: colors.onAccent,
      fontFamily: fonts.sansBold,
    },
  });
