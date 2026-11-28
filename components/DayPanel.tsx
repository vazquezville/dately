import { useState, useCallback, useEffect } from "react";
import { View, Text, Pressable, FlatList, StyleSheet } from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getEventsForDate } from "../db";
import { CalendarEvent } from "../types";
import { getCategory } from "../constants/categories";
import { fonts, Palette, useStyles, useTheme } from "../constants/theme";
import { MONTHS, parseDateStr, toDateStr } from "../utils/date";
import { confirmDelete, getYearCount } from "../utils/events";
import { EventRow } from "./EventRow";

interface Props {
  date: string; // YYYY-MM-DD
  onChange: () => void;
}

export function DayPanel({ date, onChange }: Props) {
  const router = useRouter();
  const colors = useTheme();
  const styles = useStyles(makeStyles);
  const insets = useSafeAreaInsets();
  const [events, setEvents] = useState<CalendarEvent[]>([]);

  const loadEvents = useCallback(() => {
    setEvents(getEventsForDate(date));
  }, [date]);

  // Reload when screen regains focus (e.g. coming back from event form)
  useFocusEffect(loadEvents);
  // Reload when selected date changes
  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  function handleDelete(id: number) {
    confirmDelete(id, () => {
      loadEvents();
      onChange();
    });
  }

  const day = parseDateStr(date);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.number}>{day.getDate()}</Text>
        <View style={styles.when}>
          <Text style={styles.weekday}>
            {day.toLocaleDateString("en-US", { weekday: "long" })}
          </Text>
          <Text style={styles.month}>
            {date === toDateStr(new Date()) ? "Today" : MONTHS[day.getMonth()]}
          </Text>
        </View>
        <Pressable
          onPress={() => router.push(`/event/new?date=${date}`)}
          style={({ pressed }) => [styles.add, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Add event"
        >
          <Ionicons name="add" size={28} color={colors.onAccent} />
        </Pressable>
      </View>

      <FlatList
        data={events}
        keyExtractor={(item) => `${item.id}-${item.date}`}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + 12 },
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Text style={styles.empty}>
            Nothing on this day. Tap + to add an event.
          </Text>
        }
        renderItem={({ item }) => (
          <EventRow
            event={item}
            meta={
              item.recurring && item.startYear == null
                ? `${getCategory(item.category).label}, every year`
                : getCategory(item.category).label
            }
            count={getYearCount(item, day.getFullYear())}
            onPress={() => router.push(`/event/${item.id}`)}
            onDelete={() => handleDelete(item.id)}
          />
        )}
      />
    </View>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.sheet,
      borderTopLeftRadius: 26,
      borderTopRightRadius: 26,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      paddingHorizontal: 18,
      paddingTop: 10,
      paddingBottom: 4,
    },
    number: {
      color: colors.text,
      fontFamily: fonts.serif,
      fontSize: 48,
    },
    when: {
      flex: 1,
    },
    weekday: {
      color: colors.text,
      fontFamily: fonts.serif,
      fontSize: 18,
    },
    month: {
      color: colors.textDim,
      fontFamily: fonts.sans,
      fontSize: 15,
    },
    add: {
      width: 48,
      height: 48,
      borderRadius: 16,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
    },
    pressed: {
      opacity: 0.7,
    },
    list: {
      paddingLeft: 18,
      paddingRight: 10,
    },
    empty: {
      color: colors.textDim,
      fontFamily: fonts.sans,
      fontSize: 15,
      paddingTop: 8,
    },
  });
