import { useState } from "react";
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
import { toRecipeFormValues, type RecipeFormValues } from "./recipe-form";
import { useImportRecipeFromUrl } from "@/src/data";
import { theme } from "@/constants/theme";

type ImportRecipeUrlModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImported: (values: RecipeFormValues) => void;
};

export function ImportRecipeUrlModal({
  open,
  onOpenChange,
  onImported,
}: ImportRecipeUrlModalProps) {
  const { importFromUrl, importing } = useImportRecipeFromUrl();
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);

  function close() {
    Keyboard.dismiss();
    onOpenChange(false);
    setError(null);
  }

  async function handleImport() {
    const trimmed = url.trim();
    if (!trimmed) {
      setError("Paste a recipe URL to import.");
      return;
    }

    setError(null);
    try {
      const draft = await importFromUrl(trimmed);
      onImported(toRecipeFormValues(draft));
      setUrl("");
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not import that recipe.");
    }
  }

  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
      <Pressable style={styles.backdrop} onPress={close}>
        <Pressable style={styles.card} onPress={Keyboard.dismiss} accessible={false}>
          <Text style={styles.title}>Import recipe from URL</Text>
          <Text style={styles.description}>
            Paste a link from a recipe site. We read the page’s structured recipe data.
          </Text>
          <TextInput
            value={url}
            onChangeText={setUrl}
            placeholder="https://…"
            placeholderTextColor={theme.textMuted}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            autoFocus
            style={styles.input}
            editable={!importing}
            returnKeyType="done"
            blurOnSubmit
            onSubmitEditing={() => void handleImport()}
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <View style={styles.actions}>
            <Pressable onPress={close} hitSlop={8} disabled={importing}>
              <Text style={styles.cancel}>Cancel</Text>
            </Pressable>
            <Pressable
              onPress={() => void handleImport()}
              disabled={importing || !url.trim()}
              hitSlop={8}
              style={({ pressed }) => [
                (importing || !url.trim()) && styles.disabled,
                pressed && styles.pressed,
              ]}
            >
              {importing ? (
                <ActivityIndicator color={theme.primary} />
              ) : (
                <Text style={styles.import}>Import</Text>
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
  import: {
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
