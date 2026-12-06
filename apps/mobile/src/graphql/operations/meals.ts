import { gql } from "@apollo/client";
import { FOLDER_FIELDS } from "./folders";

const RECIPE_FIELDS = gql`
  fragment MobileRecipeFields on Recipe {
    id
    name
    instructions
    servings
    recipeMultiplier
    folderId
    ingredients {
      id
      name
      quantity
      unit
      sortOrder
    }
    createdAt
    updatedAt
  }
`;

const MEAL_PLAN_SLOT_FIELDS = gql`
  fragment MobileMealPlanSlotFields on MealPlanSlot {
    id
    day
    slot
    recipe {
      ...MobileRecipeFields
    }
  }
  ${RECIPE_FIELDS}
`;

const GROCERY_ITEM_FIELDS = gql`
  fragment MobileGroceryItemFields on GroceryListItem {
    id
    name
    quantityLabel
    isBought
    isManual
  }
`;

export const MEAL_PLAN_QUERY = gql`
  ${RECIPE_FIELDS}
  ${FOLDER_FIELDS}
  ${MEAL_PLAN_SLOT_FIELDS}
  ${GROCERY_ITEM_FIELDS}
  query MealPlan {
    mealPlan {
      weekStart
      recipes {
        ...MobileRecipeFields
      }
      folders {
        ...MobileFolderFields
      }
      slots {
        ...MobileMealPlanSlotFields
      }
      groceryItems {
        ...MobileGroceryItemFields
      }
    }
  }
`;

export const IMPORT_RECIPE_FROM_URL_QUERY = gql`
  query ImportRecipeFromUrl($url: String!) {
    importRecipeFromUrl(url: $url) {
      name
      instructions
      servings
      sourceUrl
      ingredients {
        name
        quantity
        unit
      }
    }
  }
`;

export const CREATE_RECIPE_MUTATION = gql`
  ${RECIPE_FIELDS}
  mutation CreateRecipe($input: CreateRecipeInput!) {
    createRecipe(input: $input) {
      ...MobileRecipeFields
    }
  }
`;

export const UPDATE_RECIPE_MUTATION = gql`
  ${RECIPE_FIELDS}
  mutation UpdateRecipe($id: ID!, $input: UpdateRecipeInput!) {
    updateRecipe(id: $id, input: $input) {
      ...MobileRecipeFields
    }
  }
`;

export const ASSIGN_MEAL_PLAN_SLOT_MUTATION = gql`
  ${MEAL_PLAN_SLOT_FIELDS}
  mutation AssignMealPlanSlot($day: WeekDay!, $slot: MealSlot!, $recipeId: ID!) {
    assignMealPlanSlot(day: $day, slot: $slot, recipeId: $recipeId) {
      ...MobileMealPlanSlotFields
    }
  }
`;

export const CLEAR_MEAL_PLAN_SLOT_MUTATION = gql`
  mutation ClearMealPlanSlot($day: WeekDay!, $slot: MealSlot!) {
    clearMealPlanSlot(day: $day, slot: $slot)
  }
`;

export const ADD_GROCERY_ITEM_MUTATION = gql`
  ${GROCERY_ITEM_FIELDS}
  mutation AddGroceryItem($input: AddGroceryItemInput!) {
    addGroceryItem(input: $input) {
      ...MobileGroceryItemFields
    }
  }
`;

export const UPDATE_GROCERY_ITEM_MUTATION = gql`
  ${GROCERY_ITEM_FIELDS}
  mutation UpdateGroceryItem($id: ID!, $input: UpdateGroceryItemInput!) {
    updateGroceryItem(id: $id, input: $input) {
      ...MobileGroceryItemFields
    }
  }
`;

export const DELETE_GROCERY_ITEM_MUTATION = gql`
  mutation DeleteGroceryItem($id: ID!) {
    deleteGroceryItem(id: $id)
  }
`;

export const REMOVE_BOUGHT_GROCERY_ITEMS_MUTATION = gql`
  mutation RemoveBoughtGroceryItems {
    removeBoughtGroceryItems
  }
`;
