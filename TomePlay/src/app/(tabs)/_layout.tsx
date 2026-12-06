import { Tabs } from "expo-router";
import { View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { useApp } from "@/context/AppContext";

const tabItems = {
  index: { title: "Discover" },
  "saved-games": { title: "Saved" },
  ranks: { title: "Ranks" },
  profile: { title: "You" },
} as const;

type TabName = keyof typeof tabItems;

function TabGlyph({ name, color }: { name: TabName; color: string }) {
  return (
    <Svg
      width={22}
      height={22}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {name === "index" ? (
        <Path d="m3.5 10.5 8.5-7 8.5 7v9a1 1 0 0 1-1 1h-5.3v-6H9.8v6H4.5a1 1 0 0 1-1-1z" />
      ) : name === "saved-games" ? (
        <Path d="M6.5 4.5h11a1 1 0 0 1 1 1V21L12 17l-6.5 4V5.5a1 1 0 0 1 1-1z" />
      ) : name === "ranks" ? (
        <>
          <Path d="M8 4h8v4a4 4 0 0 1-8 0zM8 6H5v2a4 4 0 0 0 4 4M16 6h3v2a4 4 0 0 1-4 4M12 12v5M8 21h8M10 17h4v4" />
        </>
      ) : (
        <>
          <Circle cx={12} cy={8} r={3.5} />
          <Path d="M5 20a7 7 0 0 1 14 0" />
        </>
      )}
    </Svg>
  );
}

export default function TabLayout() {
  const { theme } = useApp();
  return (
    <Tabs
      screenOptions={({ route }) => {
        return {
          headerShown: false,
          tabBarActiveTintColor: theme.accent,
          tabBarInactiveTintColor: theme.muted,
          tabBarStyle: {
            height: 76,
            paddingTop: 7,
            paddingBottom: 9,
            backgroundColor: theme.surface,
            borderTopColor: theme.border,
          },
          tabBarLabelStyle: { fontSize: 10, fontWeight: "700", marginTop: 2 },
          tabBarIcon: ({ focused }) => (
            <View
              style={{
                width: 44,
                height: 31,
                borderRadius: 12,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: focused ? theme.accentSoft : "transparent",
              }}
            >
              <TabGlyph
                name={route.name as TabName}
                color={focused ? theme.accent : theme.muted}
              />
            </View>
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