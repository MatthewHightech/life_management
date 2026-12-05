import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  formatIngredientLine,
  servingsDescription,
  toRecipeMultiplier,
} from "@/src/components/meals/recipe-helpers";
import { RecipeMultiplierControl } from "@/src/components/meals/recipe-multiplier-control";
import { useMealPlan, useRecipeMutations } from "@/src/data";
import { theme } from "@/constants/theme";

export default function RecipeViewScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { recipes, loading } = useMealPlan();
  const { updateRecipe, updating } = useRecipeMutations();
  const [savingMultiplier, setSavingMultiplier] = useState(false);

  const recipe = useMemo(() => recipes.find((item) => item.id === id), [id, recipes]);

  async function handleMultiplierChange(next: number) {
    if (!recipe) {
      return;
    }
    setSavingMultiplier(true);
    try {
      await updateRecipe(recipe.id, { recipeMultiplier: next });
    } finally {
      setSavingMultiplier(false);
    }
  }

  if (loading && !recipe) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  if (!recipe) {
    return (
      <View style={styles.centered}>
        <Text style={styles.missing}>Recipe not found.</Text>
      </View>
    );
  }

  const multiplier = toRecipeMultiplier(recipe.recipeMultiplier);

  return (
    <>
      <Stack.Screen
        options={{
          title: recipe.name,
          headerRight: () => (
            <Pressable
              onPress={() => router.push(`/(tabs)/meals/recipe/${recipe.id}/edit`)}
              hitSlop={8}
              style={({ pressed }) => [pressed && styles.pressed]}
            >
              <Text style={styles.editAction}>Edit</Text>
            </Pressable>
          ),
        }}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.subtitle}>{servingsDescription(recipe)}</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recipe multiplier</Text>
          <RecipeMultiplierControl
            value={multiplier}
            disabled={updating || savingMultiplier}
            onChange={(next) => void handleMultiplierChange(next)}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ingredients</Text>
          {recipe.ingredients.length > 0 ? (
            <View style={styles.ingredientList}>
              {recipe.ingredients.map((ingredient) => (
                <Text key={ingredient.id} style={styles.ingredient}>
                  {formatIngredientLine(ingredient, multiplier)}
                </Text>
              ))}
            </View>
          ) : (
            <Text style={styles.muted}>No ingredients listed.</Text>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Instructions</Text>
          {recipe.instructions?.trim() ? (
            <Text style={styles.instructions}>{recipe.instructions.trim()}</Text>
          ) : (
            <Text style={styles.muted}>No instructions listed.</Text>
          )}
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  missing: {
    fontSize: 16,
    color: theme.textMuted,
  },
  content: {
    padding: 16,
    gap: 24,
    paddingBottom: 40,
  },
  subtitle: {
    fontSize: 14,
    color: theme.textMuted,
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.4,
    textTransform: "uppercase",
    color: theme.textMuted,
  },
  ingredientList: {
    gap: 8,
  },
  ingredient: {
    fontSize: 15,
    color: theme.text,
    lineHeight: 22,
  },
  instructions: {
    fontSize: 15,
    color: theme.text,
    lineHeight: 24,
  },
  muted: {
    fontSize: 14,
    color: theme.textMuted,
  },
  editAction: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.primary,
  },
  pressed: {
    opacity: 0.7,
  },
});
