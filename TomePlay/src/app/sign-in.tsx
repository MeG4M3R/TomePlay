import { useState } from "react";
import { Link, router } from "expo-router";
import { Text, View } from "react-native";
import { ActionButton, Eyebrow, Field, Label, Page } from "@/components/ui";
import { useApp } from "@/context/AppContext";
import { supabase } from "@/services/auth";

export default function SignInScreen() {
  const { theme, setProfile } = useApp();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const signIn = async () => {
  if (!username.trim() || !password) {
    setError("Enter your email and password to continue.");
    return;
  }

  setError("");

  const { data, error } = await supabase.auth.signInWithPassword({
    email: username.trim(),
    password,
  });

  if (error) {
    setError(error.message);
    return;
  }

  if (data.user) {
    setProfile({
      username: data.user.user_metadata?.username ?? "Player",
      credential: data.user.email ?? "",
      avatar: "🦊",
    });

    router.replace("/(tabs)");
  }
};

  const guestLogin = () => {
    setProfile({ username: "Guest Player", credential: "Guest account", avatar: "🐻" });
    router.replace("/(tabs)");
  };

  return (
    <Page scroll style={{ justifyContent: "center", padding: 24 }}>
      <View style={{ gap: 28 }}>
        <View style={{ gap: 14 }}>
          <View
            style={{
              width: 58,
              height: 58,
              borderRadius: 19,
              backgroundColor: theme.accent,
              alignItems: "center",
              justifyContent: "center",
              shadowColor: theme.accent,
              shadowOpacity: 0.28,
              shadowRadius: 18,
            }}
          >
            <Text style={{ color: "#FFFFFF", fontSize: 25, fontWeight: "900" }}>T</Text>
          </View>
          <Eyebrow>404 Name Not Found presents</Eyebrow>
          <Text style={{ color: theme.text, fontSize: 40, fontWeight: "900", letterSpacing: -1.5 }}>
            Tome<Text style={{ color: theme.accent }}>Play</Text>
          </Text>
          <Label style={{ color: theme.muted, fontSize: 15, lineHeight: 23 }}>
            A little game for every kind of break.
          </Label>
        </View>

        <View style={{ gap: 15 }}>
          <Field
            label="Email"
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="you@example.com"
            value={username}
            onChangeText={setUsername}
            returnKeyType="next"
          />
          <Field
            label="Password"
            placeholder="Your password"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            onSubmitEditing={signIn}
            returnKeyType="go"
          />
          {error ? <Text style={{ color: theme.accent, fontSize: 13 }}>{error}</Text> : null}
          <ActionButton title="Sign in  →" onPress={signIn} style={{ marginTop: 3 }} />
        </View>

        <View style={{ flexDirection: "row", justifyContent: "center", gap: 5 }}>
          <Label style={{ color: theme.muted }}>New around here?</Label>
          <Link href="/sign-up" asChild>
            <Text style={{ color: theme.text, fontWeight: "800" }}>Create account</Text>
          </Link>
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
          <View style={{ height: 1, flex: 1, backgroundColor: theme.border }} />
          <Text style={{ color: theme.muted, fontSize: 11, letterSpacing: 1 }}>OR</Text>
          <View style={{ height: 1, flex: 1, backgroundColor: theme.border }} />
        </View>
        <ActionButton title="Continue as a guest" kind="secondary" onPress={guestLogin} />
        <Text style={{ color: theme.muted, fontSize: 11, textAlign: "center", marginTop: -17 }}>
          No pressure. Just pick a game and play.
        </Text>
      </View>
    </Page>
  );
}