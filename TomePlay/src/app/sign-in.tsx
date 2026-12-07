import { Link } from "expo-router";
import { useState } from "react";

import { KeyboardAvoidingView, Platform, Text, View } from "react-native";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";

import { ActionButton, Field, Label, Page, Surface } from "@/components/ui";

import { AuthBrand } from "@/components/AuthBrand";
import { useApp } from "@/context/AppContext";
import { supabase } from "@/services/auth";

import { signInSchema, type SignInValues } from "@/schemas/authSchema";

export default function SignInScreen() {
  const { theme } = useApp();

  const [error, setError] = useState("");

  const {
    control,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
  } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    mode: "onTouched",

    defaultValues: {
      email: "",
      password: "",
    },
  });

  const signIn = async (values: SignInValues) => {
    setError("");

    if (!supabase) {
      setError("Supabase is not configured.");
      return;
    }

    try {
      const response = await supabase.auth.signInWithPassword(values);

      if (response.error) {
        setError(response.error.message);
      }
    } catch {
      setError("Could not sign in. Check your connection.");
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <Page
        scroll
        style={{
          paddingHorizontal: 22,
          paddingBottom: 28,
        }}
      >
        <View
          style={{
            width: "100%",
            maxWidth: 430,
            alignSelf: "center",
            gap: 18,
          }}
        >
          <AuthBrand subtitle="A little game for every kind of break." />

          <Surface style={{ gap: 14, padding: 20 }}>
            <Text
              style={{
                color: theme.text,
                fontSize: 22,
                fontWeight: "900",
                textAlign: "center",
              }}
            >
              Welcome back
            </Text>

            <Controller
              name="email"
              control={control}
              render={({ field }) => (
                <View style={{ gap: 5 }}>
                  <Field
                    label="Email"
                    autoCapitalize="none"
                    autoCorrect={false}
                    keyboardType="email-address"
                    placeholder="you@example.com"
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                  />

                  {errors.email && (
                    <Text style={{ color: theme.danger }}>
                      {errors.email.message}
                    </Text>
                  )}
                </View>
              )}
            />

            <Controller
              name="password"
              control={control}
              render={({ field }) => (
                <View style={{ gap: 5 }}>
                  <Field
                    label="Password"
                    secureTextEntry
                    placeholder="Your password"
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                  />

                  {errors.password && (
                    <Text style={{ color: theme.danger }}>
                      {errors.password.message}
                    </Text>
                  )}
                </View>
              )}
            />

            {error ? (
              <Text style={{ color: theme.danger }}>{error}</Text>
            ) : null}

            <ActionButton
              title={isSubmitting ? "Signing in..." : "Sign in"}
              disabled={!isValid || isSubmitting}
              onPress={() => handleSubmit(signIn)()}
            />
          </Surface>

          <View
            style={{
              flexDirection: "row",
              justifyContent: "center",
              gap: 6,
            }}
          >
            <Label>New around here?</Label>

            <Link
              href="/sign-up"
              style={{
                color: theme.accent,
                fontWeight: "800",
              }}
            >
              Create account
            </Link>
          </View>
        </View>
      </Page>
    </KeyboardAvoidingView>
  );
}
