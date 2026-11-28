import { StyleSheet } from "react-native";
import { ViewMode } from "../types";
import { Segmented } from "./Segmented";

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
    <Segmented
      options={modes}
      value={mode}
      onChange={onChange}
      style={styles.switcher}
    />
  );
}

const styles = StyleSheet.create({
  switcher: {
    marginHorizontal: 12,
    marginBottom: 10,
  },
});
