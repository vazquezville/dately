import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { getCategory } from "../constants/categories";
import {
  fonts,
  onCategory,
  Palette,
  useStyles,
  useTheme,
} from "../constants/theme";
import { ordinal } from "../notifications";
import { CalendarEvent } from "../types";

interface Props {
  event: CalendarEvent;
  meta: string;
  // Day of month shown in the tile
  day?: number;
  // Year count shown in the tile, falls back to the category icon
  count?: number | null;
  showNote?: boolean;
  onPress: () => void;
  onDelete?: () => void;
}

export function EventRow({
  event,
  meta,
  day,
  count,
  showNote,
  onPress,
  onDelete,
}: Props) {
  const colors = useTheme();
  const styles = useStyles(makeStyles);
  const category = getCategory(event.category);

  return (
    <View style={styles.row}>
      <Pressable
        style={({ pressed }) => [styles.main, pressed && styles.pressed]}
        onPress={onPress}
        accessibilityRole="button"
      >
        <View style={[styles.tile, { backgroundColor: category.color }]}>
          {day != null ? (
            <Text style={styles.number}>{day}</Text>
          ) : count != null ? (
            <Text style={styles.number}>
              {count}
              <Text style={styles.suffix}>
                {ordinal(count).slice(String(count).length)}
              </Text>
            </Text>
          ) : (
            <Ionicons name={category.icon} size={21} color={onCategory} />
          )}
        </View>
        <View style={styles.info}>
          <Text style={styles.title}>{event.title}</Text>
          <Text style={styles.meta}>{meta}</Text>
          {showNote && event.note ? (
            <Text style={styles.note}>{event.note}</Text>
          ) : null}
        </View>
      </Pressable>
      {onDelete && (
        <Pressable
          onPress={onDelete}
          style={styles.delete}
          accessibilityRole="button"
          accessibilityLabel={`Delete ${event.title}`}
        >
          <Ionicons name="close" size={18} color={colors.textDim} />
        </Pressable>
      )}
    </View>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
    },
    main: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      paddingVertical: 7,
    },
    pressed: {
      opacity: 0.6,
    },
    tile: {
      width: 48,
      height: 48,
      borderRadius: 14,
      alignItems: "center",
      justifyContent: "center",
    },
    number: {
      color: onCategory,
      fontFamily: fonts.serif,
      fontSize: 21,
    },
    suffix: {
      fontSize: 12,
    },
    info: {
      flex: 1,
      gap: 1,
    },
    title: {
      color: colors.text,
      fontFamily: fonts.sansSemibold,
      fontSize: 17,
    },
    meta: {
      color: colors.textDim,
      fontFamily: fonts.sans,
      fontSize: 14,
    },
    note: {
      color: colors.text,
      fontFamily: fonts.sans,
      fontSize: 14,
      marginTop: 3,
    },
    delete: {
      width: 40,
      height: 44,
      alignItems: "center",
      justifyContent: "center",
    },
  });
