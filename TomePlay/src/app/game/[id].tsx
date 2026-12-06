import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { getGame } from "@/constants/games";
import { useApp } from "@/context/AppContext";
import { ActionButton, Eyebrow, Page, Surface, TopBar } from "@/components/ui";

export default function GameDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const game = getGame(id);
  const { theme, favorites, toggleFavorite } = useApp();
  const [difficulty, setDifficulty] = useState(() => {
    if (game?.difficulty === "Easy" || game?.difficulty === "Chill") return 0;
    if (game?.difficulty === "Hard" || game?.difficulty === "Expert") return 2;
    return 1;
  });
  const [mode, setMode] = useState<"bot" | "human">("bot");
  const [showInstructions, setShowInstructions] = useState(false);

  if (!game) {
    return (
      <Page style={{ justifyContent: "center", padding: 24 }}>
        <Surface style={{ alignItems: "center", gap: 14 }}>
          <Text style={{ color: theme.text, fontSize: 18, fontWeight: "900" }}>Game not found</Text>
          <ActionButton title="Back to games" onPress={() => router.replace("/(tabs)")} />
        </Surface>
      </Page>
    );
  }

  const isFavorite = favorites.includes(game.id);
  const levels = ["Easy", "Medium", "Hard"];
  return (
    <Page scroll>
      <TopBar
        title={game.title}
        eyebrow={game.category}
        back
        action={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isFavorite ? "Remove from saved games" : "Save game"}
            onPress={() => toggleFavorite(game.id)}
            style={{
              width: 42,
              height: 42,
              borderRadius: 14,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: theme.surface,
              borderWidth: 1,
              borderColor: theme.border,
            }}
          >
            <Text style={{ color: isFavorite ? theme.accent : theme.muted, fontSize: 21 }}>
              {isFavorite ? "♥" : "♡"}
            </Text>
          </Pressable>
        }
      />
      <View style={{ paddingHorizontal: 20, paddingBottom: 26, gap: 16 }}>
        <View
          style={{
            height: 202,
            borderRadius: 24,
            backgroundColor: theme.accentSoft,
            borderColor: theme.accent + "55",
            borderWidth: 1,
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
          }}
        >
          <Text style={{ color: theme.accent + "24", position: "absolute", fontSize: 220, fontWeight: "900" }}>
            {game.icon}
          </Text>
          <View style={{ width: 82, height: 82, borderRadius: 28, backgroundColor: theme.accent, alignItems: "center", justifyContent: "center" }}>
            <Text style={{ color: "#FFFFFF", fontSize: 38, fontWeight: "900" }}>{game.icon}</Text>
          </View>
          <Text style={{ color: theme.text, fontSize: 13, fontWeight: "800", marginTop: 14 }}>
            {game.duration}  ·  {game.difficulty}
          </Text>
        </View>

        <View style={{ gap: 6 }}>
          <Eyebrow>A quick little escape</Eyebrow>
          <Text style={{ color: theme.text, fontSize: 25, fontWeight: "900" }}>{game.title}</Text>
          <Text style={{ color: theme.muted, fontSize: 14, lineHeight: 22 }}>{game.description}</Text>
        </View>

        <Surface style={{ gap: 13 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <View>
              <Eyebrow>Set the challenge</Eyebrow>
              <Text style={{ color: theme.text, fontWeight: "800", marginTop: 4 }}>Difficulty</Text>
            </View>
            <Text style={{ color: theme.accent, fontWeight: "900", fontSize: 12 }}>{levels[difficulty]}</Text>
          </View>
          <View style={{ flexDirection: "row", gap: 8 }}>
            {levels.map((level, index) => (
              <Pressable
                key={level}
                onPress={() => setDifficulty(index)}
                style={{
                  flex: 1,
                  height: 42,
                  borderRadius: 13,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: difficulty === index ? theme.accent : theme.surfaceRaised,
                  borderWidth: 1,
                  borderColor: difficulty === index ? theme.accent : theme.border,
                }}
              >
                <Text style={{ color: difficulty === index ? "#FFFFFF" : theme.muted, fontSize: 12, fontWeight: "800" }}>
                  {level}
                </Text>
              </Pressable>
            ))}
          </View>
        </Surface>

        {game.versus ? (
          <Surface style={{ gap: 12 }}>
            <View>
              <Eyebrow>Choose your opponent</Eyebrow>
              <Text style={{ color: theme.text, fontWeight: "800", marginTop: 4 }}>Who are you playing?</Text>
            </View>
            <View style={{ flexDirection: "row", gap: 9 }}>
              {(["bot", "human"] as const).map((option) => (
                <Pressable
                  key={option}
                  onPress={() => setMode(option)}
                  style={{
                    flex: 1,
                    padding: 12,
                    borderRadius: 14,
                    backgroundColor: mode === option ? theme.accentSoft : theme.surfaceRaised,
                    borderWidth: 1,
                    borderColor: mode === option ? theme.accent : theme.border,
                    alignItems: "center",
                  }}
                >
                  <Text style={{ color: theme.text, fontSize: 13, fontWeight: "800" }}>
                    {option === "bot" ? "🤖  vs Bot" : "👥  vs Human"}
                  </Text>
                </Pressable>
              ))}
            </View>
          </Surface>
        ) : null}

        <Pressable
          accessibilityRole="button"
          onPress={() => setShowInstructions((current) => !current)}
          style={{ paddingVertical: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}
        >
          <Text style={{ color: theme.text, fontSize: 14, fontWeight: "800" }}>How to play</Text>
          <Text style={{ color: theme.accent, fontSize: 18 }}>{showInstructions ? "−" : "+"}</Text>
        </Pressable>
        {showInstructions ? (
          <Surface style={{ gap: 10 }}>
            {game.instructions.map((instruction, index) => (
              <View key={instruction} style={{ flexDirection: "row", gap: 10 }}>
                <Text style={{ color: theme.accent, fontWeight: "900" }}>{`0${index + 1}`}</Text>
                <Text style={{ flex: 1, color: theme.muted, fontSize: 13, lineHeight: 20 }}>{instruction}</Text>
              </View>
            ))}
          </Surface>
        ) : null}
        <ActionButton
          title="Let's play  →"
          onPress={() => {
            const params = { difficulty: levels[difficulty].toLowerCase(), mode };
            if (game.route) {
              router.push({ pathname: game.route, params });
            } else {
              router.push({ pathname: "/games/[id]", params: { id: game.id, ...params } });
            }
          }}
        />
        <Text style={{ color: theme.muted, textAlign: "center", fontSize: 10 }}>
          A small game can make a big difference to your break.
        </Text>
      </View>
    </Page>
  );
}