import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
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
import { takePendingRecipeDraft } from "@/src/components/meals/pending-recipe-draft";
import {
  RecipeForm,
  isRecipeFormValid,
  recipeFormToInput,
  toRecipeFormValues,
  type RecipeFormValues,
} from "@/src/components/meals/recipe-form";
import { useRecipeMutations } from "@/src/data";
import { theme } from "@/constants/theme";

export default function NewRecipeScreen() {
  const router = useRouter();
  const { folderId: folderIdParam } = useLocalSearchParams<{ folderId?: string }>();
  const folderId =
    typeof folderIdParam === "string" && folderIdParam.length > 0 ? folderIdParam : null;
  const { createRecipe, creating } = useRecipeMutations();
  const [form, setForm] = useState<RecipeFormValues>(
    () => takePendingRecipeDraft() ?? toRecipeFormValues(null),
  );
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    if (!isRecipeFormValid(form)) {
      return;
    }
    setError(null);
    try {
      const result = await createRecipe({
        ...recipeFormToInput(form),
        folderId,
      });
      const created = result.data?.createRecipe;
      if (created) {
        router.replace(`/(tabs)/meals/recipe/${created.id}`);
        return;
      }
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create recipe.");
    }
  }

  const canSave = isRecipeFormValid(form) && !creating;

  return (
    <>
      <Stack.Screen
        options={{
          title: "New recipe",
          headerRight: () => (
            <Pressable
              onPress={() => void handleSave()}
              disabled={!canSave}
              hitSlop={8}
              style={({ pressed }) => [(!canSave || pressed) && styles.pressed]}
            >
              {creating ? (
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
