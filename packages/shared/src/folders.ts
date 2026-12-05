export const FOLDER_NAMESPACES = ["MEALS", "RECEIPTS", "GEAR"] as const;

export type FolderNamespace = (typeof FOLDER_NAMESPACES)[number];

export const FOLDER_COLORS = ["BLUSH", "SKY", "LAVENDER", "LEMON", "PEACH", "SAGE"] as const;

export type FolderColor = (typeof FOLDER_COLORS)[number];

export const FOLDER_DROP_PREFIX = "folder:";

export function folderDropId(namespace: FolderNamespace, folderId: string | null): string {
  return `${FOLDER_DROP_PREFIX}${namespace}:${folderId ?? "root"}`;
}

export function parseFolderDropId(
  value: string,
): { namespace: FolderNamespace; folderId: string | null } | undefined {
  if (!value.startsWith(FOLDER_DROP_PREFIX)) {
    return undefined;
  }

  const rest = value.slice(FOLDER_DROP_PREFIX.length);
  const separator = rest.indexOf(":");
  if (separator === -1) {
    return undefined;
  }

  const namespace = rest.slice(0, separator);
  if (!(FOLDER_NAMESPACES as readonly string[]).includes(namespace)) {
    return undefined;
  }

  const folderId = rest.slice(separator + 1);
  return {
    namespace: namespace as FolderNamespace,
    folderId: folderId === "root" ? null : folderId,
  };
}

export const RECEIPT_MAX_BYTE_SIZE = 10 * 1024 * 1024;

export const RECEIPT_ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
] as const;

export type ReceiptMimeType = (typeof RECEIPT_ALLOWED_MIME_TYPES)[number];

export function isReceiptMimeType(value: string): value is ReceiptMimeType {
  return (RECEIPT_ALLOWED_MIME_TYPES as readonly string[]).includes(value);
}

export function receiptStorageKey(householdId: string, receiptId: string, fileName: string): string {
  const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
  return `${householdId}/${receiptId}/${safeName}`;
}

export type FolderRecord = {
  id: string;
  parentId?: string | null;
};

export function buildFolderPath<T extends FolderRecord>(folders: T[], folderId: string | null): T[] {
  if (!folderId) {
    return [];
  }

  const byId = new Map(folders.map((folder) => [folder.id, folder]));
  const path: T[] = [];
  let currentId: string | null = folderId;

  while (currentId) {
    const folder = byId.get(currentId);
    if (!folder) {
      break;
    }

    path.unshift(folder);
    currentId = folder.parentId ?? null;
  }

  return path;
}

export function filterFoldersForParent<T extends FolderRecord>(
  folders: T[],
  parentId: string | null,
): T[] {
  return folders.filter((folder) => (folder.parentId ?? null) === parentId);
}

export function filterItemsForFolder<T extends { folderId?: string | null }>(
  items: T[],
  folderId: string | null,
): T[] {
  return items.filter((item) => (item.folderId ?? null) === folderId);
}

export function folderIdAfterDelete<T extends FolderRecord>(
  folders: T[],
  currentFolderId: string | null,
  deletedFolderId: string,
): string | null {
  if (!currentFolderId) {
    return null;
  }

  const path = buildFolderPath(folders, currentFolderId);
  if (!path.some((folder) => folder.id === deletedFolderId)) {
    return currentFolderId;
  }

  const deletedIndex = path.findIndex((folder) => folder.id === deletedFolderId);
  if (deletedIndex <= 0) {
    return null;
  }

  return path[deletedIndex - 1]?.id ?? null;
}
