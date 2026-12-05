import { WEEK_DAYS, type WeekDay } from "@life/shared";
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { recipeServingsLabel } from "./recipe-helpers";
import { DAY_MEAL_SLOT, weekDayFullLabels } from "@/src/lib/meal-plan-ui";
import type { MealPlanSlot, MealRecipe } from "@/src/graphql";
import { theme } from "@/constants/theme";

type WeekPlanPaneProps = {
  slots: MealPlanSlot[];
  refreshing?: boolean;
  onRefresh?: () => void;
  onOpenRecipe: (recipe: MealRecipe) => void;
};

function assignmentForDay(slots: MealPlanSlot[], day: WeekDay) {
  const daySlots = slots.filter((entry) => entry.day === day && entry.recipe);
  return daySlots.find((entry) => entry.slot === DAY_MEAL_SLOT) ?? daySlots[0];
}

export function WeekPlanPane({
  slots,
  refreshing = false,
  onRefresh,
  onOpenRecipe,
}: WeekPlanPaneProps) {
  return (
    <ScrollView
      contentContainerStyle={styles.content}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.primary}
          />
        ) : undefined
      }
    >
      <View style={styles.list}>
        {WEEK_DAYS.map((day) => {
          const assignment = assignmentForDay(slots, day);
          const recipe = assignment?.recipe;
          const servingsLabel = recipe ? recipeServingsLabel(recipe) : null;

          return (
            <View key={day} style={styles.dayBlock}>
              <Text style={styles.dayLabel}>{weekDayFullLabels[day]}</Text>
              {recipe ? (
                <Pressable
                  onPress={() => onOpenRecipe(recipe)}
                  style={({ pressed }) => [styles.card, pressed && styles.pressed]}
                  accessibilityRole="button"
                  accessibilityLabel={`Open ${recipe.name}`}
                >
                  <Text style={styles.recipeName}>{recipe.name}</Text>
                  {servingsLabel ? <Text style={styles.meta}>{servingsLabel}</Text> : null}
                </Pressable>
              ) : (
                <View style={styles.emptyCard}>
                  <Text style={styles.emptyText}>No meal planned</Text>
                </View>
              )}
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    paddingBottom: 24,
  },
  list: {
    gap: 12,
  },
  dayBlock: {
    gap: 6,
  },
  dayLabel: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.4,
    textTransform: "uppercase",
    color: theme.textMuted,
  },
  card: {
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.borderSubtle,
    backgroundColor: theme.surface,
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 4,
  },
  emptyCard: {
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: theme.borderSubtle,
    backgroundColor: theme.background,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  recipeName: {
    fontSize: 15,
    fontWeight: "600",
    color: theme.text,
  },
  meta: {
    fontSize: 12,
    color: theme.textMuted,
  },
  emptyText: {
    fontSize: 13,
    color: theme.textMuted,
  },
  pressed: {
    opacity: 0.7,
  },
});
