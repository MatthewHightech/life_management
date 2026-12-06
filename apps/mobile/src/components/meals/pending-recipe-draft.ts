import type { RecipeFormValues } from "./recipe-form";

let pendingDraft: RecipeFormValues | null = null;

export function setPendingRecipeDraft(values: RecipeFormValues | null) {
  pendingDraft = values;
}

export function takePendingRecipeDraft(): RecipeFormValues | null {
  const values = pendingDraft;
  pendingDraft = null;
  return values;
}
