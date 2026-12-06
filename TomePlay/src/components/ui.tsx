import type { ReactNode } from "react";
import {
  Pressable,
  ScrollView,
  Image,
  Text,
  TextInput,
  View,
  type PressableProps,
  type TextInputProps,
  type ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useApp } from "@/context/AppContext";
import type { GameInfo } from "@/constants/games";
import { gameLogos } from "@/constants/game-logos";

export function Page({
  children,
  scroll = false,
  style,
}: {
  children: ReactNode;
  scroll?: boolean;
  style?: ViewStyle;
}) {
  const { theme } = useApp();
  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={{ flex: 1, backgroundColor: theme.background }}
    >
      {scroll ? (
        <ScrollView
          contentContainerStyle={[{ flexGrow: 1 }, style]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={{ width: "100%", maxWidth: 560, alignSelf: "center", flex: 1 }}>
            {children}
          </View>
        </ScrollView>
      ) : (
        <View
          style={[
            { width: "100%", maxWidth: 560, alignSelf: "center", flex: 1 },
            style,
          ]}
        >
          {children}
        </View>
      )}
    </SafeAreaView>
  );
}

export function Label({
  children,
  style,
}: {
  children: ReactNode;
  style?: object;
}) {
  const { theme } = useApp();
  return (
    <Text style={[{ color: theme.text, fontSize: 15 }, style]}>
      {children}
    </Text>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  const { theme } = useApp();
  return (
    <Text
      style={{
        color: theme.accent,
        fontSize: 10,
        fontWeight: "800",
        letterSpacing: 1.8,
        textTransform: "uppercase",
      }}
    >
      {children}
    </Text>
  );
}

export function TopBar({
  title,
  eyebrow,
  back = false,
  action,
}: {
  title: string;
  eyebrow?: string;
  back?: boolean;
  action?: ReactNode;
}) {
  const { theme } = useApp();
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 22,
        paddingTop: 14,
        paddingBottom: 18,
        gap: 12,
      }}
    >
      {back ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => router.back()}
          style={{
            width: 40,
            height: 40,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 14,
            backgroundColor: theme.surface,
            borderWidth: 1,
            borderColor: theme.border,
          }}
        >
          <Text style={{ color: theme.text, fontSize: 21 }}>‹</Text>
        </Pressable>
      ) : null}
      <View style={{ flex: 1 }}>
        {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
        <Text style={{ color: theme.text, fontSize: 25, fontWeight: "800", marginTop: 2 }}>
          {title}
        </Text>
      </View>
      {action}
    </View>
  );
}

export function ActionButton({
  title,
  onPress,
  kind = "primary",
  style,
  disabled = false,
}: {
  title: string;
  onPress: PressableProps["onPress"];
  kind?: "primary" | "secondary" | "quiet";
  style?: ViewStyle;
  disabled?: boolean;
}) {
  const { theme } = useApp();
  const primary = kind === "primary";
  const quiet = kind === "quiet";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        {
          minHeight: 52,
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: 18,
          borderRadius: 16,
          backgroundColor: primary
            ? theme.accent
            : quiet
              ? "transparent"
              : theme.surfaceRaised,
          borderWidth: quiet ? 0 : 1,
          borderColor: primary ? theme.accent : theme.border,
          opacity: disabled ? 0.5 : pressed ? 0.82 : 1,
        },
        style,
      ]}
    >
      <Text
        style={{
          color: primary ? "#FFFFFF" : quiet ? theme.muted : theme.text,
          fontSize: 14,
          fontWeight: "800",
          letterSpacing: 0.3,
        }}
      >
        {title}
      </Text>
    </Pressable>
  );
}

export function Field({
  label,
  labelAlign = "left",
  ...props
}: TextInputProps & { label: string; labelAlign?: "left" | "center" }) {
  const { theme } = useApp();
  return (
    <View style={{ gap: 8 }}>
      <Text
        style={{
          color: theme.muted,
          fontSize: 11,
          fontWeight: "800",
          letterSpacing: 1,
          textTransform: "uppercase",
          textAlign: labelAlign,
        }}
      >
        {label}
      </Text>
      <TextInput
        placeholderTextColor={theme.muted}
        selectionColor={theme.accent}
        {...props}
        style={[
          {
            minHeight: 52,
            borderWidth: 1,
            borderColor: theme.border,
            borderRadius: 15,
            paddingHorizontal: 15,
            color: theme.text,
            backgroundColor: theme.surface,
            fontSize: 15,
          },
          props.style,
        ]}
      />
    </View>
  );
}

export function GameLogo({
  gameId,
  size,
}: {
  gameId: string;
  size: number;
}) {
  const { darkMode } = useApp();
  const logo = gameLogos[gameId];
  if (!logo) return null;

  return (
    <Image
      accessibilityLabel={`${gameId} logo`}
      resizeMode="contain"
      source={darkMode ? logo.dark : logo.light}
      style={{ width: size, height: size }}
    />
  );
}

export function GameCard({ game }: { game: GameInfo }) {
  const { theme, favorites } = useApp();
  const isPlayable = Boolean(game.route);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${game.title}${isPlayable ? "" : ", coming soon"}`}
      onPress={() => router.push(`/game/${game.id}`)}
      style={({ pressed }) => ({
        flex: 1,
        minWidth: "46%",
        padding: 14,
        minHeight: 154,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: theme.border,
        backgroundColor: isPlayable ? theme.surface : theme.surfaceRaised,
        opacity: isPlayable ? (pressed ? 0.84 : 1) : pressed ? 0.4 : 0.55,
      })}
    >
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <GameLogo gameId={game.id} size={48} />
        <Text style={{ color: theme.muted, fontSize: 15 }}>
          {favorites.includes(game.id) ? "♥" : "↗"}
        </Text>
      </View>
      <Text style={{ color: theme.text, fontSize: 15, fontWeight: "800", marginTop: 14 }}>
        {game.title}
      </Text>
      <Text style={{ color: theme.muted, fontSize: 11, marginTop: 4 }}>
        {isPlayable ? `${game.category}  ·  ${game.duration}` : "Coming soon"}
      </Text>
    </Pressable>
  );
}

export function Surface({
  children,
  style,
}: {
  children: ReactNode;
  style?: ViewStyle;
}) {
  const { theme } = useApp();
  return (
    <View
      style={[
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
          borderWidth: 1,
          borderRadius: 20,
          padding: 16,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
