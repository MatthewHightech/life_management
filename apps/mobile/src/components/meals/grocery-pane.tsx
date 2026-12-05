import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useGroceryMutations } from "@/src/data";
import type { GroceryItem } from "@/src/graphql";
import { theme } from "@/constants/theme";

type GroceryPaneProps = {
  items: GroceryItem[];
  refreshing?: boolean;
  onRefresh?: () => void;
};

export function GroceryPane({ items, refreshing = false, onRefresh }: GroceryPaneProps) {
  const {
    addGroceryItem,
    updateGroceryItem,
    deleteGroceryItem,
    removeBoughtGroceryItems,
    adding,
    removingBought,
  } = useGroceryMutations();
  const [name, setName] = useState("");
  const [quantityLabel, setQuantityLabel] = useState("");
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const hasBought = items.some((item) => item.isBought);

  async function handleAdd() {
    const trimmed = name.trim();
    if (!trimmed) {
      return;
    }
    await addGroceryItem({
      name: trimmed,
      quantityLabel: quantityLabel.trim() || null,
    });
    setName("");
    setQuantityLabel("");
  }

  async function toggleBought(item: GroceryItem) {
    setTogglingId(item.id);
    try {
      await updateGroceryItem(item.id, { isBought: !item.isBought });
    } finally {
      setTogglingId(null);
    }
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Grocery list</Text>
        <Pressable
          onPress={() => void removeBoughtGroceryItems()}
          disabled={!hasBought || removingBought}
          hitSlop={8}
          style={({ pressed }) => [
            (!hasBought || removingBought) && styles.disabled,
            pressed && hasBought && styles.pressed,
          ]}
        >
          {removingBought ? (
            <ActivityIndicator size="small" color={theme.secondary} />
          ) : (
            <Text style={styles.headerAction}>Remove bought</Text>
          )}
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.listContent}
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
        {items.length === 0 ? (
          <Text style={styles.empty}>Assign meals to the weekly plan to build your grocery list.</Text>
        ) : (
          items.map((item) => (
            <View key={item.id} style={[styles.item, item.isBought && styles.itemBought]}>
              <Pressable
                onPress={() => void toggleBought(item)}
                disabled={togglingId === item.id}
                style={styles.checkboxHit}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: item.isBought }}
              >
                <View style={[styles.checkbox, item.isBought && styles.checkboxChecked]}>
                  {item.isBought ? <Text style={styles.checkmark}>✓</Text> : null}
                </View>
              </Pressable>
              <View style={styles.itemBody}>
                <Text style={[styles.itemName, item.isBought && styles.itemNameBought]}>
                  {item.name}
                </Text>
                {item.quantityLabel ? (
                  <Text style={styles.itemQty}>{item.quantityLabel}</Text>
                ) : null}
              </View>
              {item.isManual ? (
                <Pressable onPress={() => void deleteGroceryItem(item.id)} hitSlop={8}>
                  <Text style={styles.delete}>Delete</Text>
                </Pressable>
              ) : null}
            </View>
          ))
        )}
      </ScrollView>

      <View style={styles.addRow}>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Add item"
          placeholderTextColor={theme.textMuted}
          style={[styles.input, styles.nameInput]}
          returnKeyType="done"
          onSubmitEditing={() => void handleAdd()}
        />
        <TextInput
          value={quantityLabel}
          onChangeText={setQuantityLabel}
          placeholder="Qty"
          placeholderTextColor={theme.textMuted}
          style={[styles.input, styles.qtyInput]}
          returnKeyType="done"
          onSubmitEditing={() => void handleAdd()}
        />
        <Pressable
          onPress={() => void handleAdd()}
          disabled={adding || !name.trim()}
          style={({ pressed }) => [
            styles.addButton,
            (adding || !name.trim()) && styles.disabled,
            pressed && styles.pressed,
          ]}
        >
          {adding ? (
            <ActivityIndicator size="small" color={theme.onPrimary} />
          ) : (
            <Text style={styles.addButtonLabel}>Add</Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.borderSubtle,
  },
  headerTitle: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.4,
    textTransform: "uppercase",
    color: theme.text,
  },
  headerAction: {
    fontSize: 13,
    fontWeight: "600",
    color: theme.secondary,
  },
  listContent: {
    padding: 16,
    gap: 8,
    paddingBottom: 24,
  },
  empty: {
    fontSize: 14,
    color: theme.textMuted,
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.borderSubtle,
    backgroundColor: theme.surface,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  itemBought: {
    backgroundColor: theme.surfaceContainerLow,
  },
  checkboxHit: {
    padding: 2,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: theme.outline,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.surface,
  },
  checkboxChecked: {
    borderColor: theme.primary,
    backgroundColor: theme.primary,
  },
  checkmark: {
    color: theme.onPrimary,
    fontSize: 12,
    fontWeight: "700",
  },
  itemBody: {
    flex: 1,
    gap: 2,
  },
  itemName: {
    fontSize: 15,
    fontWeight: "500",
    color: theme.text,
  },
  itemNameBought: {
    color: theme.textMuted,
    textDecorationLine: "line-through",
  },
  itemQty: {
    fontSize: 12,
    color: theme.textMuted,
  },
  delete: {
    fontSize: 13,
    color: theme.textMuted,
  },
  addRow: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.borderSubtle,
    backgroundColor: theme.background,
  },
  input: {
    borderWidth: 1,
    borderColor: theme.borderSubtle,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: theme.text,
    backgroundColor: theme.surface,
  },
  nameInput: {
    flex: 1,
  },
  qtyInput: {
    width: 72,
  },
  addButton: {
    borderRadius: 12,
    backgroundColor: theme.primary,
    paddingHorizontal: 14,
    alignItems: "center",
    justifyContent: "center",
    minWidth: 56,
  },
  addButtonLabel: {
    color: theme.onPrimary,
    fontWeight: "700",
    fontSize: 14,
  },
  pressed: {
    opacity: 0.7,
  },
  disabled: {
    opacity: 0.45,
  },
});
