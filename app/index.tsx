import { useState, useCallback, useRef } from "react";
import { View, StyleSheet } from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { CalendarGrid } from "../components/CalendarGrid";
import { CalendarHeader } from "../components/CalendarHeader";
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
import {
  addDays,
  getMonday,
  MONTHS,
  parseDateStr,
  toDateStr,
} from "../utils/date";

function formatWeekLabel(weekStart: Date): string {
  const end = addDays(weekStart, 6);
  const sm = weekStart.toLocaleDateString("en-US", { month: "short" });
  const em = end.toLocaleDateString("en-US", { month: "short" });
  return sm === em
    ? `${sm} ${weekStart.getDate()} – ${end.getDate()}`
    : `${sm} ${weekStart.getDate()} – ${em} ${end.getDate()}`;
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
      setWeekStart((d) => addDays(d, -7));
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
      setWeekStart((d) => addDays(d, 7));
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
    const selected = parseDateStr(selectedDate);
    if (mode === "week") setWeekStart(getMonday(selected));
    else if (mode === "month") {
      setMonth(selected.getMonth() + 1);
      setYear(selected.getFullYear());
    } else if (mode === "year") setYear(selected.getFullYear());
    setViewMode(mode);
  }

  const isSchedule = viewMode === "schedule";
  const title =
    viewMode === "year"
      ? String(year)
      : viewMode === "month"
        ? MONTHS[month - 1]
        : isSchedule
          ? "Schedule"
          : formatWeekLabel(weekStart);
  const titleYear =
    viewMode === "month"
      ? year
      : viewMode === "week"
        ? weekStart.getFullYear()
        : undefined;

  return (
    <View style={styles.container}>
      <CalendarHeader
        title={title}
        year={titleYear}
        onTitlePress={goToToday}
        onPrev={isSchedule ? undefined : prev}
        onNext={isSchedule ? undefined : next}
        onSettings={() => router.push("/settings")}
      />

      <ViewSwitcher mode={viewMode} onChange={handleViewChange} />

      {viewMode === "month" ? (
        <>
          <View
            onTouchStart={(e) => {
              swipeOrigin.current = {
                x: e.nativeEvent.pageX,
                y: e.nativeEvent.pageY,
              };
            }}
            onTouchEnd={(e) => {
              if (!swipeOrigin.current) return;
              const dx = e.nativeEvent.pageX - swipeOrigin.current.x;
              const dy = e.nativeEvent.pageY - swipeOrigin.current.y;
              swipeOrigin.current = null;
              if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 40) {
                dx < 0 ? next() : prev();
              }
            }}
          >
            <CalendarGrid
              year={year}
              month={month}
              events={events}
              selectedDate={selectedDate}
              onDayPress={setSelectedDate}
            />
          </View>
          <DayPanel date={selectedDate} onChange={loadEvents} />
        </>
      ) : viewMode === "week" ? (
        <WeekView
          weekStart={weekStart}
          events={events}
          selectedDate={selectedDate}
          onDayPress={setSelectedDate}
        />
      ) : viewMode === "year" ? (
        <YearView
          year={year}
          events={events}
          onMonthPress={(m) => {
            setMonth(m);
            setViewMode("month");
          }}
        />
      ) : (
        <ScheduleView events={events} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
