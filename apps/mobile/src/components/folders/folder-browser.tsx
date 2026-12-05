import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { FolderBreadcrumbs } from "./folder-breadcrumbs";
import { FolderTile, type FolderTileData } from "./folder-tile";
import { theme } from "@/constants/theme";

type FolderBrowserProps = {
  rootLabel: string;
  folders: FolderTileData[];
  breadcrumbPath: FolderTileData[];
  onNavigateFolder: (folderId: string | null) => void;
  isEmpty?: boolean;
  emptyMessage?: string;
  children?: ReactNode;
};

export function FolderBrowser({
  rootLabel,
  folders,
  breadcrumbPath,
  onNavigateFolder,
  isEmpty = false,
  emptyMessage = "Nothing in this folder yet.",
  children,
}: FolderBrowserProps) {
  return (
    <View style={styles.wrap}>
      <FolderBreadcrumbs
        rootLabel={rootLabel}
        path={breadcrumbPath}
        onNavigate={onNavigateFolder}
      />
      <View style={styles.body}>
        {folders.length > 0 ? (
          <View style={styles.folderRow}>
            {folders.map((folder) => (
              <FolderTile key={folder.id} folder={folder} onOpen={onNavigateFolder} />
            ))}
          </View>
        ) : null}
        {children}
        {isEmpty ? <Text style={styles.empty}>{emptyMessage}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexGrow: 1,
  },
  body: {
    gap: 12,
    padding: 16,
  },
  folderRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  empty: {
    fontSize: 14,
    color: theme.textMuted,
  },
});
