import { Pressable, StyleSheet, Text, View } from "react-native";
import { recipeServingsLabel } from "./recipe-helpers";
import type { MealRecipe } from "@/src/graphql";
import { theme } from "@/constants/theme";

type RecipeRowProps = {
  recipe: MealRecipe;
  onPress: (recipe: MealRecipe) => void;
};

export function RecipeRow({ recipe, onPress }: RecipeRowProps) {
  const servingsLabel = recipeServingsLabel(recipe);

  return (
    <Pressable
      onPress={() => onPress(recipe)}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      accessibilityRole="button"
    >
      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={2}>
          {recipe.name}
        </Text>
        {servingsLabel ? <Text style={styles.meta}>{servingsLabel}</Text> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.borderSubtle,
    backgroundColor: theme.surface,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  content: {
    gap: 4,
  },
  name: {
    fontSize: 15,
    fontWeight: "600",
    color: theme.text,
  },
  meta: {
    fontSize: 12,
    color: theme.textMuted,
  },
  pressed: {
    opacity: 0.7,
  },
});
