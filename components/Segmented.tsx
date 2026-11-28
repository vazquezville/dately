import {
  View,
  Text,
  Pressable,
  StyleSheet,
  StyleProp,
  ViewStyle,
} from "react-native";
import { fonts, Palette, useStyles } from "../constants/theme";

interface Props<T extends string> {
  options: { key: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  style?: StyleProp<ViewStyle>;
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  style,
}: Props<T>) {
  const styles = useStyles(makeStyles);

  return (
    <View style={[styles.track, style]}>
      {options.map(({ key, label }) => {
        const active = key === value;
        return (
          <Pressable
            key={key}
            onPress={() => onChange(key)}
            style={[styles.segment, active && styles.segmentActive]}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
          >
            <Text style={[styles.label, active && styles.labelActive]}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    track: {
      flexDirection: "row",
      backgroundColor: colors.track,
      borderRadius: 14,
      padding: 4,
    },
    segment: {
      flex: 1,
      alignItems: "center",
      paddingVertical: 8,
      borderRadius: 10,
    },
    segmentActive: {
      backgroundColor: colors.selected,
    },
    label: {
      color: colors.textDim,
      fontFamily: fonts.sansSemibold,
      fontSize: 14,
    },
    labelActive: {
      color: colors.onSelected,
    },
  });
