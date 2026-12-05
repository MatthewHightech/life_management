import {
  RECIPE_MULTIPLIERS,
  formatRecipeMultiplierLabel,
  type RecipeMultiplier,
} from "@life/shared";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { toRecipeMultiplier } from "./recipe-helpers";
import { theme } from "@/constants/theme";

type RecipeMultiplierControlProps = {
  value: number;
  onChange: (value: RecipeMultiplier) => void;
  disabled?: boolean;
};

export function RecipeMultiplierControl({
  value,
  onChange,
  disabled = false,
}: RecipeMultiplierControlProps) {
  const multiplier = toRecipeMultiplier(value);

  return (
    <View style={styles.row}>
      {RECIPE_MULTIPLIERS.map((option) => {
        const selected = option === multiplier;
        return (
          <Pressable
            key={option}
            disabled={disabled}
            onPress={() => onChange(option)}
            style={({ pressed }) => [
              styles.chip,
              selected && styles.chipSelected,
              pressed && !disabled && styles.pressed,
              disabled && styles.disabled,
            ]}
            accessibilityRole="button"
            accessibilityState={{ selected, disabled }}
          >
            <Text style={[styles.label, selected && styles.labelSelected]}>
              {formatRecipeMultiplierLabel(option)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.borderSubtle,
    backgroundColor: theme.surface,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipSelected: {
    borderColor: theme.secondary,
    backgroundColor: "#e3f1f4",
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: theme.textMuted,
  },
  labelSelected: {
    color: theme.secondary,
  },
  pressed: {
    opacity: 0.7,
  },
  disabled: {
    opacity: 0.5,
  },
});
