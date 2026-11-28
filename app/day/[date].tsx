import { useState, useCallback } from "react";
import { View, Text, Pressable, FlatList, StyleSheet } from "react-native";
import {
  useLocalSearchParams,
  useRouter,
  Stack,
  useFocusEffect,
} from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { getEventsForDate } from "../../db";
import { CalendarEvent } from "../../types";
import { fonts, Palette, useStyles, useTheme } from "../../constants/theme";
import { parseDateStr } from "../../utils/date";
import { confirmDelete, describeEvent, getYearCount } from "../../utils/events";
import { EventRow } from "../../components/EventRow";

function formatDate(dateStr: string): string {
  return parseDateStr(dateStr).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default function DayScreen() {
  const { date } = useLocalSearchParams<{ date: string }>();
  const router = useRouter();
  const colors = useTheme();
  const styles = useStyles(makeStyles);
  const [events, setEvents] = useState<CalendarEvent[]>([]);

  const loadEvents = useCallback(() => {
    setEvents(getEventsForDate(date));
  }, [date]);

  useFocusEffect(loadEvents);

  const year = parseDateStr(date).getFullYear();

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: formatDate(date),
          headerRight: () => (
            <Pressable
              onPress={() => router.push(`/event/new?date=${date}`)}
              style={styles.headerBtn}
              accessibilityRole="button"
              accessibilityLabel="Add event"
            >
              <Ionicons name="add" size={26} color={colors.accentText} />
            </Pressable>
          ),
        }}
      />

      {events.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Nothing on this day.</Text>
          <Pressable
            style={styles.addBtn}
            onPress={() => router.push(`/event/new?date=${date}`)}
            accessibilityRole="button"
          >
            <Text style={styles.addBtnText}>Add event</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={events}
          keyExtractor={(item) => `${item.id}-${item.date}`}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <EventRow
              event={item}
              meta={describeEvent(item, year)}
              count={getYearCount(item, year)}
              showNote
              onPress={() => router.push(`/event/${item.id}`)}
              onDelete={() => confirmDelete(item.id, loadEvents)}
            />
          )}
        />
      )}
    </View>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.bg,
    },
    headerBtn: {
      padding: 4,
    },
    list: {
      padding: 18,
    },
    empty: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      gap: 16,
    },
    emptyText: {
      color: colors.textDim,
      fontFamily: fonts.sans,
      fontSize: 17,
    },
    addBtn: {
      backgroundColor: colors.accent,
      paddingHorizontal: 28,
      paddingVertical: 12,
      borderRadius: 14,
    },
    addBtnText: {
      color: colors.onAccent,
      fontFamily: fonts.sansBold,
      fontSize: 16,
    },
  });
