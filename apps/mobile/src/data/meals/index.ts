import { useLazyQuery, useMutation, useQuery } from "@apollo/client/react";
import { MEAL_SLOTS, type WeekDay } from "@life/shared";
import { useCallback } from "react";
import {
  AddGroceryItemDocument,
  AssignMealPlanSlotDocument,
  ClearMealPlanSlotDocument,
  CreateRecipeDocument,
  DeleteGroceryItemDocument,
  ImportRecipeFromUrlDocument,
  MealPlanDocument,
  RemoveBoughtGroceryItemsDocument,
  UpdateGroceryItemDocument,
  UpdateRecipeDocument,
  type AddGroceryItemInput,
  type CreateRecipeInput,
  type UpdateGroceryItemInput,
  type UpdateRecipeInput,
} from "@/src/graphql";
import { DAY_MEAL_SLOT } from "@/src/lib/meal-plan-ui";
import { useRefetchOnFocus } from "../use-refetch-on-focus";

export function useMealPlan() {
  const query = useQuery(MealPlanDocument, {
    notifyOnNetworkStatusChange: true,
  });

  const refresh = useCallback(() => query.refetch(), [query]);
  useRefetchOnFocus(refresh);

  const mealPlan = query.data?.mealPlan;

  return {
    ...query,
    weekStart: mealPlan?.weekStart ?? null,
    recipes: mealPlan?.recipes ?? [],
    folders: mealPlan?.folders ?? [],
    slots: mealPlan?.slots ?? [],
    groceryItems: mealPlan?.groceryItems ?? [],
    refresh,
  };
}

export function useRecipeMutations() {
  const [createRecipeMutation, createState] = useMutation(CreateRecipeDocument, {
    refetchQueries: [{ query: MealPlanDocument }],
    awaitRefetchQueries: true,
  });

  const [updateRecipeMutation, updateState] = useMutation(UpdateRecipeDocument, {
    refetchQueries: [{ query: MealPlanDocument }],
    awaitRefetchQueries: true,
  });

  const createRecipe = useCallback(
    (input: CreateRecipeInput) => createRecipeMutation({ variables: { input } }),
    [createRecipeMutation],
  );

  const updateRecipe = useCallback(
    (id: string, input: UpdateRecipeInput) => updateRecipeMutation({ variables: { id, input } }),
    [updateRecipeMutation],
  );

  return {
    createRecipe,
    updateRecipe,
    creating: createState.loading,
    updating: updateState.loading,
  };
}

export function useMealPlanSlotMutations() {
  const [assignSlot, assignState] = useMutation(AssignMealPlanSlotDocument, {
    refetchQueries: [{ query: MealPlanDocument }],
    awaitRefetchQueries: true,
  });
  const [clearSlot, clearState] = useMutation(ClearMealPlanSlotDocument, {
    refetchQueries: [{ query: MealPlanDocument }],
    awaitRefetchQueries: true,
  });

  const assignDayRecipe = useCallback(
    async (day: WeekDay, recipeId: string) => {
      for (const slot of MEAL_SLOTS) {
        if (slot === DAY_MEAL_SLOT) {
          continue;
        }
        await clearSlot({
          variables: { day, slot },
          refetchQueries: [],
          awaitRefetchQueries: false,
        });
      }

      await assignSlot({
        variables: {
          day,
          slot: DAY_MEAL_SLOT,
          recipeId,
        },
      });
    },
    [assignSlot, clearSlot],
  );

  const clearDay = useCallback(
    async (day: WeekDay) => {
      for (const slot of MEAL_SLOTS) {
        await clearSlot({
          variables: { day, slot },
          refetchQueries: slot === DAY_MEAL_SLOT ? [{ query: MealPlanDocument }] : [],
          awaitRefetchQueries: slot === DAY_MEAL_SLOT,
        });
      }
    },
    [clearSlot],
  );

  return {
    assignDayRecipe,
    clearDay,
    assigning: assignState.loading,
    clearing: clearState.loading,
  };
}

export function useImportRecipeFromUrl() {
  const [importRecipe, state] = useLazyQuery(ImportRecipeFromUrlDocument, {
    fetchPolicy: "network-only",
  });

  const importFromUrl = useCallback(
    async (url: string) => {
      const result = await importRecipe({ variables: { url } });
      if (result.error) {
        const graphMessage = result.error.graphQLErrors[0]?.message;
        throw new Error(graphMessage ?? result.error.message);
      }
      const draft = result.data?.importRecipeFromUrl;
      if (!draft) {
        throw new Error("Could not import that recipe.");
      }
      return draft;
    },
    [importRecipe],
  );

  return {
    importFromUrl,
    importing: state.loading,
  };
}

export function useGroceryMutations() {
  const refetch = [{ query: MealPlanDocument }];

  const [addItemMutation, addState] = useMutation(AddGroceryItemDocument, {
    refetchQueries: refetch,
    awaitRefetchQueries: true,
  });
  const [updateItemMutation] = useMutation(UpdateGroceryItemDocument, {
    refetchQueries: refetch,
    awaitRefetchQueries: true,
  });
  const [deleteItemMutation] = useMutation(DeleteGroceryItemDocument, {
    refetchQueries: refetch,
    awaitRefetchQueries: true,
  });
  const [removeBoughtMutation, removeBoughtState] = useMutation(RemoveBoughtGroceryItemsDocument, {
    refetchQueries: refetch,
    awaitRefetchQueries: true,
  });

  const addGroceryItem = useCallback(
    (input: AddGroceryItemInput) => addItemMutation({ variables: { input } }),
    [addItemMutation],
  );

  const updateGroceryItem = useCallback(
    (id: string, input: UpdateGroceryItemInput) => updateItemMutation({ variables: { id, input } }),
    [updateItemMutation],
  );

  const deleteGroceryItem = useCallback(
    (id: string) => deleteItemMutation({ variables: { id } }),
    [deleteItemMutation],
  );

  const removeBoughtGroceryItems = useCallback(
    () => removeBoughtMutation(),
    [removeBoughtMutation],
  );

  return {
    addGroceryItem,
    updateGroceryItem,
    deleteGroceryItem,
    removeBoughtGroceryItems,
    adding: addState.loading,
    removingBought: removeBoughtState.loading,
  };
}
