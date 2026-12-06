import { DEFAULT_RECIPE_MULTIPLIER, type RecipeMultiplier } from "@life/shared";
import { SymbolView } from "expo-symbols";
import { Keyboard, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { RecipeMultiplierControl } from "./recipe-multiplier-control";
import { toRecipeMultiplier } from "./recipe-helpers";
import { TextField } from "@/src/components/field";
import { theme } from "@/constants/theme";

export type RecipeFormValues = {
  name: string;
  instructions: string;
  servings: string;
  recipeMultiplier: RecipeMultiplier;
  ingredients: { name: string; quantity: string; unit: string }[];
};

type RecipeSource = {
  name: string;
  instructions?: string | null;
  servings?: number | null;
  recipeMultiplier?: number | null;
  ingredients: { name: string; quantity?: string | null; unit?: string | null }[];
};

const emptyIngredient = { name: "", quantity: "", unit: "" };

export function toRecipeFormValues(recipe?: RecipeSource | null): RecipeFormValues {
  if (!recipe) {
    return {
      name: "",
      instructions: "",
      servings: "",
      recipeMultiplier: DEFAULT_RECIPE_MULTIPLIER,
      ingredients: [{ ...emptyIngredient }],
    };
  }

  return {
    name: recipe.name,
    instructions: recipe.instructions ?? "",
    servings: recipe.servings?.toString() ?? "",
    recipeMultiplier: toRecipeMultiplier(recipe.recipeMultiplier),
    ingredients:
      recipe.ingredients.length > 0
        ? recipe.ingredients.map((ingredient) => ({
            name: ingredient.name,
            quantity: ingredient.quantity ?? "",
            unit: ingredient.unit ?? "",
          }))
        : [{ ...emptyIngredient }],
  };
}

export function recipeFormToInput(form: RecipeFormValues) {
  const ingredients = form.ingredients
    .map((ingredient) => ({
      name: ingredient.name.trim(),
      quantity: ingredient.quantity.trim() || null,
      unit: ingredient.unit.trim() || null,
    }))
    .filter((ingredient) => ingredient.name);

  return {
    name: form.name.trim(),
    instructions: form.instructions.trim() || null,
    servings: form.servings.trim() ? Number(form.servings) : null,
    recipeMultiplier: toRecipeMultiplier(form.recipeMultiplier),
    ingredients,
  };
}

export function isRecipeFormValid(form: RecipeFormValues): boolean {
  const input = recipeFormToInput(form);
  return Boolean(input.name) && input.ingredients.length > 0;
}

type RecipeFormProps = {
  values: RecipeFormValues;
  onChange: (values: RecipeFormValues) => void;
};

export function RecipeForm({ values, onChange }: RecipeFormProps) {
  function updateIngredient(index: number, field: "name" | "quantity" | "unit", value: string) {
    onChange({
      ...values,
      ingredients: values.ingredients.map((ingredient, ingredientIndex) =>
        ingredientIndex === index ? { ...ingredient, [field]: value } : ingredient,
      ),
    });
  }

  return (
    <Pressable style={styles.form} onPress={Keyboard.dismiss} accessible={false}>
      <TextField
        label="Name"
        value={values.name}
        onChangeText={(name) => onChange({ ...values, name })}
        blurOnSubmit
      />
      <TextField
        label="Servings"
        value={values.servings}
        onChangeText={(servings) => onChange({ ...values, servings })}
        keyboardType="number-pad"
        blurOnSubmit
      />
      <View style={styles.field}>
        <Text style={styles.label}>Recipe multiplier</Text>
        <RecipeMultiplierControl
          value={values.recipeMultiplier}
          onChange={(recipeMultiplier) => {
            Keyboard.dismiss();
            onChange({ ...values, recipeMultiplier });
          }}
        />
      </View>
      <TextField
        label="Instructions"
        value={values.instructions}
        onChangeText={(instructions) => onChange({ ...values, instructions })}
        multiline
        blurOnSubmit
      />
      <View style={styles.field}>
        <Text style={styles.label}>Ingredients</Text>
        <View style={styles.ingredientList}>
          {values.ingredients.map((ingredient, index) => (
            <View key={index} style={styles.ingredientRow}>
              <TextInput
                value={ingredient.name}
                onChangeText={(value) => updateIngredient(index, "name", value)}
                placeholder="Ingredient"
                placeholderTextColor={theme.textMuted}
                style={[styles.input, styles.ingredientName]}
                blurOnSubmit
              />
              <TextInput
                value={ingredient.quantity}
                onChangeText={(value) => updateIngredient(index, "quantity", value)}
                placeholder="Qty"
                placeholderTextColor={theme.textMuted}
                style={[styles.input, styles.ingredientQty]}
                blurOnSubmit
              />
              <TextInput
                value={ingredient.unit}
                onChangeText={(value) => updateIngredient(index, "unit", value)}
                placeholder="Unit"
                placeholderTextColor={theme.textMuted}
                style={[styles.input, styles.ingredientUnit]}
                blurOnSubmit
              />
              <Pressable
                onPress={() => {
                  Keyboard.dismiss();
                  onChange({
                    ...values,
                    ingredients: values.ingredients.filter(
                      (_, ingredientIndex) => ingredientIndex !== index,
                    ),
                  });
                }}
                disabled={values.ingredients.length === 1}
                hitSlop={8}
                style={({ pressed }) => [
                  styles.removeButton,
                  values.ingredients.length === 1 && styles.disabled,
                  pressed && styles.pressed,
                ]}
                accessibilityLabel={`Remove ingredient ${index + 1}`}
              >
                <SymbolView
                  name={{ ios: "trash", android: "delete", web: "delete" }}
                  size={16}
                  tintColor={theme.textMuted}
                />
              </Pressable>
            </View>
          ))}
          <Pressable
            onPress={() => {
              Keyboard.dismiss();
              onChange({
                ...values,
                ingredients: [...values.ingredients, { ...emptyIngredient }],
              });
            }}
            style={({ pressed }) => [styles.addIngredient, pressed && styles.pressed]}
          >
            <Text style={styles.addIngredientLabel}>Add ingredient</Text>
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: 16,
  },
  field: {
    gap: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: theme.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  ingredientList: {
    gap: 8,
  },
  ingredientRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: theme.borderSubtle,
    backgroundColor: theme.surface,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 10,
    fontSize: 15,
    color: theme.text,
  },
  ingredientName: {
    flex: 1,
  },
  ingredientQty: {
    width: 56,
  },
  ingredientUnit: {
    width: 56,
  },
  removeButton: {
    padding: 6,
  },
  addIngredient: {
    alignSelf: "flex-start",
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  addIngredientLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: theme.secondary,
  },
  pressed: {
    opacity: 0.7,
  },
  disabled: {
    opacity: 0.35,
  },
});
