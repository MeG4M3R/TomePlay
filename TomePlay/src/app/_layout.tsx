import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { AppProvider, useApp } from "@/context/AppContext";

function RootStack() {
  const { darkMode, theme, session, authLoading, accountLoading } = useApp();

  const signedIn = !authLoading && !!session;

  return (
    <>
      <StatusBar style={darkMode ? "light" : "dark"} />

      <Stack
        screenOptions={{
          headerShown: false,

          contentStyle: {
            backgroundColor: theme.background,
          },
        }}
      >
        <Stack.Screen name="index" />

        <Stack.Protected guard={!authLoading && !signedIn}>
          <Stack.Screen name="sign-in" />
          <Stack.Screen name="sign-up" />
        </Stack.Protected>

        <Stack.Protected guard={signedIn && !accountLoading}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="game/[id]" />
          <Stack.Screen name="game/game-over" />
          <Stack.Screen name="games/[id]" />
          <Stack.Screen name="games/racing" />
          <Stack.Screen name="games/tic-tac-toe" />
          <Stack.Screen name="games/quiz" />
        </Stack.Protected>
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <RootStack />
      </AppProvider>
    </SafeAreaProvider>
  );
}
