import { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Switch,
  StyleSheet,
  Alert,
} from "react-native";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import {
  insertEvent,
  updateEvent,
  deleteEvent,
  getEventById,
  getNotifyTime,
} from "../../db";
import { EventCategory, CalendarEvent } from "../../types";
import { CATEGORIES } from "../../constants/categories";
import { colors } from "../../constants/theme";
import {
  scheduleEventNotification,
  cancelEventNotification,
} from "../../notifications";

const categoryKeys = Object.keys(CATEGORIES) as EventCategory[];

export default function EventScreen() {
  const { id, date: dateParam } = useLocalSearchParams<{
    id: string;
    date?: string;
  }>();
  const router = useRouter();
  const isNew = id === "new";

  const [title, setTitle] = useState("");
  const [date, setDate] = useState(dateParam ?? "");
  const [category, setCategory] = useState<EventCategory>("custom");
  const [note, setNote] = useState("");
  const [recurring, setRecurring] = useState(false);
  const [startYear, setStartYear] = useState("");

  useEffect(() => {
    if (!isNew) {
      const event = getEventById(Number(id));
      if (event) {
        setTitle(event.title);
        setDate(event.date);
        setCategory(event.category as EventCategory);
        setNote(event.note ?? "");
        setRecurring(event.recurring === 1);
        setStartYear(event.startYear != null ? String(event.startYear) : "");
      }
    }
  }, [id]);

  async function handleSave() {
    if (!title.trim()) {
      Alert.alert("Title required", "Please enter a title for this event.");
      return;
    }
    const parsedYear = startYear.trim() ? parseInt(startYear.trim(), 10) : null;
    const sy =
      parsedYear && parsedYear > 1000 && parsedYear <= new Date().getFullYear()
        ? parsedYear
        : null;
    const { hour, minute } = getNotifyTime();
    if (isNew) {
      const newId = insertEvent(
        title.trim(),
        date,
        category,
        note.trim() || null,
        recurring,
        sy,
      );
      const event: CalendarEvent = {
        id: newId,
        title: title.trim(),
        date,
        category,
        note: note.trim() || null,
        recurring: recurring ? 1 : 0,
        startYear: sy,
        createdAt: "",
      };
      scheduleEventNotification(event, hour, minute).catch(() => {});
    } else {
      const numId = Number(id);
      updateEvent(
        numId,
        title.trim(),
        date,
        category,
        note.trim() || null,
        recurring,
        sy,
      );
      const event: CalendarEvent = {
        id: numId,
        title: title.trim(),
        date,
        category,
        note: note.trim() || null,
        recurring: recurring ? 1 : 0,
        startYear: sy,
        createdAt: "",
      };
      scheduleEventNotification(event, hour, minute).catch(() => {});
    }
    router.back();
  }

  function handleDelete() {
    Alert.alert("Delete event", "This action cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          const numId = Number(id);
          deleteEvent(numId);
          cancelEventNotification(numId).catch(() => {});
          router.back();
        },
      },
    ]);
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Stack.Screen
        options={{
          title: isNew ? "New Event" : "Edit Event",
          headerRight: () => (
            <TouchableOpacity
              onPress={() => {
                handleSave();
              }}
            >
              <Text style={styles.saveBtn}>Save</Text>
            </TouchableOpacity>
          ),
        }}
      />

      {/* Date display */}
      <View style={styles.section}>
        <Text style={styles.label}>Date</Text>
        <Text style={styles.dateDisplay}>{date}</Text>
      </View>

      {/* Title */}
      <View style={styles.section}>
        <Text style={styles.label}>Title</Text>
        <TextInput
          style={styles.input}
          value={title}
          onChangeText={setTitle}
          placeholder="Event title"
          placeholderTextColor={colors.textMuted}
          returnKeyType="done"
        />
      </View>

      {/* Category */}
      <View style={styles.section}>
        <Text style={styles.label}>Category</Text>
        <View style={styles.categoryRow}>
          {categoryKeys.map((key) => {
            const cat = CATEGORIES[key];
            const selected = category === key;
            return (
              <TouchableOpacity
                key={key}
                style={[
                  styles.categoryChip,
                  { borderColor: cat.color },
                  selected && { backgroundColor: cat.color },
                ]}
                onPress={() => setCategory(key)}
              >
                <Text
                  style={[
                    styles.categoryChipText,
                    selected && styles.categoryChipTextSelected,
                  ]}
                >
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Note */}
      <View style={styles.section}>
        <Text style={styles.label}>Note</Text>
        <TextInput
          style={[styles.input, styles.noteInput]}
          value={note}
          onChangeText={setNote}
          placeholder="Optional note"
          placeholderTextColor={colors.textMuted}
          multiline
          numberOfLines={3}
        />
      </View>

      {/* Recurring */}
      <View style={styles.section}>
        <View style={styles.row}>
          <View>
            <Text style={styles.label}>Repeat yearly</Text>
            <Text style={styles.sublabel}>Show this event every year</Text>
          </View>
          <Switch
            value={recurring}
            onValueChange={setRecurring}
            trackColor={{ false: colors.border, true: colors.accent }}
            thumbColor="#fff"
          />
        </View>
      </View>

      {/* Start year */}
      <View style={styles.section}>
        <Text style={styles.label}>Start year</Text>
        <Text style={styles.sublabel}>
          The year this event first occurred (optional)
        </Text>
        <TextInput
          style={styles.input}
          value={startYear}
          onChangeText={setStartYear}
          placeholder={`e.g. ${new Date().getFullYear() - 1}`}
          placeholderTextColor={colors.textMuted}
          keyboardType="number-pad"
          maxLength={4}
          returnKeyType="done"
        />
      </View>

      {/* Delete (edit mode only) */}
      {!isNew && (
        <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
          <Text style={styles.deleteBtnText}>Delete Event</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    padding: 16,
    gap: 8,
  },
  saveBtn: {
    color: colors.accent,
    fontSize: 16,
    fontWeight: "600",
    paddingHorizontal: 4,
  },
  section: {
    backgroundColor: colors.card,
    borderRadius: 10,
    padding: 14,
    gap: 8,
  },
  label: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  sublabel: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: 2,
  },
  dateDisplay: {
    color: colors.text,
    fontSize: 16,
  },
  input: {
    color: colors.text,
    fontSize: 16,
    backgroundColor: colors.surface,
    borderRadius: 8,
    padding: 10,
  },
  noteInput: {
    minHeight: 70,
    textAlignVertical: "top",
  },
  categoryRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  categoryChip: {
    borderWidth: 1.5,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  categoryChipText: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: "500",
  },
  categoryChipTextSelected: {
    color: "#fff",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  deleteBtn: {
    marginTop: 8,
    padding: 16,
    alignItems: "center",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#FF453A",
  },
  deleteBtnText: {
    color: "#FF453A",
    fontSize: 16,
    fontWeight: "600",
  },
});
