import { ActivityIndicator, Text, View } from "react-native";

import { ActionButton } from "@/components/ui";
import { useApp } from "@/context/AppContext";
import { supabase } from "@/services/auth";
import { Redirect } from "expo-router";

export default function Index() {
  const { session, authLoading, accountLoading, dataError, retryLoad, theme } =
    useApp();

  if (authLoading || accountLoading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          padding: 24,
          gap: 16,
          backgroundColor: theme.background,
        }}
      >
        {dataError ? (
          <>
            <Text
              style={{
                color: theme.text,
                textAlign: "center",
              }}
            >
              {dataError}
            </Text>

            <ActionButton title="Try again" onPress={retryLoad} />

            <ActionButton
              title="Sign out"
              kind="secondary"
              onPress={async () => {
                await supabase?.auth.signOut();
              }}
            />
          </>
        ) : (
          <ActivityIndicator size="large" color={theme.accent} />
        )}
      </View>
    );
  }

  if (session) {
    return <Redirect href="/(tabs)" />;
  }

  return <Redirect href="/sign-in" />;
}
