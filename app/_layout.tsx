import { useEffect } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { initDB } from "../db";
import { colors } from "../constants/theme";
import {
  requestNotificationPermissions,
  setupAndroidChannel,
} from "../notifications";

export default function RootLayout() {
  useEffect(() => {
    initDB();
    setupAndroidChannel();
    requestNotificationPermissions();
  }, []);

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.text,
          contentStyle: { backgroundColor: colors.bg },
          headerShadowVisible: false,
        }}
      >
        <Stack.Screen name="index" options={{ title: "Dately" }} />
        <Stack.Screen name="day/[date]" options={{ headerBackTitle: "" }} />
        <Stack.Screen name="event/[id]" options={{ headerBackTitle: "" }} />
        <Stack.Screen name="settings" options={{ title: "Settings" }} />
      </Stack>
    </>
  );
}
