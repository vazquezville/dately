import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { fonts, Palette, useStyles, useTheme } from "../constants/theme";

interface Props {
  title: string;
  year?: number;
  onTitlePress: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onSettings: () => void;
}

export function CalendarHeader({
  title,
  year,
  onTitlePress,
  onPrev,
  onNext,
  onSettings,
}: Props) {
  const colors = useTheme();
  const styles = useStyles(makeStyles);
  const insets = useSafeAreaInsets();

  const buttons = [
    { icon: "chevron-back", label: "Previous", onPress: onPrev },
    { icon: "chevron-forward", label: "Next", onPress: onNext },
    { icon: "options-outline", label: "Settings", onPress: onSettings },
  ] as const;

  return (
    <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
      <Pressable
        onPress={onTitlePress}
        style={styles.titleArea}
        accessibilityRole="button"
        accessibilityHint="Goes to today"
      >
        <Text style={styles.title} numberOfLines={1} adjustsFontSizeToFit>
          {title}
          {year != null && <Text style={styles.year}> {year}</Text>}
        </Text>
      </Pressable>
      {buttons.map(({ icon, label, onPress }) =>
        onPress ? (
          <Pressable
            key={label}
            onPress={onPress}
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={label}
          >
            <Ionicons name={icon} size={23} color={colors.text} />
          </Pressable>
        ) : null,
      )}
    </View>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    header: {
      flexDirection: "row",
      alignItems: "center",
      paddingLeft: 18,
      paddingRight: 8,
      paddingBottom: 12,
    },
    titleArea: {
      flex: 1,
    },
    title: {
      color: colors.text,
      fontFamily: fonts.serif,
      fontSize: 30,
    },
    year: {
      color: colors.textDim,
      fontFamily: fonts.serifMedium,
      fontSize: 19,
    },
    button: {
      width: 40,
      height: 44,
      alignItems: "center",
      justifyContent: "center",
    },
    pressed: {
      opacity: 0.5,
    },
  });
