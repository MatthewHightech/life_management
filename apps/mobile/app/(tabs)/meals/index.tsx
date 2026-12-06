import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GroceryPane } from "@/src/components/meals/grocery-pane";
import { RecipesPane } from "@/src/components/meals/recipes-pane";
import { WeekPlanPane } from "@/src/components/meals/week-plan-pane";
import { SegmentBar, type SegmentBarItem } from "@/src/components/segment-bar";
import { useMealPlan } from "@/src/data";
import type { MealRecipe } from "@/src/graphql";
import { theme } from "@/constants/theme";

type MealsSegment = "recipes" | "plan" | "groceries";

const SEGMENTS: SegmentBarItem<MealsSegment>[] = [
  { value: "recipes", label: "Recipes" },
  { value: "plan", label: "Meal Plan" },
  { value: "groceries", label: "Groceries" },
];

export default function MealsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { recipes, folders, slots, groceryItems, loading, error, refresh } = useMealPlan();
  const [segment, setSegment] = useState<MealsSegment>("recipes");
  const [pullRefreshing, setPullRefreshing] = useState(false);

  function openRecipe(recipe: MealRecipe) {
    router.push(`/(tabs)/meals/recipe/${recipe.id}`);
  }

  async function handlePullRefresh() {
    setPullRefreshing(true);
    try {
      await refresh();
    } finally {
      setPullRefreshing(false);
    }
  }

  const listLoading = loading && !pullRefreshing && recipes.length === 0 && !error;

  return (
    <View style={styles.screen}>
      <View style={[styles.topChrome, { paddingTop: insets.top }]}>
        <SegmentBar items={SEGMENTS} value={segment} onChange={setSegment} />
      </View>

      {listLoading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      ) : null}

      {error ? (
        <View style={styles.centered}>
          <Text style={styles.error}>Could not load meals.</Text>
          <Text style={styles.errorDetail}>{error.message}</Text>
          <Pressable onPress={() => void refresh()}>
            <Text style={styles.retry}>Try again</Text>
          </Pressable>
        </View>
      ) : null}

      {!error && !listLoading ? (
        <View style={styles.body}>
          {segment === "recipes" ? (
            <RecipesPane
              folders={folders}
              recipes={recipes}
              refreshing={pullRefreshing}
              onRefresh={() => void handlePullRefresh()}
              onOpenRecipe={openRecipe}
            />
          ) : null}
          {segment === "plan" ? (
            <WeekPlanPane
              slots={slots}
              folders={folders}
              recipes={recipes}
              refreshing={pullRefreshing}
              onRefresh={() => void handlePullRefresh()}
            />
          ) : null}
          {segment === "groceries" ? (
            <GroceryPane
              items={groceryItems}
              refreshing={pullRefreshing}
              onRefresh={() => void handlePullRefresh()}
            />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.background,
  },
  topChrome: {
    backgroundColor: theme.background,
  },
  body: {
    flex: 1,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 8,
  },
  error: {
    color: theme.error,
    fontWeight: "600",
    fontSize: 16,
  },
  errorDetail: {
    color: theme.textMuted,
    textAlign: "center",
  },
  retry: {
    marginTop: 8,
    color: theme.secondary,
    fontWeight: "600",
  },
});
