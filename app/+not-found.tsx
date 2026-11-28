import { Link, Stack } from "expo-router";
import { View, Text, StyleSheet } from "react-native";
import { fonts, Palette, useStyles } from "../constants/theme";

export default function NotFoundScreen() {
  const styles = useStyles(makeStyles);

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

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    container: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.bg,
    },
    text: {
      color: colors.textDim,
      fontFamily: fonts.sans,
      fontSize: 17,
      marginBottom: 16,
    },
    link: {
      color: colors.accentText,
      fontFamily: fonts.sansBold,
      fontSize: 17,
    },
  });
