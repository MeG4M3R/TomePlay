import { Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { getGame } from "@/constants/games";
import { useApp } from "@/context/AppContext";
import { ActionButton, Eyebrow, GameLogo, Page, Surface, TopBar } from "@/components/ui";

export default function PlaceholderGameScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const game = getGame(id);
  const { theme } = useApp();

  return (
    <Page scroll>
      <TopBar title={game?.title ?? "Coming soon"} eyebrow="A new game is on its way" back />
      <View style={{ flex: 1, justifyContent: "center", padding: 22, gap: 18 }}>
        <Surface style={{ alignItems: "center", gap: 14, paddingVertical: 30 }}>
          <View style={{ width: 76, height: 76, borderRadius: 25, backgroundColor: theme.accentSoft, alignItems: "center", justifyContent: "center" }}>
            {game ? <GameLogo gameId={game.id} size={58} /> : <Text style={{ color: theme.accent, fontSize: 34, fontWeight: "900" }}>✦</Text>}
          </View>
          <Eyebrow>Still getting the pieces in place</Eyebrow>
          <Text style={{ color: theme.text, fontSize: 23, fontWeight: "900", textAlign: "center" }}>
            {game?.title ?? "This game"} is coming soon.
          </Text>
          <Text style={{ color: theme.muted, fontSize: 14, lineHeight: 22, textAlign: "center" }}>
            The game page is ready for its next update. In the meantime, try one of the playable games.
          </Text>
          <ActionButton title="Back to game details" kind="secondary" onPress={() => router.replace(`/game/${id}`)} style={{ width: "100%" }} />
          <ActionButton title="Browse all games" kind="quiet" onPress={() => router.replace("/(tabs)")} />
        </Surface>
      </View>
    </Page>
  );
}
