import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { ViewMode } from "../types";
import { colors } from "../constants/theme";

const modes: { key: ViewMode; label: string }[] = [
  { key: "year", label: "Year" },
  { key: "month", label: "Month" },
  { key: "week", label: "Week" },
  { key: "schedule", label: "Schedule" },
];

interface Props {
  mode: ViewMode;
  onChange: (mode: ViewMode) => void;
}

export function ViewSwitcher({ mode, onChange }: Props) {
  return (
    <View style={styles.container}>
      {modes.map(({ key, label }) => (
        <TouchableOpacity
          key={key}
          onPress={() => onChange(key)}
          style={[styles.pill, mode === key && styles.pillActive]}
          activeOpacity={0.7}
        >
          <Text style={[styles.label, mode === key && styles.labelActive]}>
            {label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 10,
  },
  pill: {
    paddingHorizontal: 18,
    paddingVertical: 5,
    borderRadius: 20,
    backgroundColor: colors.card,
  },
  pillActive: {
    backgroundColor: colors.accent,
  },
  label: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: "500",
  },
  labelActive: {
    color: "#fff",
    fontWeight: "600",
  },
});
