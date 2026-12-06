import { Stack } from "expo-router";
import { theme } from "@/constants/theme";

export default function MealsLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: theme.background },
        headerTintColor: theme.primary,
        headerTitleStyle: { fontWeight: "600" },
        contentStyle: { backgroundColor: theme.background },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="recipe/new" options={{ title: "New recipe" }} />
      <Stack.Screen name="recipe/[id]/index" options={{ title: "Recipe" }} />
      <Stack.Screen name="recipe/[id]/edit" options={{ title: "Edit recipe" }} />
    </Stack>
  );
}
