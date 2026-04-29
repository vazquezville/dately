import { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native";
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
} from "../db";
import { rescheduleAllNotifications } from "../notifications";
import { colors } from "../constants/theme";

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
  const [notifyHour, setNotifyHour] = useState(9);
  const [notifyMinute, setNotifyMinute] = useState(0);

  useEffect(() => {
    const { hour, minute } = getNotifyTime();
    setNotifyHour(hour);
    setNotifyMinute(minute);
  }, []);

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

      Alert.alert(
        "Import complete",
        `${imported} event${imported !== 1 ? "s" : ""} imported${skipped > 0 ? `, ${skipped} skipped` : ""}.`,
      );
    } catch (e: any) {
      Alert.alert("Import failed", e?.message ?? "Could not read the file.");
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Notifications</Text>
      <View style={styles.card}>
        <View style={styles.item}>
          <Text style={styles.itemTitle}>Daily reminder time</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.presetRow}>
          {notificationTimes.map((p) => {
            const active = p.hour === notifyHour && p.minute === notifyMinute;
            return (
              <TouchableOpacity
                key={p.label}
                style={[styles.presetChip, active && styles.presetChipActive]}
                onPress={() => handleNotifyTimeChange(p.hour, p.minute)}
              >
                <Text
                  style={[
                    styles.presetChipText,
                    active && styles.presetChipTextActive,
                  ]}
                >
                  {p.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <Text style={styles.sectionTitle}>Export</Text>
      <View style={styles.card}>
        <TouchableOpacity style={styles.item} onPress={handleExportJSON}>
          <View>
            <Text style={styles.itemTitle}>Export as JSON</Text>
            <Text style={styles.itemDesc}>Full data, all fields</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <View style={styles.divider} />

        <TouchableOpacity style={styles.item} onPress={handleExportCSV}>
          <View>
            <Text style={styles.itemTitle}>Export as CSV</Text>
            <Text style={styles.itemDesc}>Compatible with spreadsheets</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>Import</Text>
      <View style={styles.card}>
        <TouchableOpacity style={styles.item} onPress={handleImport}>
          <View>
            <Text style={styles.itemTitle}>Import from JSON or CSV</Text>
            <Text style={styles.itemDesc}>Merges with existing events</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.footer}>Week starts on Monday</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
    padding: 16,
    gap: 8,
  },
  sectionTitle: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 0,
    marginLeft: 4,
    marginTop: 8,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 10,
    overflow: "hidden",
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
  },
  itemTitle: {
    color: colors.text,
    fontSize: 16,
  },
  itemDesc: {
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: 2,
  },
  chevron: {
    color: colors.textSecondary,
    fontSize: 22,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
    marginLeft: 16,
  },
  presetRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    padding: 12,
  },
  presetChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  presetChipActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accent,
  },
  presetChipText: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: "500",
  },
  presetChipTextActive: {
    color: "#fff",
  },
  footer: {
    color: colors.textMuted,
    fontSize: 13,
    textAlign: "center",
    marginTop: 8,
  },
});
