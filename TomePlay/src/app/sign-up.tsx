import { useState } from "react";
import { Link, router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { ActionButton, Field, Label, Page, Surface } from "@/components/ui";
import { AuthBrand } from "@/components/AuthBrand";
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

    if (!supabase) {
      setError("Account creation is unavailable until Supabase is configured.");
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
    <Page scroll style={{ paddingHorizontal: 22, paddingBottom: 28 }}>
      <View style={{ width: "100%", maxWidth: 430, alignSelf: "center" }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to sign in"
          onPress={() => router.replace("/sign-in")}
          style={{
            width: 42,
            height: 42,
            borderRadius: 14,
            backgroundColor: theme.surface,
            borderWidth: 1,
            borderColor: theme.border,
            alignItems: "center",
            justifyContent: "center",
            marginTop: 8,
          }}
        >
          <Text style={{ color: theme.text, fontSize: 22 }}>‹</Text>
        </Pressable>
        <AuthBrand subtitle="Join the table and keep your favorite games close." />
        <Surface style={{ gap: 17, padding: 20 }}>
          <View style={{ alignItems: "center", gap: 5, marginBottom: 2 }}>
            <Text style={{ color: theme.text, fontSize: 22, fontWeight: "900" }}>Create account</Text>
            <Text style={{ color: theme.muted, fontSize: 13, textAlign: "center" }}>
              Save your favorites and keep your streak going.
            </Text>
          </View>
          <Field
            label="Username"
            labelAlign="center"
            placeholder="Pick a name"
            autoCapitalize="none"
            value={username}
            onChangeText={setUsername}
          />
          <Field
            label="Email"
            labelAlign="center"
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            value={email}
            onChangeText={setEmail}
          />
          <Field
            label="Password"
            labelAlign="center"
            placeholder="At least 6 characters"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
          {error ? <Text style={{ color: theme.accent, fontSize: 13, textAlign: "center" }}>{error}</Text> : null}
          <ActionButton title="Create account  →" onPress={createAccount} />
        </Surface>
        <View style={{ flexDirection: "row", justifyContent: "center", gap: 5, flexWrap: "wrap", marginTop: 18 }}>
          <Label style={{ color: theme.muted }}>Already have an account?</Label>
          <Link href="/sign-in" asChild>
            <Text style={{ color: theme.text, fontWeight: "800" }}>Sign in</Text>
          </Link>
        </View>
      </View>
    </Page>
  );
}