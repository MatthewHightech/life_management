import { SymbolView } from "expo-symbols";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import type { FolderTileData } from "./folder-tile";
import { theme } from "@/constants/theme";

type FolderBreadcrumbsProps = {
  rootLabel: string;
  path: Pick<FolderTileData, "id" | "name">[];
  onNavigate: (folderId: string | null) => void;
};

export function FolderBreadcrumbs({ rootLabel, path, onNavigate }: FolderBreadcrumbsProps) {
  const crumbs = [{ id: null as string | null, name: rootLabel }, ...path];

  return (
    <View style={styles.wrap}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1;
          return (
            <View key={crumb.id ?? "root"} style={styles.crumb}>
              {index > 0 ? (
                <SymbolView
                  name={{ ios: "chevron.right", android: "chevron_right", web: "chevron_right" }}
                  size={12}
                  tintColor={theme.textMuted}
                />
              ) : null}
              <Pressable
                onPress={() => onNavigate(crumb.id)}
                disabled={isLast}
                hitSlop={6}
                style={({ pressed }) => [pressed && !isLast && styles.pressed]}
                accessibilityRole="button"
                accessibilityState={{ disabled: isLast }}
              >
                <Text style={[styles.label, isLast && styles.labelCurrent]} numberOfLines={1}>
                  {crumb.name}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.borderSubtle,
    backgroundColor: theme.background,
  },
  row: {
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  crumb: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    maxWidth: 160,
  },
  label: {
    fontSize: 14,
    color: theme.textMuted,
  },
  labelCurrent: {
    color: theme.text,
    fontWeight: "600",
  },
  pressed: {
    opacity: 0.7,
  },
});
