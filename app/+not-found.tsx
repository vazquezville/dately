import { Link, Stack } from "expo-router";
import { View, Text, StyleSheet } from "react-native";
import { colors } from "../constants/theme";

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: "Not found" }} />
      <View style={styles.container}>
        <Text style={styles.text}>This screen does not exist.</Text>
        <Link href="/" style={styles.link}>
          Go home
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.bg,
  },
  text: {
    color: colors.textSecondary,
    fontSize: 16,
    marginBottom: 16,
  },
  link: {
    color: colors.accent,
    fontSize: 16,
  },
});
