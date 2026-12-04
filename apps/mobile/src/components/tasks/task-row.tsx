import {
  TASK_STATUS_COLORS,
  TASK_STATUS_LABELS,
  formatDueDate,
  type TaskStatus,
} from "@life/shared";
import { SymbolView } from "expo-symbols";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { AvatarStack } from "@/src/components/avatar";
import { Chip } from "@/src/components/chip";
import type { BoardTask } from "@/src/graphql";
import { theme } from "@/constants/theme";

type TaskRowProps = {
  task: BoardTask;
  onPress: () => void;
  onToggleComplete: () => void;
  busy?: boolean;
};

export function TaskRow({ task, onPress, onToggleComplete, busy }: TaskRowProps) {
  const done = task.status === "DONE";
  const status = task.status as TaskStatus;

  return (
    <Pressable
      style={[styles.row, task.isOverdue && styles.overdue]}
      onPress={onPress}
      accessibilityRole="button"
    >
      <Pressable
        style={styles.checkboxHit}
        onPress={onToggleComplete}
        disabled={busy}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: done }}
        hitSlop={8}
      >
        <View style={[styles.checkbox, done && styles.checkboxChecked]}>
          {done ? (
            <SymbolView
              name={{ ios: "checkmark", android: "check", web: "check" }}
              size={12}
              tintColor={theme.onPrimary}
            />
          ) : null}
        </View>
      </Pressable>

      <View style={styles.body}>
        <Text style={[styles.title, done && styles.titleDone, task.isOverdue && styles.titleOverdue]} numberOfLines={2}>
          {task.title}
        </Text>
        <View style={styles.meta}>
          <Chip label={TASK_STATUS_LABELS[status]} backgroundColor={TASK_STATUS_COLORS[status]} />
          <AvatarStack users={task.assignees} size={18} />
          {task.dueDate ? (
            <Text style={[styles.due, task.isOverdue && styles.titleOverdue]}>
              {formatDueDate(task.dueDate)}
            </Text>
          ) : null}
          {task.commentCount > 0 ? (
            <View
              style={styles.comments}
              accessibilityLabel={`${task.commentCount} comments${
                task.unreadCommentCount > 0 ? `, ${task.unreadCommentCount} unread` : ""
              }`}
            >
              <SymbolView
                name={{
                  ios: task.unreadCommentCount > 0 ? "bubble.left.fill" : "bubble.left",
                  android: "chat_bubble",
                  web: "chat_bubble",
                }}
                size={12}
                tintColor={theme.secondary}
              />
              <Text style={styles.commentsCount}>{task.commentCount}</Text>
              {task.unreadCommentCount > 0 ? <View style={styles.unreadDot} /> : null}
            </View>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: theme.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.borderSubtle,
  },
  overdue: {
    backgroundColor: theme.errorContainer,
  },
  checkboxHit: {
    paddingTop: 1,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: theme.outline,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxChecked: {
    backgroundColor: theme.primary,
    borderColor: theme.primary,
  },
  body: {
    flex: 1,
    gap: 5,
  },
  title: {
    fontSize: 14,
    fontWeight: "600",
    color: theme.text,
  },
  titleDone: {
    color: theme.textMuted,
    textDecorationLine: "line-through",
  },
  titleOverdue: {
    color: theme.error,
  },
  meta: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 5,
  },
  due: {
    fontSize: 11,
    color: theme.textMuted,
    fontWeight: "500",
  },
  comments: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  commentsCount: {
    fontSize: 11,
    color: theme.secondary,
    fontWeight: "600",
  },
  unreadDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: theme.secondary,
    marginLeft: 1,
  },
});
