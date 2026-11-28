import { useState, useEffect } from "react";
import {
  Appearance as NativeAppearance,
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import * as DocumentPicker from "expo-document-picker";
import {
  exportAllEventsJSON,
  exportAllEventsCSV,
  importEventsFromJSON,
  importEventsFromCSV,
  getNotifyTime,
  setNotifyTime,
  getAllEvents,
  getAppearance,
  setAppearance,
} from "../db";
import { rescheduleAllNotifications } from "../notifications";
import { Appearance } from "../types";
import { fonts, Palette, useStyles, useTheme } from "../constants/theme";
import { Segmented } from "../components/Segmented";

const appearances: { key: Appearance; label: string }[] = [
  { key: "unspecified", label: "System" },
  { key: "light", label: "Light" },
  { key: "dark", label: "Dark" },
];

const notificationTimes = [
  { label: "07:00", hour: 7, minute: 0 },
  { label: "08:00", hour: 8, minute: 0 },
  { label: "09:00", hour: 9, minute: 0 },
  { label: "12:00", hour: 12, minute: 0 },
  { label: "18:00", hour: 18, minute: 0 },
  { label: "21:00", hour: 21, minute: 0 },
];

async function shareFile(content: string, filename: string, mimeType: string) {
  const file = new File(Paths.cache, filename);
  file.write(content);
  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(file.uri, {
      mimeType,
      dialogTitle: `Export ${filename}`,
    });
  } else {
    Alert.alert(
      "Sharing not available",
      "Your device does not support file sharing.",
    );
  }
}

export default function SettingsScreen() {
  const colors = useTheme();
  const styles = useStyles(makeStyles);
  const insets = useSafeAreaInsets();
  const [appearance, setAppearanceState] = useState(getAppearance);
  const [notifyHour, setNotifyHour] = useState(9);
  const [notifyMinute, setNotifyMinute] = useState(0);

  useEffect(() => {
    const { hour, minute } = getNotifyTime();
    setNotifyHour(hour);
    setNotifyMinute(minute);
  }, []);

  function handleAppearanceChange(value: Appearance) {
    setAppearanceState(value);
    setAppearance(value);
    NativeAppearance.setColorScheme(value);
  }

  async function handleNotifyTimeChange(hour: number, minute: number) {
    setNotifyHour(hour);
    setNotifyMinute(minute);
    setNotifyTime(hour, minute);
    await rescheduleAllNotifications(getAllEvents(), hour, minute);
  }

  async function handleExportJSON() {
    try {
      await shareFile(
        exportAllEventsJSON(),
        "dately-events.json",
        "application/json",
      );
    } catch {
      Alert.alert("Export failed", "Could not export events.");
    }
  }

  async function handleExportCSV() {
    try {
      await shareFile(exportAllEventsCSV(), "dately-events.csv", "text/csv");
    } catch {
      Alert.alert("Export failed", "Could not export events.");
    }
  }

  async function handleImport() {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["application/json", "text/csv", "text/comma-separated-values"],
        copyToCacheDirectory: true,
      });
      if (result.canceled) return;

      const asset = result.assets[0];
      const content = new File(asset.uri).textSync();
      const isCSV = asset.name.endsWith(".csv");

      const { imported, skipped } = isCSV
        ? importEventsFromCSV(content)
        : importEventsFromJSON(content);

      // A reminder error must not be reported as a failed import
      let warning = "";
      if (imported > 0) {
        try {
          await rescheduleAllNotifications(
            getAllEvents(),
            notifyHour,
            notifyMinute,
          );
        } catch {
          warning = " Some reminders could not be scheduled.";
        }
      }

      Alert.alert(
        "Import complete",
        `${imported} event${imported !== 1 ? "s" : ""} imported${skipped > 0 ? `, ${skipped} skipped` : ""}.${warning}`,
      );
    } catch (e: any) {
      Alert.alert("Import failed", e?.message ?? "Could not read the file.");
    }
  }

  const dataActions = [
    {
      title: "Export as JSON",
      description: "Full data, all fields",
      icon: "share-outline",
      onPress: handleExportJSON,
    },
    {
      title: "Export as CSV",
      description: "Compatible with spreadsheets",
      icon: "share-outline",
      onPress: handleExportCSV,
    },
    {
      title: "Import from JSON or CSV",
      description: "Merges with existing events",
      icon: "download-outline",
      onPress: handleImport,
    },
  ] as const;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: insets.bottom + 24 },
      ]}
    >
      <View style={styles.section}>
        <Text style={styles.heading}>Appearance</Text>
        <Segmented
          options={appearances}
          value={appearance}
          onChange={handleAppearanceChange}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.heading}>Daily reminder time</Text>
        <View style={styles.times}>
          {notificationTimes.map((p) => {
            const active = p.hour === notifyHour && p.minute === notifyMinute;
            return (
              <Pressable
                key={p.label}
                style={[styles.time, active && styles.timeActive]}
                onPress={() => handleNotifyTimeChange(p.hour, p.minute)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
              >
                <Text
                  style={[styles.timeText, active && styles.timeTextActive]}
                >
                  {p.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.heading}>Your data</Text>
        <View style={styles.card}>
          {dataActions.map((action, i) => (
            <Pressable
              key={action.title}
              style={({ pressed }) => [
                styles.item,
                i > 0 && styles.divider,
                pressed && styles.pressed,
              ]}
              onPress={action.onPress}
              accessibilityRole="button"
            >
              <View style={styles.itemText}>
                <Text style={styles.itemTitle}>{action.title}</Text>
                <Text style={styles.itemDesc}>{action.description}</Text>
              </View>
              <Ionicons name={action.icon} size={22} color={colors.text} />
            </Pressable>
          ))}
        </View>
      </View>

      <Text style={styles.footer}>Week starts on Monday</Text>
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
      gap: 28,
    },
    section: {
      gap: 10,
    },
    heading: {
      color: colors.text,
      fontFamily: fonts.serif,
      fontSize: 18,
    },
    times: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
    },
    time: {
      flexBasis: "30%",
      flexGrow: 1,
      alignItems: "center",
      paddingVertical: 12,
      borderRadius: 14,
      backgroundColor: colors.sheet,
    },
    timeActive: {
      backgroundColor: colors.selected,
    },
    timeText: {
      color: colors.text,
      fontFamily: fonts.sansSemibold,
      fontSize: 17,
    },
    timeTextActive: {
      color: colors.onSelected,
      fontFamily: fonts.sansBold,
    },
    card: {
      backgroundColor: colors.sheet,
      borderRadius: 18,
      overflow: "hidden",
    },
    item: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      padding: 16,
    },
    divider: {
      borderTopWidth: 1,
      borderTopColor: colors.line,
    },
    pressed: {
      opacity: 0.6,
    },
    itemText: {
      flex: 1,
      gap: 2,
    },
    itemTitle: {
      color: colors.text,
      fontFamily: fonts.sansSemibold,
      fontSize: 17,
    },
    itemDesc: {
      color: colors.textDim,
      fontFamily: fonts.sans,
      fontSize: 14,
    },
    footer: {
      color: colors.textDim,
      fontFamily: fonts.sans,
      fontSize: 14,
      textAlign: "center",
    },
  });
