import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
  type BottomSheetBackdropProps,
} from "@gorhom/bottom-sheet";
import { filterItemsForFolder, type WeekDay } from "@life/shared";
import {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FolderBrowser, useFolderNavigation } from "@/src/components/folders";
import { RecipeRow } from "./recipe-row";
import { weekDayFullLabels } from "@/src/lib/meal-plan-ui";
import type { MealFolder, MealRecipe } from "@/src/graphql";
import { theme } from "@/constants/theme";

export type RecipePickerSheetRef = {
  present: (day: WeekDay) => void;
  dismiss: () => void;
};

type RecipePickerSheetProps = {
  folders: MealFolder[];
  recipes: MealRecipe[];
  onSelectRecipe: (day: WeekDay, recipe: MealRecipe) => void;
};

export const RecipePickerSheet = forwardRef<RecipePickerSheetRef, RecipePickerSheetProps>(
  function RecipePickerSheet({ folders, recipes, onSelectRecipe }, ref) {
    const insets = useSafeAreaInsets();
    const sheetRef = useRef<BottomSheetModal>(null);
    const [day, setDay] = useState<WeekDay | null>(null);
    const { currentFolderId, setCurrentFolderId, breadcrumbPath, visibleFolders } =
      useFolderNavigation(folders);
    const snapPoints = useMemo(() => ["72%"], []);

    useImperativeHandle(ref, () => ({
      present: (nextDay: WeekDay) => {
        setDay(nextDay);
        setCurrentFolderId(null);
        requestAnimationFrame(() => {
          sheetRef.current?.present();
        });
      },
      dismiss: () => {
        sheetRef.current?.dismiss();
      },
    }));

    const visibleRecipes = useMemo(
      () => filterItemsForFolder(recipes, currentFolderId),
      [currentFolderId, recipes],
    );

    const renderBackdrop = useCallback(
      (props: BottomSheetBackdropProps) => (
        <BottomSheetBackdrop
          {...props}
          appearsOnIndex={0}
          disappearsOnIndex={-1}
          pressBehavior="close"
        />
      ),
      [],
    );

    function handleDismiss() {
      setDay(null);
      setCurrentFolderId(null);
    }

    function handleSelect(recipe: MealRecipe) {
      if (!day) {
        return;
      }
      const selectedDay = day;
      sheetRef.current?.dismiss();
      onSelectRecipe(selectedDay, recipe);
    }

    return (
      <BottomSheetModal
        ref={sheetRef}
        snapPoints={snapPoints}
        enablePanDownToClose
        enableDismissOnClose
        onDismiss={handleDismiss}
        backdropComponent={renderBackdrop}
        handleIndicatorStyle={styles.handleIndicator}
        backgroundStyle={styles.sheetBackground}
        topInset={insets.top}
      >
        <View style={styles.header}>
          <Text style={styles.title}>
            {day ? `Choose meal for ${weekDayFullLabels[day]}` : "Choose meal"}
          </Text>
          <Pressable onPress={() => sheetRef.current?.dismiss()} hitSlop={8}>
            <Text style={styles.close}>Close</Text>
          </Pressable>
        </View>
        <BottomSheetScrollView
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: Math.max(insets.bottom, 16) },
          ]}
        >
          <FolderBrowser
            rootLabel="Recipes"
            folders={visibleFolders}
            breadcrumbPath={breadcrumbPath}
            onNavigateFolder={setCurrentFolderId}
            isEmpty={visibleFolders.length === 0 && visibleRecipes.length === 0}
            emptyMessage="No recipes in this folder."
          >
            {visibleRecipes.length > 0 ? (
              <View style={styles.recipeList}>
                {visibleRecipes.map((recipe) => (
                  <RecipeRow key={recipe.id} recipe={recipe} onPress={handleSelect} />
                ))}
              </View>
            ) : null}
          </FolderBrowser>
        </BottomSheetScrollView>
      </BottomSheetModal>
    );
  },
);

const styles = StyleSheet.create({
  sheetBackground: {
    backgroundColor: theme.background,
  },
  handleIndicator: {
    backgroundColor: theme.outline,
    width: 36,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 8,
    gap: 12,
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: "700",
    color: theme.text,
  },
  close: {
    fontSize: 15,
    fontWeight: "600",
    color: theme.secondary,
  },
  listContent: {
    paddingBottom: 16,
  },
  recipeList: {
    gap: 8,
  },
});
