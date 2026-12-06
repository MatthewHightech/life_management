import { filterItemsForFolder } from "@life/shared";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import {
  FolderBrowser,
  FolderFormModal,
  useFolderNavigation,
} from "@/src/components/folders";
import { ImportRecipeUrlModal } from "./import-recipe-url-modal";
import { setPendingRecipeDraft } from "./pending-recipe-draft";
import { RecipeAddMenu } from "./recipe-add-menu";
import { RecipeRow } from "./recipe-row";
import type { RecipeFormValues } from "./recipe-form";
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
  const router = useRouter();
  const { currentFolderId, setCurrentFolderId, breadcrumbPath, visibleFolders } =
    useFolderNavigation(folders);
  const [importOpen, setImportOpen] = useState(false);
  const [folderOpen, setFolderOpen] = useState(false);

  const visibleRecipes = useMemo(
    () => filterItemsForFolder(recipes, currentFolderId),
    [currentFolderId, recipes],
  );

  function openNewRecipe(draft?: RecipeFormValues) {
    setPendingRecipeDraft(draft ?? null);
    router.push({
      pathname: "/(tabs)/meals/recipe/new",
      params: currentFolderId ? { folderId: currentFolderId } : {},
    });
  }

  return (
    <View style={styles.wrap}>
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

      <RecipeAddMenu
        onNewRecipe={() => openNewRecipe()}
        onNewFolder={() => setFolderOpen(true)}
        onImportFromUrl={() => setImportOpen(true)}
      />

      <ImportRecipeUrlModal
        open={importOpen}
        onOpenChange={setImportOpen}
        onImported={(values) => openNewRecipe(values)}
      />

      <FolderFormModal
        open={folderOpen}
        onOpenChange={setFolderOpen}
        namespace="MEALS"
        parentId={currentFolderId}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingBottom: 96,
  },
  recipeList: {
    gap: 8,
  },
});
