import { filterItemsForFolder } from "@life/shared";
import { useMemo } from "react";
import { RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { FolderBrowser, useFolderNavigation } from "@/src/components/folders";
import { RecipeRow } from "./recipe-row";
import type { MealFolder, MealRecipe } from "@/src/graphql";
import { theme } from "@/constants/theme";

type RecipesPaneProps = {
  folders: MealFolder[];
  recipes: MealRecipe[];
  refreshing?: boolean;
  onRefresh?: () => void;
  onOpenRecipe: (recipe: MealRecipe) => void;
};

export function RecipesPane({
  folders,
  recipes,
  refreshing = false,
  onRefresh,
  onOpenRecipe,
}: RecipesPaneProps) {
  const { currentFolderId, setCurrentFolderId, breadcrumbPath, visibleFolders } =
    useFolderNavigation(folders);

  const visibleRecipes = useMemo(
    () => filterItemsForFolder(recipes, currentFolderId),
    [currentFolderId, recipes],
  );

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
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
              <RecipeRow key={recipe.id} recipe={recipe} onPress={onOpenRecipe} />
            ))}
          </View>
        ) : null}
      </FolderBrowser>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingBottom: 24,
  },
  recipeList: {
    gap: 8,
  },
});
