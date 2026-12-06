import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  RecipeForm,
  isRecipeFormValid,
  recipeFormToInput,
  toRecipeFormValues,
  type RecipeFormValues,
} from "@/src/components/meals/recipe-form";
import { useMealPlan, useRecipeMutations } from "@/src/data";
import { theme } from "@/constants/theme";

export default function RecipeEditScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { recipes, loading } = useMealPlan();
  const { updateRecipe, updating } = useRecipeMutations();
  const recipe = useMemo(() => recipes.find((item) => item.id === id), [id, recipes]);
  const [form, setForm] = useState<RecipeFormValues>(() => toRecipeFormValues(recipe));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (recipe) {
      setForm(toRecipeFormValues(recipe));
    }
  }, [recipe]);

  async function handleSave() {
    if (!recipe || !isRecipeFormValid(form)) {
      return;
    }
    setError(null);
    try {
      await updateRecipe(recipe.id, recipeFormToInput(form));
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save recipe.");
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

  const canSave = isRecipeFormValid(form) && !updating;

  return (
    <>
      <Stack.Screen
        options={{
          title: "Edit recipe",
          headerRight: () => (
            <Pressable
              onPress={() => void handleSave()}
              disabled={!canSave}
              hitSlop={8}
              style={({ pressed }) => [(!canSave || pressed) && styles.pressed]}
            >
              {updating ? (
                <ActivityIndicator size="small" color={theme.primary} />
              ) : (
                <Text style={[styles.saveAction, !canSave && styles.saveDisabled]}>Save</Text>
              )}
            </Pressable>
          ),
        }}
      />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <RecipeForm values={form} onChange={setForm} />
          {error ? <Text style={styles.error}>{error}</Text> : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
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
    paddingBottom: 40,
  },
  saveAction: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.primary,
  },
  saveDisabled: {
    color: theme.textMuted,
  },
  error: {
    marginTop: 16,
    color: theme.error,
    fontSize: 14,
  },
  pressed: {
    opacity: 0.7,
  },
});
