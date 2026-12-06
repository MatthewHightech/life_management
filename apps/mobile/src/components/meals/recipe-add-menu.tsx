import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { theme } from "@/constants/theme";

const FAB_SIZE = 56;
const FAB_RIGHT = 16;
const MENU_GAP = 10;

type RecipeAddMenuProps = {
  onNewRecipe: () => void;
  onNewFolder: () => void;
  onImportFromUrl: () => void;
};

export function RecipeAddMenu({
  onNewRecipe,
  onNewFolder,
  onImportFromUrl,
}: RecipeAddMenuProps) {
  const insets = useSafeAreaInsets();
  const [menuOpen, setMenuOpen] = useState(false);
  const bottomOffset = Math.max(insets.bottom, 12) + 8;

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <View pointerEvents="box-none" style={styles.root}>
      {menuOpen ? (
        <Pressable
          style={styles.dismissArea}
          onPress={closeMenu}
          accessibilityLabel="Dismiss"
        />
      ) : null}

      <View pointerEvents="box-none" style={[styles.fabSlot, { bottom: bottomOffset }]}>
        <Pressable
          onPress={() => setMenuOpen((open) => !open)}
          style={({ pressed }) => [styles.fab, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={menuOpen ? "Close add menu" : "Add recipe"}
        >
          <SymbolView
            name={{ ios: "plus", android: "add", web: "add" }}
            size={24}
            tintColor={theme.onPrimary}
          />
        </Pressable>
      </View>

      {menuOpen ? (
        <View
          pointerEvents="box-none"
          style={[styles.menuSlot, { bottom: bottomOffset + FAB_SIZE + MENU_GAP }]}
        >
          <View style={styles.menuCard}>
            <Pressable
              onPress={() => {
                closeMenu();
                onImportFromUrl();
              }}
              style={({ pressed }) => [styles.menuItem, pressed && styles.pressed]}
            >
              <Text style={styles.menuLabel}>Import from URL</Text>
            </Pressable>
            <View style={styles.menuDivider} />
            <Pressable
              onPress={() => {
                closeMenu();
                onNewRecipe();
              }}
              style={({ pressed }) => [styles.menuItem, pressed && styles.pressed]}
            >
              <Text style={styles.menuLabel}>New Recipe</Text>
            </Pressable>
            <View style={styles.menuDivider} />
            <Pressable
              onPress={() => {
                closeMenu();
                onNewFolder();
              }}
              style={({ pressed }) => [styles.menuItem, pressed && styles.pressed]}
            >
              <Text style={styles.menuLabel}>New Folder</Text>
            </Pressable>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFill,
    zIndex: 2,
  },
  dismissArea: {
    ...StyleSheet.absoluteFill,
  },
  fabSlot: {
    position: "absolute",
    right: FAB_RIGHT,
  },
  fab: {
    width: FAB_SIZE,
    height: FAB_SIZE,
    borderRadius: FAB_SIZE / 2,
    backgroundColor: theme.primary,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  menuSlot: {
    position: "absolute",
    right: FAB_RIGHT,
    alignItems: "flex-end",
  },
  menuCard: {
    minWidth: 180,
    borderRadius: 14,
    backgroundColor: theme.surface,
    overflow: "hidden",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.borderSubtle,
    shadowColor: "#000",
    shadowOpacity: 0.16,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  menuItem: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  menuLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: theme.text,
  },
  menuDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: theme.borderSubtle,
  },
  pressed: {
    opacity: 0.75,
  },
});
