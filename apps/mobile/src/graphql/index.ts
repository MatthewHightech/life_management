import type {
  MealPlanQuery,
  TaskCommentsQuery,
  TaskProjectsQuery,
  TasksBoardQuery,
} from "./generated/graphql";

export * from "./generated/graphql";

export type BoardTask = TasksBoardQuery["tasks"][number];
export type HouseholdUser = NonNullable<TasksBoardQuery["household"]>["users"][number];
export type TaskComment = TaskCommentsQuery["taskComments"][number];
export type TaskProject = TaskProjectsQuery["taskProjects"][number];

export type MealRecipe = MealPlanQuery["mealPlan"]["recipes"][number];
export type MealFolder = MealPlanQuery["mealPlan"]["folders"][number];
export type MealPlanSlot = MealPlanQuery["mealPlan"]["slots"][number];
export type GroceryItem = MealPlanQuery["mealPlan"]["groceryItems"][number];
