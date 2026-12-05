import {
  DEFAULT_RECIPE_MULTIPLIER,
  formatRecipeMultiplierLabel,
  isRecipeMultiplier,
  scaleQuantityString,
  scaleServings,
  type RecipeMultiplier,
} from "@life/shared";
import { formatQuantityAsFraction } from "@/src/lib/recipe-quantity";

export function toRecipeMultiplier(value: number | null | undefined): RecipeMultiplier {
  if (value != null && isRecipeMultiplier(value)) {
    return value;
  }
  return DEFAULT_RECIPE_MULTIPLIER;
}

export function recipeServingsLabel(recipe: {
  servings?: number | null;
  recipeMultiplier?: number | null;
}): string | null {
  const multiplier = toRecipeMultiplier(recipe.recipeMultiplier);
  const scaled = scaleServings(recipe.servings, multiplier);
  const multiplierLabel = formatRecipeMultiplierLabel(multiplier);

  if (scaled == null) {
    return multiplier === 1 ? null : multiplierLabel;
  }

  return `${scaled} servings · ${multiplierLabel}`;
}

export function servingsDescription(recipe: {
  servings?: number | null;
  recipeMultiplier?: number | null;
}): string {
  const multiplier = toRecipeMultiplier(recipe.recipeMultiplier);
  const scaled = scaleServings(recipe.servings, multiplier);
  const multiplierLabel = formatRecipeMultiplierLabel(multiplier);

  if (scaled == null) {
    return multiplier === 1 ? "Household recipe" : `Scaled ${multiplierLabel}`;
  }

  return `${scaled} servings · ${multiplierLabel}`;
}

export function formatIngredientLine(
  ingredient: { name: string; quantity?: string | null; unit?: string | null },
  multiplier: number,
): string {
  const quantity = formatQuantityAsFraction(scaleQuantityString(ingredient.quantity, multiplier));
  const amount = [quantity || null, ingredient.unit].filter(Boolean).join(" ").trim();
  if (!amount) {
    return ingredient.name;
  }
  return `${amount} ${ingredient.name}`;
}
