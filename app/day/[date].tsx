import { useState, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
} from "react-native";
import {
  useLocalSearchParams,
  useRouter,
  Stack,
  useFocusEffect,
} from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { getEventsForDate, deleteEvent } from "../../db";
import { CalendarEvent } from "../../types";
import { CATEGORIES } from "../../constants/categories";
import { colors } from "../../constants/theme";

function formatDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default function DayScreen() {
  const { date } = useLocalSearchParams<{ date: string }>();
  const router = useRouter();
  const [events, setEvents] = useState<CalendarEvent[]>([]);

  const loadEvents = useCallback(() => {
    setEvents(getEventsForDate(date));
  }, [date]);

  useFocusEffect(loadEvents);

  function handleDelete(id: number) {
    Alert.alert("Delete event", "This action cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          deleteEvent(id);
          loadEvents();
        },
      },
    ]);
  }

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: formatDate(date),
          headerTitleStyle: { fontSize: 15 },
          headerRight: () => (
            <TouchableOpacity
              onPress={() => router.push(`/event/new?date=${date}`)}
              style={styles.headerBtn}
            >
              <Ionicons name="add" size={26} color={colors.accent} />
            </TouchableOpacity>
          ),
        }}
      />

      {events.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No events on this day</Text>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => router.push(`/event/new?date=${date}`)}
          >
            <Text style={styles.addBtnText}>Add event</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={events}
          keyExtractor={(item) => `${item.id}-${item.date}`}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const cat = CATEGORIES[item.category as keyof typeof CATEGORIES];
            return (
              <TouchableOpacity
                style={styles.card}
                onPress={() => router.push(`/event/${item.id}`)}
                activeOpacity={0.75}
              >
                <View
                  style={[
                    styles.categoryBar,
                    { backgroundColor: cat?.color ?? colors.accent },
                  ]}
                />
                <View style={styles.cardContent}>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  <Text style={styles.cardMeta}>
                    {cat?.label ?? item.category}
                    {item.recurring ? "  ·  Yearly" : ""}
                  </Text>
                  {item.note ? (
                    <Text style={styles.cardNote}>{item.note}</Text>
                  ) : null}
                </View>
                <TouchableOpacity
                  onPress={() => handleDelete(item.id)}
                  style={styles.deleteBtn}
                >
                  <Ionicons name="close" size={18} color={colors.textMuted} />
                </TouchableOpacity>
              </TouchableOpacity>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  headerBtn: {
    padding: 4,
  },
  list: {
    padding: 16,
    gap: 10,
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  emptyText: {
    color: colors.textSecondary,
    fontSize: 16,
  },
  addBtn: {
    backgroundColor: colors.accent,
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 10,
  },
  addBtnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 15,
  },
  card: {
    flexDirection: "row",
    backgroundColor: colors.card,
    borderRadius: 10,
    overflow: "hidden",
  },
  categoryBar: {
    width: 4,
  },
  cardContent: {
    flex: 1,
    padding: 12,
    gap: 2,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "600",
  },
  cardMeta: {
    color: colors.textSecondary,
    fontSize: 13,
  },
  cardNote: {
    color: colors.textSecondary,
    fontSize: 13,
    fontStyle: "italic",
    marginTop: 2,
  },
  deleteBtn: {
    padding: 14,
    justifyContent: "center",
  },
});
