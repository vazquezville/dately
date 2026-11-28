import { ScrollView, View, Text, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CalendarEvent } from "../types";
import { fonts, Palette, useStyles } from "../constants/theme";
import { MONTHS } from "../utils/date";
import { describeEvent } from "../utils/events";
import { EventRow } from "./EventRow";

interface Props {
  events: CalendarEvent[];
}

export function ScheduleView({ events }: Props) {
  const router = useRouter();
  const styles = useStyles(makeStyles);
  const insets = useSafeAreaInsets();
  const currentYear = new Date().getFullYear();

  // Group by month (0-indexed), sort by day within each group
  const byMonth: CalendarEvent[][] = Array.from({ length: 12 }, () => []);
  for (const e of events) {
    const m = parseInt(e.date.slice(5, 7), 10) - 1;
    if (m >= 0 && m < 12) byMonth[m].push(e);
  }
  for (const group of byMonth) {
    group.sort(
      (a, b) => parseInt(a.date.slice(8), 10) - parseInt(b.date.slice(8), 10),
    );
  }

  const hasAny = byMonth.some((g) => g.length > 0);

  return (
    <ScrollView
      style={styles.sheet}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: insets.bottom + 16 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {!hasAny && (
        <Text style={styles.empty}>
          No events yet. Add your first one from the Month view.
        </Text>
      )}
      {byMonth.map((group, monthIndex) => {
        if (group.length === 0) return null;
        return (
          <View key={monthIndex}>
            <Text style={styles.month}>{MONTHS[monthIndex]}</Text>
            {group.map((event) => (
              <EventRow
                key={`${event.id}-${event.date}`}
                event={event}
                meta={describeEvent(event, currentYear)}
                day={parseInt(event.date.slice(8), 10)}
                onPress={() => router.push(`/event/${event.id}`)}
              />
            ))}
          </View>
        );
      })}
    </ScrollView>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    sheet: {
      flex: 1,
      backgroundColor: colors.sheet,
      borderTopLeftRadius: 26,
      borderTopRightRadius: 26,
    },
    content: {
      paddingHorizontal: 18,
      paddingTop: 16,
      gap: 18,
    },
    month: {
      color: colors.text,
      fontFamily: fonts.serif,
      fontSize: 22,
      marginBottom: 4,
    },
    empty: {
      color: colors.textDim,
      fontFamily: fonts.sans,
      fontSize: 16,
    },
  });
