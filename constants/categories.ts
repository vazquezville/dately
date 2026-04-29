import { EventCategory } from "../types";

export const CATEGORIES: Record<
  EventCategory,
  { label: string; color: string }
> = {
  anniversary: { label: "Anniversary", color: "#E07C7C" },
  birthday: { label: "Birthday", color: "#7CB8E0" },
  memorial: { label: "Memorial", color: "#9B9B9B" },
  custom: { label: "Custom", color: "#7CE0A0" },
};
