import { useState } from "react";
import { Link, router } from "expo-router";
import { Text, View } from "react-native";
import { ActionButton, Field, Label, Page, Surface } from "@/components/ui";
import { AuthBrand } from "@/components/AuthBrand";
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

    if (!supabase) {
      setError("Sign in is unavailable until Supabase is configured. You can continue as a guest.");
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
    <Page scroll style={{ paddingHorizontal: 22, paddingBottom: 28 }}>
      <View style={{ width: "100%", maxWidth: 430, alignSelf: "center", gap: 18 }}>
        <AuthBrand subtitle="A little game for every kind of break." />

        <Surface style={{ gap: 17, padding: 20 }}>
          <View style={{ alignItems: "center", gap: 5, marginBottom: 2 }}>
            <Text style={{ color: theme.text, fontSize: 22, fontWeight: "900" }}>Welcome back</Text>
            <Text style={{ color: theme.muted, fontSize: 13, textAlign: "center" }}>
              Sign in and get back to your next favorite game.
            </Text>
          </View>
          <Field
            label="Email"
            labelAlign="center"
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="you@example.com"
            value={username}
            onChangeText={setUsername}
            returnKeyType="next"
          />
          <Field
            label="Password"
            labelAlign="center"
            placeholder="Your password"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            onSubmitEditing={signIn}
            returnKeyType="go"
          />
          {error ? <Text style={{ color: theme.accent, fontSize: 13, textAlign: "center" }}>{error}</Text> : null}
          <ActionButton title="Sign in  →" onPress={signIn} style={{ marginTop: 2 }} />
        </Surface>

        <View style={{ flexDirection: "row", justifyContent: "center", gap: 5, flexWrap: "wrap" }}>
          <Label style={{ color: theme.muted }}>New around here?</Label>
          <Link href="/sign-up" asChild>
            <Text style={{ color: theme.text, fontWeight: "800" }}>Create account</Text>
          </Link>
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 6 }}>
          <View style={{ height: 1, flex: 1, backgroundColor: theme.border }} />
          <Text style={{ color: theme.muted, fontSize: 11, letterSpacing: 1 }}>OR</Text>
          <View style={{ height: 1, flex: 1, backgroundColor: theme.border }} />
        </View>
        <ActionButton title="Continue as a guest" kind="secondary" onPress={guestLogin} />
        <Text style={{ color: theme.muted, fontSize: 11, textAlign: "center", marginTop: -10 }}>
          No pressure. Just pick a game and play.
        </Text>
      </View>
    </Page>
  );
}