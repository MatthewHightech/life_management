import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { theme } from "@/constants/theme";

export type SegmentBarItem<T extends string> = {
  value: T;
  label: string;
};

type SegmentBarProps<T extends string> = {
  items: SegmentBarItem<T>[];
  value: T;
  onChange: (value: T) => void;
};

export function SegmentBar<T extends string>({ items, value, onChange }: SegmentBarProps<T>) {
  return (
    <View style={styles.wrap}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {items.map((item) => {
          const selected = item.value === value;
          return (
            <Pressable
              key={item.value}
              onPress={() => onChange(item.value)}
              style={({ pressed }) => [
                styles.tab,
                selected && styles.tabSelected,
                pressed && styles.pressed,
              ]}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
            >
              <Text style={[styles.tabLabel, selected && styles.tabLabelSelected]} numberOfLines={1}>
                {item.label}
              </Text>
            </Pressable>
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
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  tab: {
    maxWidth: 180,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  tabSelected: {
    backgroundColor: "#e3f1f4",
  },
  tabLabel: {
    fontSize: 14,
    color: theme.textMuted,
  },
  tabLabelSelected: {
    color: theme.secondary,
    fontWeight: "600",
  },
  pressed: {
    opacity: 0.7,
  },
});
