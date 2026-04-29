import { useState, useCallback, useRef } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter, useFocusEffect, Stack } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { CalendarGrid } from "../components/CalendarGrid";
import { WeekView } from "../components/WeekView";
import { YearView } from "../components/YearView";
import { ViewSwitcher } from "../components/ViewSwitcher";
import { DayPanel } from "../components/DayPanel";
import { ScheduleView } from "../components/ScheduleView";
import {
  getEventsForMonth,
  getEventsForWeek,
  getEventsForYear,
  getAllEvents,
} from "../db";
import { CalendarEvent, ViewMode } from "../types";
import { colors } from "../constants/theme";

const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function getMonday(d: Date): Date {
  const date = new Date(d);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  date.setHours(0, 0, 0, 0);
  return date;
}

function formatWeekLabel(weekStart: Date): string {
  const end = new Date(weekStart);
  end.setDate(end.getDate() + 6);
  const sm = weekStart.toLocaleDateString("en-US", { month: "short" });
  const em = end.toLocaleDateString("en-US", { month: "short" });
  return sm === em
    ? `${sm} ${weekStart.getDate()} – ${end.getDate()}`
    : `${sm} ${weekStart.getDate()} – ${em} ${end.getDate()}`;
}

function toDateStr(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function CalendarScreen() {
  const router = useRouter();
  const now = new Date();

  const [viewMode, setViewMode] = useState<ViewMode>("month");
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [weekStart, setWeekStart] = useState(getMonday(now));
  const [selectedDate, setSelectedDate] = useState(toDateStr(now));
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const swipeOrigin = useRef<{ x: number; y: number } | null>(null);

  const loadEvents = useCallback(() => {
    if (viewMode === "month") setEvents(getEventsForMonth(year, month));
    else if (viewMode === "week") setEvents(getEventsForWeek(weekStart));
    else if (viewMode === "schedule") setEvents(getAllEvents());
    else setEvents(getEventsForYear(year));
  }, [viewMode, year, month, weekStart]);

  useFocusEffect(loadEvents);

  function prev() {
    if (viewMode === "month") {
      if (month === 1) {
        setYear((y) => y - 1);
        setMonth(12);
      } else setMonth((m) => m - 1);
    } else if (viewMode === "week") {
      setWeekStart((d) => {
        const n = new Date(d);
        n.setDate(n.getDate() - 7);
        return n;
      });
    } else if (viewMode !== "schedule") {
      setYear((y) => y - 1);
    }
  }

  function next() {
    if (viewMode === "month") {
      if (month === 12) {
        setYear((y) => y + 1);
        setMonth(1);
      } else setMonth((m) => m + 1);
    } else if (viewMode === "week") {
      setWeekStart((d) => {
        const n = new Date(d);
        n.setDate(n.getDate() + 7);
        return n;
      });
    } else if (viewMode !== "schedule") {
      setYear((y) => y + 1);
    }
  }

  function goToToday() {
    const realNow = new Date();
    setYear(realNow.getFullYear());
    setMonth(realNow.getMonth() + 1);
    setWeekStart(getMonday(realNow));
    setSelectedDate(toDateStr(realNow));
  }

  function handleViewChange(mode: ViewMode) {
    const [sy, sm, sd] = selectedDate.split("-").map(Number);
    const selected = new Date(sy, sm - 1, sd);
    if (mode === "week") setWeekStart(getMonday(selected));
    else if (mode === "month") {
      setMonth(selected.getMonth() + 1);
      setYear(selected.getFullYear());
    } else if (mode === "year") setYear(selected.getFullYear());
    setViewMode(mode);
  }

  const headerLabel =
    viewMode === "year"
      ? String(year)
      : viewMode === "month"
        ? `${months[month - 1]} ${year}`
        : viewMode === "schedule"
          ? "Schedule"
          : formatWeekLabel(weekStart);

  const isSchedule = viewMode === "schedule";

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: "",
          headerLeft: () => (
            <View style={styles.headerLeft}>
              {!isSchedule && (
                <TouchableOpacity onPress={prev} style={styles.navBtn}>
                  <Ionicons
                    name="chevron-back"
                    size={22}
                    color={colors.accent}
                  />
                </TouchableOpacity>
              )}
              <TouchableOpacity onPress={goToToday}>
                <Text
                  style={[
                    styles.monthTitle,
                    isSchedule && styles.monthTitleSchedule,
                  ]}
                >
                  {headerLabel}
                </Text>
              </TouchableOpacity>
              {!isSchedule && (
                <TouchableOpacity onPress={next} style={styles.navBtn}>
                  <Ionicons
                    name="chevron-forward"
                    size={22}
                    color={colors.accent}
                  />
                </TouchableOpacity>
              )}
            </View>
          ),
          headerRight: () => (
            <TouchableOpacity
              onPress={() => router.push("/settings")}
              style={styles.headerBtn}
            >
              <Ionicons
                name="settings-outline"
                size={22}
                color={colors.textSecondary}
              />
            </TouchableOpacity>
          ),
        }}
      />

      <ViewSwitcher mode={viewMode} onChange={handleViewChange} />

      <View
        style={[styles.calendarSection, isSchedule && styles.calendarFull]}
        onTouchStart={(e) => {
          if (viewMode !== "month") return;
          swipeOrigin.current = {
            x: e.nativeEvent.pageX,
            y: e.nativeEvent.pageY,
          };
        }}
        onTouchEnd={(e) => {
          if (viewMode !== "month" || !swipeOrigin.current) return;
          const dx = e.nativeEvent.pageX - swipeOrigin.current.x;
          const dy = e.nativeEvent.pageY - swipeOrigin.current.y;
          swipeOrigin.current = null;
          if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 40) {
            dx < 0 ? next() : prev();
          }
        }}
      >
        {viewMode === "month" && (
          <CalendarGrid
            year={year}
            month={month}
            events={events}
            selectedDate={selectedDate}
            onDayPress={setSelectedDate}
          />
        )}
        {viewMode === "week" && (
          <WeekView
            weekStart={weekStart}
            events={events}
            selectedDate={selectedDate}
            onDayPress={setSelectedDate}
          />
        )}
        {viewMode === "year" && (
          <YearView
            year={year}
            events={events}
            onMonthPress={(m) => {
              setMonth(m);
              setViewMode("month");
            }}
          />
        )}
        {viewMode === "schedule" && <ScheduleView events={events} />}
      </View>

      {!isSchedule && (
        <View style={styles.panelSection}>
          <DayPanel date={selectedDate} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingTop: 4,
  },
  calendarSection: {
    flex: 3,
  },
  calendarFull: {
    flex: 1,
  },
  panelSection: {
    flex: 2,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerBtn: {
    padding: 4,
  },
  navBtn: {
    padding: 6,
  },
  monthTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "600",
    marginHorizontal: 4,
  },
  monthTitleSchedule: {
    marginHorizontal: 0,
  },
});
