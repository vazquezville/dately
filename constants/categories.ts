import type { ComponentProps } from "react";
import type { Ionicons } from "@expo/vector-icons";
import { EventCategory } from "../types";

type Category = {
  label: string;
  color: string;
  icon: ComponentProps<typeof Ionicons>["name"];
};

export const CATEGORIES: Record<EventCategory, Category> = {
  anniversary: { label: "Anniversary", color: "#FF9AA8", icon: "heart" },
  birthday: { label: "Birthday", color: "#8CC5FF", icon: "gift" },
  memorial: { label: "Memorial", color: "#BFC4D1", icon: "flower" },
  custom: { label: "Custom", color: "#8FDC9F", icon: "star" },
};

// Imported events may carry unknown categories
export function getCategory(key: string): Category {
  return CATEGORIES[key as EventCategory] ?? CATEGORIES.custom;
}
