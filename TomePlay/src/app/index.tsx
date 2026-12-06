import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { Redirect } from "expo-router";
import { supabase } from "@/services/auth";
import { useApp } from "@/context/AppContext";

export default function Index() {
  const [loading, setLoading] = useState(Boolean(supabase));
  const [signedIn, setSignedIn] = useState(false);

  const { setProfile } = useApp();

  useEffect(() => {
    const client = supabase;
    if (!client) return;

    const checkSession = async () => {
      const { data } = await client.auth.getSession();

      console.log("SESSION:", data.session);

      if (data.session?.user) {
        setProfile({
          username:
            data.session.user.user_metadata?.username ?? "Player",
          credential:
            data.session.user.email ?? "",
          avatar: "🦊",
        });

        setSignedIn(true);
      } else {
        setSignedIn(false);
      }

      setLoading(false);
    };

    checkSession();
  }, [setProfile]);

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <Redirect href={signedIn ? "/(tabs)" : "/sign-in"} />
  );
}