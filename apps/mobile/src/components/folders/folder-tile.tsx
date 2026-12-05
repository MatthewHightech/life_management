import type { FolderColor } from "@life/shared";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { getFolderColorOption } from "./folder-colors";
import { theme } from "@/constants/theme";

export type FolderTileData = {
  id: string;
  name: string;
  color: FolderColor;
  itemCount: number;
  childFolderCount: number;
};

type FolderTileProps = {
  folder: FolderTileData;
  onOpen: (folderId: string) => void;
};

export function FolderTile({ folder, onOpen }: FolderTileProps) {
  const colors = getFolderColorOption(folder.color);
  const itemCount = folder.itemCount + folder.childFolderCount;
  const itemLabel = itemCount === 1 ? "1 item" : `${itemCount} items`;

  return (
    <Pressable
      onPress={() => onOpen(folder.id)}
      style={({ pressed }) => [
        styles.tile,
        { backgroundColor: colors.backgroundColor },
        pressed && styles.pressed,
      ]}
      accessibilityRole="button"
      accessibilityLabel={`${folder.name}, ${itemLabel}`}
    >
      <View style={[styles.tab, { backgroundColor: colors.backgroundColor }]} />
      <Text style={styles.name} numberOfLines={1}>
        {folder.name}
      </Text>
      <Text style={styles.count}>{itemLabel}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    minWidth: 108,
    maxWidth: 160,
    borderRadius: 8,
    borderTopLeftRadius: 0,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(0,0,0,0.12)",
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 2,
    position: "relative",
  },
  tab: {
    position: "absolute",
    top: -5,
    left: 0,
    height: 6,
    width: 20,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
    borderWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: 0,
    borderColor: "rgba(0,0,0,0.12)",
  },
  name: {
    fontSize: 14,
    fontWeight: "600",
    color: theme.text,
  },
  count: {
    fontSize: 11,
    color: theme.textMuted,
  },
  pressed: {
    opacity: 0.75,
  },
});
