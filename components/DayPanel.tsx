import { useState, useCallback, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { getEventsForDate, deleteEvent } from "../db";
import { CalendarEvent } from "../types";
import { CATEGORIES } from "../constants/categories";
import { colors } from "../constants/theme";
import { cancelEventNotification, ordinal } from "../notifications";

interface Props {
  date: string; // YYYY-MM-DD
}

function formatDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

function eventMeta(item: CalendarEvent, displayDate: string): string {
  const cat = CATEGORIES[item.category as keyof typeof CATEGORIES];
  const label = cat?.label ?? item.category;
  if (item.startYear != null) {
    const displayYear = parseInt(displayDate.slice(0, 4), 10);
    const count = displayYear - item.startYear;
    if (count > 0) return `${label}  ·  ${ordinal(count)} year`;
  }
  return item.recurring ? `${label}  ·  Yearly` : label;
}

export function DayPanel({ date }: Props) {
  const router = useRouter();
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
    Alert.alert("Delete event", "This action cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          deleteEvent(id);
          cancelEventNotification(id).catch(() => {});
          loadEvents();
        },
      },
    ]);
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.dateText}>{formatDate(date)}</Text>
        <TouchableOpacity
          onPress={() => router.push(`/event/new?date=${date}`)}
          style={styles.addBtn}
        >
          <Ionicons name="add-circle-outline" size={24} color={colors.accent} />
        </TouchableOpacity>
      </View>

      {events.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No events</Text>
        </View>
      ) : (
        <FlatList
          data={events}
          keyExtractor={(item) => `${item.id}-${item.date}`}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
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
                    styles.bar,
                    { backgroundColor: cat?.color ?? colors.accent },
                  ]}
                />
                <View style={styles.cardContent}>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  <Text style={styles.cardMeta}>{eventMeta(item, date)}</Text>
                </View>
                <TouchableOpacity
                  onPress={() => handleDelete(item.id)}
                  style={styles.deleteBtn}
                >
                  <Ionicons name="close" size={16} color={colors.textMuted} />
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
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.bg,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  dateText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "600",
  },
  addBtn: {
    padding: 2,
  },
  empty: {
    paddingVertical: 20,
    alignItems: "center",
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: 14,
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 8,
  },
  card: {
    flexDirection: "row",
    backgroundColor: colors.card,
    borderRadius: 8,
    overflow: "hidden",
  },
  bar: {
    width: 4,
  },
  cardContent: {
    flex: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 2,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "600",
  },
  cardMeta: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  deleteBtn: {
    paddingHorizontal: 12,
    justifyContent: "center",
  },
});
