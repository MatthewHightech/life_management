import { useMutation, useQuery } from "@apollo/client/react";
import { useCallback } from "react";
import {
  AddGroceryItemDocument,
  DeleteGroceryItemDocument,
  MealPlanDocument,
  RemoveBoughtGroceryItemsDocument,
  UpdateGroceryItemDocument,
  UpdateRecipeDocument,
  type AddGroceryItemInput,
  type UpdateGroceryItemInput,
  type UpdateRecipeInput,
} from "@/src/graphql";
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
  const [updateRecipeMutation, updateState] = useMutation(UpdateRecipeDocument, {
    refetchQueries: [{ query: MealPlanDocument }],
    awaitRefetchQueries: true,
  });

  const updateRecipe = useCallback(
    (id: string, input: UpdateRecipeInput) => updateRecipeMutation({ variables: { id, input } }),
    [updateRecipeMutation],
  );

  return {
    updateRecipe,
    updating: updateState.loading,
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
