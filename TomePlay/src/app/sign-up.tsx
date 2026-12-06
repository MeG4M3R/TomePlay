import { useState } from "react";
import { Link, router } from "expo-router";
import { Text, View } from "react-native";
import { ActionButton, Eyebrow, Field, Label, Page, TopBar } from "@/components/ui";
import { useApp } from "@/context/AppContext";
import { supabase } from "@/services/auth";

export default function SignUpScreen() {
  const { theme, setProfile } = useApp();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const createAccount = async () => {
  if (
    !username.trim() ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
    password.length < 6
  ) {
    setError(
      "Add a username, valid email, and password with at least 6 characters."
    );
    return;
  }

  setError("");

  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: {
        username: username.trim(),
      },
    },
  });

  if (error) {
    setError(error.message);
    return;
  }

  if (data.user) {
    setProfile({
      username: username.trim(),
      credential: email.trim(),
      avatar: "🦊",
    });

    router.replace("/(tabs)");
  }
};

  return (
    <Page scroll style={{ padding: 22, justifyContent: "center" }}>
      <TopBar title="Create account" eyebrow="Your next break starts here" back />
      <View style={{ padding: 4, paddingTop: 18, gap: 23 }}>
        <View style={{ gap: 8 }}>
          <Eyebrow>Join the table</Eyebrow>
          <Text style={{ color: theme.text, fontSize: 31, fontWeight: "900" }}>
            Make it yours.
          </Text>
          <Label style={{ color: theme.muted, lineHeight: 22 }}>
            Save your favorites and keep your streak going.
          </Label>
        </View>
        <View style={{ gap: 15 }}>
          <Field
            label="Username"
            placeholder="Pick a name"
            autoCapitalize="none"
            value={username}
            onChangeText={setUsername}
          />
          <Field
            label="Email"
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            value={email}
            onChangeText={setEmail}
          />
          <Field
            label="Password"
            placeholder="At least 6 characters"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
          {error ? <Text style={{ color: theme.accent, fontSize: 13 }}>{error}</Text> : null}
          <ActionButton title="Create account  →" onPress={createAccount} />
        </View>
        <View style={{ flexDirection: "row", justifyContent: "center", gap: 5 }}>
          <Label style={{ color: theme.muted }}>Already have an account?</Label>
          <Link href="/sign-in" asChild>
            <Text style={{ color: theme.text, fontWeight: "800" }}>Sign in</Text>
          </Link>
        </View>
      </View>
    </Page>
  );
}