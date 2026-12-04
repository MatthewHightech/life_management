import { SymbolView } from "expo-symbols";
import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { theme } from "@/constants/theme";

type QuickAddTaskRowProps = {
  disabled?: boolean;
  submitting?: boolean;
  onSubmit: (title: string) => Promise<void>;
};

export function QuickAddTaskRow({ disabled, submitting, onSubmit }: QuickAddTaskRowProps) {
  const [title, setTitle] = useState("");
  const busy = Boolean(disabled || submitting);
  const canSubmit = title.trim().length > 0 && !busy;

  async function handleSubmit() {
    const trimmed = title.trim();
    if (!trimmed || busy) {
      return;
    }

    await onSubmit(trimmed);
    setTitle("");
  }

  return (
    <View style={styles.row}>
      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="Add a task…"
        placeholderTextColor={theme.textMuted}
        editable={!busy}
        returnKeyType="done"
        onSubmitEditing={() => void handleSubmit()}
        style={styles.input}
      />
      <Pressable
        accessibilityLabel="Add task"
        disabled={!canSubmit}
        onPress={() => void handleSubmit()}
        style={({ pressed }) => [
          styles.addButton,
          !canSubmit && styles.addButtonDisabled,
          pressed && canSubmit && styles.pressed,
        ]}
      >
        {submitting ? (
          <ActivityIndicator color={theme.onPrimary} size="small" />
        ) : (
          <SymbolView
            name={{ ios: "plus", android: "add", web: "add" }}
            size={20}
            tintColor={theme.onPrimary}
          />
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: theme.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.borderSubtle,
  },
  input: {
    flex: 1,
    minHeight: 40,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.borderSubtle,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    fontWeight: "500",
    color: theme.text,
    backgroundColor: theme.background,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: theme.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  addButtonDisabled: {
    opacity: 0.45,
  },
  pressed: {
    opacity: 0.7,
  },
});
