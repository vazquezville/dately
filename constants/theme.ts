import { useMemo } from "react";
import { useColorScheme } from "react-native";

const light = {
  bg: "#E8EBF0",
  sheet: "#FFFFFF",
  track: "#D8DCE4",
  line: "#E1E4EA",
  text: "#15181F",
  textDim: "#555B69",
  accent: "#D3241C",
  accentText: "#C01F18",
  onAccent: "#FFFFFF",
  selected: "#15181F",
  onSelected: "#FFFFFF",
};

export type Palette = typeof light;

const dark: Palette = {
  bg: "#1B1E26",
  sheet: "#272B36",
  track: "#313644",
  line: "#383E4C",
  text: "#F2F4F8",
  textDim: "#A3AABA",
  accent: "#D9302A",
  accentText: "#FF7B70",
  onAccent: "#FFFFFF",
  selected: "#F2F4F8",
  onSelected: "#15181F",
};

// Text color on top of category fills, same in both themes
export const onCategory = "#15181F";

// Serif for titles and date numbers, sans for everything else
export const fonts = {
  serifMedium: "SourceSerif4_500Medium",
  serif: "SourceSerif4_600SemiBold",
  serifBold: "SourceSerif4_700Bold",
  sans: "SourceSans3_400Regular",
  sansSemibold: "SourceSans3_600SemiBold",
  sansBold: "SourceSans3_700Bold",
} as const;

export function useTheme(): Palette {
  return useColorScheme() === "dark" ? dark : light;
}

export function useStyles<T>(factory: (colors: Palette) => T): T {
  const colors = useTheme();
  return useMemo(() => factory(colors), [factory, colors]);
}
