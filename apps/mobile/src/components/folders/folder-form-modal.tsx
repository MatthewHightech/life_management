import type { FolderColor, FolderNamespace } from "@life/shared";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { FOLDER_COLOR_OPTIONS } from "./folder-colors";
import { useCreateFolder } from "@/src/data";
import { theme } from "@/constants/theme";

type FolderFormModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  namespace: FolderNamespace;
  parentId: string | null;
};

export function FolderFormModal({
  open,
  onOpenChange,
  namespace,
  parentId,
}: FolderFormModalProps) {
  const { createFolder, creating } = useCreateFolder();
  const [name, setName] = useState("");
  const [color, setColor] = useState<FolderColor>("BLUSH");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setName("");
      setColor("BLUSH");
      setError(null);
    }
  }, [open]);

  function close() {
    Keyboard.dismiss();
    onOpenChange(false);
  }

  async function handleCreate() {
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Name is required.");
      return;
    }

    setError(null);
    try {
      await createFolder({
        namespace,
        name: trimmed,
        color,
        parentId,
      });
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create folder.");
    }
  }

  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
      <Pressable style={styles.backdrop} onPress={close}>
        <Pressable
          style={styles.card}
          onPress={Keyboard.dismiss}
          accessible={false}
        >
          <Text style={styles.title}>New folder</Text>
          <Text style={styles.description}>Pick a name and color for your folder.</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Folder name"
            placeholderTextColor={theme.textMuted}
            autoFocus
            style={styles.input}
            editable={!creating}
            returnKeyType="done"
            blurOnSubmit
            onSubmitEditing={() => void handleCreate()}
          />
          <Text style={styles.colorLabel}>Color</Text>
          <View style={styles.colorRow}>
            {FOLDER_COLOR_OPTIONS.map((option) => {
              const selected = option.value === color;
              return (
                <Pressable
                  key={option.value}
                  onPress={() => {
                    Keyboard.dismiss();
                    setColor(option.value);
                  }}
                  disabled={creating}
                  style={[
                    styles.swatch,
                    { backgroundColor: option.backgroundColor },
                    selected && styles.swatchSelected,
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  accessibilityLabel={option.label}
                />
              );
            })}
          </View>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <View style={styles.actions}>
            <Pressable onPress={close} hitSlop={8} disabled={creating}>
              <Text style={styles.cancel}>Cancel</Text>
            </Pressable>
            <Pressable
              onPress={() => void handleCreate()}
              disabled={creating || !name.trim()}
              hitSlop={8}
              style={({ pressed }) => [
                (creating || !name.trim()) && styles.disabled,
                pressed && styles.pressed,
              ]}
            >
              {creating ? (
                <ActivityIndicator color={theme.primary} />
              ) : (
                <Text style={styles.create}>Create folder</Text>
              )}
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    padding: 24,
  },
  card: {
    backgroundColor: theme.surface,
    borderRadius: 16,
    padding: 20,
    gap: 12,
  },
  title: {
    fontSize: 17,
    fontWeight: "700",
    color: theme.text,
  },
  description: {
    fontSize: 14,
    color: theme.textMuted,
    lineHeight: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: theme.borderSubtle,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: theme.text,
    backgroundColor: theme.background,
  },
  colorLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: theme.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  colorRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  swatch: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "transparent",
  },
  swatchSelected: {
    borderColor: theme.text,
  },
  error: {
    fontSize: 14,
    color: theme.error,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 20,
    marginTop: 4,
  },
  cancel: {
    fontSize: 16,
    color: theme.textMuted,
  },
  create: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.primary,
  },
  pressed: {
    opacity: 0.7,
  },
  disabled: {
    opacity: 0.45,
  },
});
