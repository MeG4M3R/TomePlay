import { Text, View } from "react-native";
import { router } from "expo-router";
import { games } from "@/constants/games";
import { useApp } from "@/context/AppContext";
import { ActionButton, Eyebrow, GameCard, Page, Surface, TopBar } from "@/components/ui";

export default function SavedGamesScreen() {
  const { theme, favorites } = useApp();
  const savedGames = games.filter((game) => favorites.includes(game.id));

  return (
    <Page scroll>
      <TopBar title="Saved games" eyebrow="Your personal lineup" />
      <View style={{ paddingHorizontal: 20, paddingBottom: 26, gap: 20 }}>
        <Surface style={{ gap: 8, backgroundColor: theme.accentSoft, borderColor: theme.accent + "55" }}>
          <Eyebrow>For another little break</Eyebrow>
          <Text style={{ color: theme.text, fontSize: 15, lineHeight: 22 }}>
            Keep the games you love close by. Tap the heart on any game to add it here.
          </Text>
        </Surface>
        {savedGames.length > 0 ? (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 11 }}>
            {savedGames.map((game) => <GameCard key={game.id} game={game} />)}
          </View>
        ) : (
          <Surface style={{ alignItems: "center", paddingVertical: 36, gap: 12 }}>
            <Text style={{ fontSize: 34 }}>♡</Text>
            <Text style={{ color: theme.text, fontSize: 17, fontWeight: "900" }}>Nothing saved yet</Text>
            <Text style={{ color: theme.muted, fontSize: 13, textAlign: "center", lineHeight: 20 }}>
              Browse the collection and save a game to build your lineup.
            </Text>
            <ActionButton title="Explore games" onPress={() => router.push("/(tabs)")} style={{ marginTop: 6 }} />
          </Surface>
        )}
      </View>
    </Page>
  );
}