import { WEEK_DAYS, type WeekDay } from "@life/shared";
import { useRef } from "react";
import {
  ActionSheetIOS,
  Alert,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  RecipePickerSheet,
  type RecipePickerSheetRef,
} from "./recipe-picker-sheet";
import { recipeServingsLabel } from "./recipe-helpers";
import { useMealPlanSlotMutations } from "@/src/data";
import { DAY_MEAL_SLOT, weekDayFullLabels } from "@/src/lib/meal-plan-ui";
import type { MealFolder, MealPlanSlot, MealRecipe } from "@/src/graphql";
import { theme } from "@/constants/theme";

type WeekPlanPaneProps = {
  slots: MealPlanSlot[];
  folders: MealFolder[];
  recipes: MealRecipe[];
  refreshing?: boolean;
  onRefresh?: () => void;
};

function assignmentForDay(slots: MealPlanSlot[], day: WeekDay) {
  const daySlots = slots.filter((entry) => entry.day === day && entry.recipe);
  return daySlots.find((entry) => entry.slot === DAY_MEAL_SLOT) ?? daySlots[0];
}

export function WeekPlanPane({
  slots,
  folders,
  recipes,
  refreshing = false,
  onRefresh,
}: WeekPlanPaneProps) {
  const { assignDayRecipe, clearDay } = useMealPlanSlotMutations();
  const pickerRef = useRef<RecipePickerSheetRef>(null);

  function openPicker(day: WeekDay) {
    pickerRef.current?.present(day);
  }

  async function handleSelectRecipe(day: WeekDay, recipe: MealRecipe) {
    await assignDayRecipe(day, recipe.id);
  }

  function confirmRemove(day: WeekDay, recipeName: string) {
    if (Platform.OS === "ios") {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: ["Cancel", "Remove"],
          destructiveButtonIndex: 1,
          cancelButtonIndex: 0,
          title: recipeName,
        },
        (index) => {
          if (index === 1) {
            void clearDay(day);
          }
        },
      );
      return;
    }

    Alert.alert(recipeName, "Remove this meal from the plan?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => void clearDay(day),
      },
    ]);
  }

  return (
    <>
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
                    onPress={() => openPicker(day)}
                    onLongPress={() => confirmRemove(day, recipe.name)}
                    delayLongPress={350}
                    style={({ pressed }) => [styles.card, pressed && styles.pressed]}
                    accessibilityRole="button"
                    accessibilityLabel={`${recipe.name}. Tap to change, long press to remove.`}
                  >
                    <Text style={styles.recipeName}>{recipe.name}</Text>
                    {servingsLabel ? <Text style={styles.meta}>{servingsLabel}</Text> : null}
                  </Pressable>
                ) : (
                  <Pressable
                    onPress={() => openPicker(day)}
                    style={({ pressed }) => [styles.emptyCard, pressed && styles.pressed]}
                    accessibilityRole="button"
                    accessibilityLabel={`Add meal for ${weekDayFullLabels[day]}`}
                  >
                    <Text style={styles.emptyText}>Tap to add a meal</Text>
                  </Pressable>
                )}
              </View>
            );
          })}
        </View>
      </ScrollView>

      <RecipePickerSheet
        ref={pickerRef}
        folders={folders}
        recipes={recipes}
        onSelectRecipe={(day, recipe) => void handleSelectRecipe(day, recipe)}
      />
    </>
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
