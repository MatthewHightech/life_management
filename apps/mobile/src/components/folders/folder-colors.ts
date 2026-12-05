import type { FolderColor } from "@life/shared";

export type FolderColorOption = {
  value: FolderColor;
  label: string;
  backgroundColor: string;
};

export const FOLDER_COLOR_OPTIONS: FolderColorOption[] = [
  { value: "BLUSH", label: "Blush", backgroundColor: "#f9d5d3" },
  { value: "SKY", label: "Sky", backgroundColor: "#c8e4f5" },
  { value: "LAVENDER", label: "Lavender", backgroundColor: "#d8cff5" },
  { value: "LEMON", label: "Lemon", backgroundColor: "#f5ecc8" },
  { value: "PEACH", label: "Peach", backgroundColor: "#f5dcc8" },
  { value: "SAGE", label: "Sage", backgroundColor: "#d5e0d0" },
];

const colorByValue = new Map(FOLDER_COLOR_OPTIONS.map((option) => [option.value, option]));

export function getFolderColorOption(color: FolderColor): FolderColorOption {
  return colorByValue.get(color) ?? FOLDER_COLOR_OPTIONS[0];
}
