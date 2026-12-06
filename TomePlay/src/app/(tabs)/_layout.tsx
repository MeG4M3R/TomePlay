import { Tabs } from "expo-router";
import { Text } from "react-native";
import { useApp } from "@/context/AppContext";

const tabItems = {
  index: { title: "Discover", icon: "⌂" },
  "saved-games": { title: "Saved", icon: "♡" },
  ranks: { title: "Ranks", icon: "♧" },
  profile: { title: "You", icon: "◉" },
} as const;

export default function TabLayout() {
  const { theme } = useApp();
  return (
    <Tabs
      screenOptions={({ route }) => {
        const tab = tabItems[route.name as keyof typeof tabItems];
        return {
          headerShown: false,
          tabBarActiveTintColor: theme.accent,
          tabBarInactiveTintColor: theme.muted,
          tabBarStyle: {
            height: 72,
            paddingTop: 8,
            paddingBottom: 8,
            backgroundColor: theme.surface,
            borderTopColor: theme.border,
          },
          tabBarLabelStyle: { fontSize: 10, fontWeight: "700" },
          tabBarIcon: ({ color }) => (
            <Text style={{ color, fontSize: 21, lineHeight: 24 }}>{tab.icon}</Text>
          ),
        };
      }}
    >
      {Object.entries(tabItems).map(([name, tab]) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{ title: tab.title }}
        />
      ))}
    </Tabs>
  );
}