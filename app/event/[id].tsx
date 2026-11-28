import { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  Switch,
  StyleSheet,
  Alert,
} from "react-native";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  insertEvent,
  updateEvent,
  getEventById,
  getNotifyTime,
} from "../../db";
import { EventCategory, CalendarEvent } from "../../types";
import { CATEGORIES } from "../../constants/categories";
import {
  fonts,
  onCategory,
  Palette,
  useStyles,
  useTheme,
} from "../../constants/theme";
import { scheduleEventNotification } from "../../notifications";
import { parseDateStr } from "../../utils/date";
import { confirmDelete } from "../../utils/events";

const categoryKeys = Object.keys(CATEGORIES) as EventCategory[];

export default function EventScreen() {
  const { id, date: dateParam } = useLocalSearchParams<{
    id: string;
    date?: string;
  }>();
  const router = useRouter();
  const colors = useTheme();
  const styles = useStyles(makeStyles);
  const insets = useSafeAreaInsets();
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

  const day = date ? parseDateStr(date) : null;
  const inputProps = {
    placeholderTextColor: colors.textDim,
    cursorColor: colors.accentText,
    selectionHandleColor: colors.accentText,
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: insets.bottom + 24 },
      ]}
      keyboardShouldPersistTaps="handled"
    >
      <Stack.Screen
        options={{
          title: isNew ? "New event" : "Edit event",
          headerRight: () => (
            <Pressable
              onPress={handleSave}
              style={({ pressed }) => [styles.save, pressed && styles.pressed]}
              accessibilityRole="button"
            >
              <Text style={styles.saveText}>Save</Text>
            </Pressable>
          ),
        }}
      />

      {day && (
        <View style={styles.date}>
          <Text style={styles.dateNumber}>{day.getDate()}</Text>
          <View>
            <Text style={styles.dateWeekday}>
              {day.toLocaleDateString("en-US", { weekday: "long" })}
            </Text>
            <Text style={styles.dateMonth}>
              {day.toLocaleDateString("en-US", {
                month: "long",
                year: "numeric",
              })}
            </Text>
          </View>
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.label}>Title</Text>
        <TextInput
          {...inputProps}
          style={styles.input}
          value={title}
          onChangeText={setTitle}
          placeholder="Event title"
          returnKeyType="done"
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Category</Text>
        <View style={styles.categories}>
          {categoryKeys.map((key) => {
            const cat = CATEGORIES[key];
            const selected = category === key;
            return (
              <Pressable
                key={key}
                style={[
                  styles.category,
                  selected && { backgroundColor: cat.color },
                ]}
                onPress={() => setCategory(key)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
              >
                <View style={[styles.swatch, { backgroundColor: cat.color }]}>
                  <Ionicons name={cat.icon} size={15} color={onCategory} />
                </View>
                <Text
                  style={[
                    styles.categoryText,
                    selected && styles.categoryTextSelected,
                  ]}
                >
                  {cat.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Note</Text>
        <TextInput
          {...inputProps}
          style={[styles.input, styles.noteInput]}
          value={note}
          onChangeText={setNote}
          placeholder="Optional note"
          multiline
          numberOfLines={3}
        />
      </View>

      <View style={styles.switchRow}>
        <View style={styles.switchText}>
          <Text style={styles.label}>Repeat yearly</Text>
          <Text style={styles.hint}>Show this event every year</Text>
        </View>
        <Switch
          value={recurring}
          onValueChange={setRecurring}
          trackColor={{ false: colors.track, true: colors.accent }}
          thumbColor="#FFFFFF"
          accessibilityLabel="Repeat yearly"
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Start year</Text>
        <Text style={styles.hint}>
          The year this event first occurred (optional)
        </Text>
        <TextInput
          {...inputProps}
          style={styles.input}
          value={startYear}
          onChangeText={setStartYear}
          placeholder={`e.g. ${new Date().getFullYear() - 1}`}
          keyboardType="number-pad"
          maxLength={4}
          returnKeyType="done"
        />
      </View>

      {!isNew && (
        <Pressable
          style={({ pressed }) => [styles.delete, pressed && styles.pressed]}
          onPress={() => confirmDelete(Number(id), () => router.back())}
          accessibilityRole="button"
        >
          <Text style={styles.deleteText}>Delete event</Text>
        </Pressable>
      )}
    </ScrollView>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.bg,
    },
    content: {
      padding: 18,
      gap: 20,
    },
    save: {
      backgroundColor: colors.accent,
      borderRadius: 12,
      paddingHorizontal: 18,
      paddingVertical: 8,
    },
    saveText: {
      color: colors.onAccent,
      fontFamily: fonts.sansBold,
      fontSize: 16,
    },
    pressed: {
      opacity: 0.7,
    },
    date: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
    },
    dateNumber: {
      color: colors.text,
      fontFamily: fonts.serif,
      fontSize: 56,
    },
    dateWeekday: {
      color: colors.text,
      fontFamily: fonts.serif,
      fontSize: 19,
    },
    dateMonth: {
      color: colors.textDim,
      fontFamily: fonts.sans,
      fontSize: 16,
    },
    section: {
      gap: 8,
    },
    label: {
      color: colors.text,
      fontFamily: fonts.sansBold,
      fontSize: 16,
    },
    hint: {
      color: colors.textDim,
      fontFamily: fonts.sans,
      fontSize: 14,
    },
    input: {
      color: colors.text,
      fontFamily: fonts.sans,
      fontSize: 17,
      backgroundColor: colors.sheet,
      borderRadius: 14,
      paddingHorizontal: 14,
      paddingVertical: 12,
    },
    noteInput: {
      minHeight: 88,
      textAlignVertical: "top",
    },
    categories: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
    },
    category: {
      flexBasis: "48%",
      flexGrow: 1,
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      padding: 10,
      borderRadius: 14,
      backgroundColor: colors.sheet,
    },
    swatch: {
      width: 28,
      height: 28,
      borderRadius: 9,
      alignItems: "center",
      justifyContent: "center",
    },
    categoryText: {
      color: colors.text,
      fontFamily: fonts.sansSemibold,
      fontSize: 15,
    },
    categoryTextSelected: {
      color: onCategory,
      fontFamily: fonts.sansBold,
    },
    switchRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    switchText: {
      flex: 1,
      gap: 2,
    },
    delete: {
      padding: 15,
      alignItems: "center",
      borderRadius: 14,
      borderWidth: 2,
      borderColor: colors.accentText,
    },
    deleteText: {
      color: colors.accentText,
      fontFamily: fonts.sansBold,
      fontSize: 16,
    },
  });
