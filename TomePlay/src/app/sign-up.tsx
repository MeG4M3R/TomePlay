import { Link } from "expo-router";
import { useState } from "react";

import { KeyboardAvoidingView, Platform, Text, View } from "react-native";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";

import { ActionButton, Field, Label, Page, Surface } from "@/components/ui";

import { AuthBrand } from "@/components/AuthBrand";
import { useApp } from "@/context/AppContext";
import { supabase } from "@/services/auth";

import { signUpSchema, type SignUpValues } from "@/schemas/authSchema";

export default function SignUpScreen() {
  const { theme } = useApp();

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const {
    control,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
  } = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    mode: "onTouched",

    defaultValues: {
      username: "",
      email: "",
      password: "",
    },
  });

  const createAccount = async (values: SignUpValues) => {
    setError("");
    setNotice("");

    if (!supabase) {
      setError("Supabase is not configured.");
      return;
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email: values.email,

        password: values.password,

        options: {
          data: {
            username: values.username,
          },
        },
      });

      if (error) {
        setError(error.message);
        return;
      }

      if (!data.session) {
        setNotice("Check your email to confirm your account, then sign in.");
      }
    } catch {
      setError("Could not create the account. Check your connection.");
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
          <AuthBrand subtitle="Join the table and keep your favorite games close." />

          <Surface style={{ gap: 14, padding: 20 }}>
            <Text
              style={{
                color: theme.text,
                fontSize: 22,
                fontWeight: "900",
                textAlign: "center",
              }}
            >
              Create account
            </Text>

            <Controller
              name="username"
              control={control}
              render={({ field }) => (
                <View style={{ gap: 5 }}>
                  <Field
                    label="Username"
                    placeholder="Pick a name"
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                  />

                  {errors.username && (
                    <Text style={{ color: theme.danger }}>
                      {errors.username.message}
                    </Text>
                  )}
                </View>
              )}
            />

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
                    placeholder="At least 6 characters"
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

            {notice ? (
              <Text style={{ color: theme.text }}>{notice}</Text>
            ) : null}

            <ActionButton
              title={isSubmitting ? "Creating account..." : "Create account"}
              disabled={!isValid || isSubmitting}
              onPress={() => handleSubmit(createAccount)()}
            />
          </Surface>

          <View
            style={{
              flexDirection: "row",
              justifyContent: "center",
              gap: 6,
            }}
          >
            <Label>Already have an account?</Label>

            <Link
              href="/sign-in"
              style={{
                color: theme.accent,
                fontWeight: "800",
              }}
            >
              Sign in
            </Link>
          </View>
        </View>
      </Page>
    </KeyboardAvoidingView>
  );
}
