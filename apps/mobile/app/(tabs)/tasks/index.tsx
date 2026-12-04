import {
  partitionListTasks,
  TASK_STATUS_COLORS,
  TASK_STATUS_LABELS,
} from "@life/shared";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  SectionList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ProjectBar } from "@/src/components/tasks/project-bar";
import { QuickAddTaskRow } from "@/src/components/tasks/quick-add-task-row";
import { TaskRow } from "@/src/components/tasks/task-row";
import { tasksOnProject, useTaskMutations, useTaskProjects, useTasksBoard } from "@/src/data";
import type { BoardTask } from "@/src/graphql";
import { theme } from "@/constants/theme";

type TaskListSection = {
  key: "active" | "done";
  title: string | null;
  data: BoardTask[];
};

export default function TasksScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { tasks, loading, error, refresh, me } = useTasksBoard();
  const {
    projects,
    loading: projectsLoading,
    creating,
    createProject,
    refresh: refreshProjects,
  } = useTaskProjects();
  const { moveTask, createTask, creating: creatingTask } = useTaskMutations();
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [pullRefreshing, setPullRefreshing] = useState(false);
  const [doneCollapsed, setDoneCollapsed] = useState(true);

  const fallbackProjectId = projects[0]?.id ?? null;
  const resolvedProjectId = projects.some((project) => project.id === activeProjectId)
    ? activeProjectId
    : fallbackProjectId;

  useEffect(() => {
    if (resolvedProjectId && resolvedProjectId !== activeProjectId) {
      setActiveProjectId(resolvedProjectId);
    }
  }, [activeProjectId, resolvedProjectId]);

  const projectTasks = useMemo(
    () => tasksOnProject(tasks, resolvedProjectId, fallbackProjectId),
    [fallbackProjectId, resolvedProjectId, tasks],
  );
  const { activeTasks, doneTasks } = useMemo(
    () => partitionListTasks(projectTasks),
    [projectTasks],
  );

  const sections = useMemo(() => {
    const next: TaskListSection[] = [];

    if (activeTasks.length > 0) {
      next.push({
        key: "active",
        title: null,
        data: activeTasks,
      });
    }

    if (doneTasks.length > 0) {
      next.push({
        key: "done",
        title: `${TASK_STATUS_LABELS.DONE} (${doneTasks.length})`,
        data: doneCollapsed ? [] : doneTasks,
      });
    }

    return next;
  }, [activeTasks, doneCollapsed, doneTasks]);

  async function handlePullRefresh() {
    setPullRefreshing(true);
    try {
      await Promise.all([refresh(), refreshProjects()]);
    } finally {
      setPullRefreshing(false);
    }
  }

  async function toggleComplete(task: BoardTask) {
    setTogglingId(task.id);
    try {
      await moveTask(task.id, task.status === "DONE" ? "TODO" : "DONE");
    } finally {
      setTogglingId(null);
    }
  }

  async function handleCreateProject(name: string) {
    const created = await createProject(name);
    if (created) {
      setActiveProjectId(created.id);
    }
  }

  async function handleQuickAdd(title: string) {
    if (!resolvedProjectId) {
      return;
    }

    await createTask({
      title,
      status: "TODO",
      dueDate: null,
      assigneeIds: me?.id ? [me.id] : undefined,
      isShared: true,
      projectId: resolvedProjectId,
    });
  }

  const listLoading = (loading || projectsLoading) && !pullRefreshing && tasks.length === 0;

  return (
    <View style={styles.screen}>
      <View style={[styles.topChrome, { paddingTop: insets.top }]}>
        <ProjectBar
          projects={projects}
          selectedId={resolvedProjectId}
          loading={projectsLoading}
          creating={creating}
          onSelect={setActiveProjectId}
          onCreate={handleCreateProject}
        />
        {resolvedProjectId ? (
          <QuickAddTaskRow
            disabled={listLoading || Boolean(error)}
            submitting={creatingTask}
            onSubmit={handleQuickAdd}
          />
        ) : null}
      </View>

      {listLoading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      ) : null}

      {error ? (
        <View style={styles.centered}>
          <Text style={styles.error}>Could not load tasks.</Text>
          <Text style={styles.errorDetail}>{error.message}</Text>
          <Pressable onPress={() => void refresh()}>
            <Text style={styles.retry}>Try again</Text>
          </Pressable>
        </View>
      ) : null}

      {!error && !listLoading ? (
        projectTasks.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No tasks yet</Text>
            <Text style={styles.emptyBody}>Add a task to get the household moving.</Text>
          </View>
        ) : (
          <SectionList
            sections={sections}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            refreshControl={
              <RefreshControl
                refreshing={pullRefreshing}
                onRefresh={() => void handlePullRefresh()}
                tintColor={theme.primary}
              />
            }
            renderSectionHeader={({ section }) => {
              if (!section.title) {
                return null;
              }

              return (
                <Pressable
                  style={styles.sectionHeader}
                  onPress={() => setDoneCollapsed((current) => !current)}
                >
                  <View style={styles.sectionTitleRow}>
                    <View
                      style={[styles.statusDot, { backgroundColor: TASK_STATUS_COLORS.DONE }]}
                    />
                    <Text style={styles.sectionTitle}>{section.title}</Text>
                  </View>
                  <Text style={styles.sectionToggle}>{doneCollapsed ? "Show" : "Hide"}</Text>
                </Pressable>
              );
            }}
            renderItem={({ item }) => (
              <TaskRow
                task={item}
                busy={togglingId === item.id}
                onPress={() => router.push(`/(tabs)/tasks/${item.id}`)}
                onToggleComplete={() => void toggleComplete(item)}
              />
            )}
            stickySectionHeadersEnabled={false}
          />
        )
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.background,
  },
  topChrome: {
    backgroundColor: theme.background,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 8,
  },
  error: {
    color: theme.error,
    fontWeight: "600",
    fontSize: 16,
  },
  errorDetail: {
    color: theme.textMuted,
    textAlign: "center",
  },
  retry: {
    marginTop: 8,
    color: theme.secondary,
    fontWeight: "600",
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    gap: 8,
    backgroundColor: theme.background,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: theme.text,
  },
  emptyBody: {
    fontSize: 15,
    color: theme.textMuted,
    textAlign: "center",
  },
  listContent: {
    paddingBottom: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: theme.surfaceContainerLow,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.borderSubtle,
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: theme.text,
  },
  sectionToggle: {
    fontSize: 14,
    fontWeight: "600",
    color: theme.secondary,
  },
});
