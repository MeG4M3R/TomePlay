import { Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { getGame } from "@/constants/games";
import { useApp } from "@/context/AppContext";
import { ActionButton, Eyebrow, Page, Surface } from "@/components/ui";

export default function GameOverScreen() {
  const { id, outcome, score, duration, highScore } = useLocalSearchParams<{
    id: string;
    outcome: string;
    score: string;
    duration: string;
    highScore: string;
  }>();
  const { theme } = useApp();
  const game = getGame(id);
  const didWin = outcome === "win";

  return (
    <Page style={{ justifyContent: "center", padding: 22 }}>
      <View style={{ gap: 18 }}>
        <View style={{ alignItems: "center", gap: 10 }}>
          <Text style={{ fontSize: 54 }}>{didWin ? "🏆" : "✨"}</Text>
          <Eyebrow>Round complete</Eyebrow>
          <Text style={{ color: theme.text, fontSize: 31, fontWeight: "900", textAlign: "center" }}>
            {didWin ? "Nice one!" : "Good game!"}
          </Text>
          <Text style={{ color: theme.muted, fontSize: 14, textAlign: "center" }}>
            {game?.title ?? "Your game"} · {didWin ? "You won this round" : outcome === "draw" ? "This round was a draw" : "You lost this round"}
          </Text>
        </View>
        <Surface style={{ gap: 16 }}>
          <View style={{ padding: 11, borderRadius: 13, backgroundColor: highScore === "true" ? theme.accentSoft : theme.surfaceRaised }}>
            <Text style={{ color: highScore === "true" ? theme.accent : theme.muted, textAlign: "center", fontWeight: "900" }}>
              {highScore === "true" ? "✦  NEW PERSONAL BEST  ✦" : "No new personal best this round"}
            </Text>
          </View>
          <View style={{ flexDirection: "row", justifyContent: "space-around" }}>
            {[
              { label: "SCORE", value: Number(score || 0).toLocaleString() },
              { label: "TIME", value: `${duration || "1"} min` },
              { label: "RESULT", value: didWin ? "WIN" : outcome === "draw" ? "DRAW" : "LOSS" },
            ].map((item) => (
              <View key={item.label} style={{ alignItems: "center", gap: 6 }}>
                <Text style={{ color: theme.muted, fontSize: 10, fontWeight: "800", letterSpacing: 1 }}>{item.label}</Text>
                <Text style={{ color: theme.text, fontSize: 18, fontWeight: "900" }}>{item.value}</Text>
              </View>
            ))}
          </View>
          <View style={{ height: 1, backgroundColor: theme.border }} />
          <Text style={{ color: theme.muted, fontSize: 12, textAlign: "center" }}>
            {didWin ? "Keep the streak going — you're on a roll." : "Every round makes the next one better."}
          </Text>
        </Surface>
        <ActionButton
          title="Play again  ↻"
          onPress={() => {
            if (!game) {
              router.replace("/(tabs)");
            } else if (game.route) {
              router.replace(game.route);
            } else {
              router.replace({ pathname: "/games/[id]", params: { id: game.id } });
            }
          }}
        />
        <ActionButton title="Return to main menu" kind="secondary" onPress={() => router.replace("/(tabs)")} />
      </View>
    </Page>
  );
}