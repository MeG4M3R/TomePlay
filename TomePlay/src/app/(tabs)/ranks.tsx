import { Text, View } from "react-native";
import { useApp } from "@/context/AppContext";
import { Eyebrow, Page, Surface, TopBar } from "@/components/ui";

const leaderboard = [
  { name: "NovaFox", score: "8,420", avatar: "🦊", label: "01" },
  { name: "pixelmoth", score: "7,980", avatar: "🦋", label: "02" },
  { name: "MisoSoup", score: "7,440", avatar: "🐱", label: "03" },
  { name: "arcade_ace", score: "6,210", avatar: "🕹️", label: "04" },
  { name: "little comet", score: "5,860", avatar: "☄️", label: "05" },
];

export default function RanksScreen() {
  const { theme, profile, stats } = useApp();
  const winRate = Math.round((stats.wins / Math.max(stats.gamesPlayed, 1)) * 100);
  return (
    <Page scroll>
      <TopBar title="Leaderboard" eyebrow="This week's top players" />
      <View style={{ flex: 1, paddingHorizontal: 20, paddingBottom: 20, gap: 17 }}>
        <Surface style={{ flex: 1, gap: 14 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <View>
              <Eyebrow>Weekly all-rounder</Eyebrow>
              <Text style={{ color: theme.muted, fontSize: 12, marginTop: 4 }}>Resets in 2d 14h</Text>
            </View>
            <View style={{ borderRadius: 12, paddingHorizontal: 10, paddingVertical: 7, backgroundColor: theme.accentSoft }}>
              <Text style={{ color: theme.accent, fontSize: 11, fontWeight: "900" }}>TOP PLAYERS</Text>
            </View>
          </View>
          {leaderboard.map((player, index) => (
            <View
              key={player.name}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                padding: 11,
                borderRadius: 16,
                backgroundColor: index === 0 ? theme.accentSoft : theme.surfaceRaised,
                borderWidth: 1,
                borderColor: index === 0 ? theme.accent + "44" : "transparent",
              }}
            >
              <Text style={{ width: 23, color: index === 0 ? theme.gold : theme.muted, fontWeight: "900" }}>
                {player.label}
              </Text>
              <Text style={{ fontSize: 23 }}>{player.avatar}</Text>
              <Text style={{ flex: 1, color: theme.text, fontWeight: "800", fontSize: 13 }}>{player.name}</Text>
              <Text style={{ color: theme.text, fontWeight: "900", fontSize: 13 }}>{player.score}</Text>
              <Text style={{ color: theme.muted, fontSize: 10 }}>pts</Text>
            </View>
          ))}
          <View style={{ marginTop: "auto", paddingTop: 4 }}>
            <Text style={{ color: theme.muted, fontSize: 12, textAlign: "center" }}>
              Your next win gets you one spot closer.
            </Text>
          </View>
        </Surface>

        <Surface style={{ gap: 14, borderColor: theme.accent + "55" }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
              <Text style={{ fontSize: 23 }}>{profile.avatar}</Text>
              <View>
                <Text style={{ color: theme.text, fontWeight: "800" }}>{profile.username}</Text>
                <Text style={{ color: theme.muted, fontSize: 11 }}>Your season so far</Text>
              </View>
            </View>
            <Text style={{ color: theme.accent, fontSize: 15, fontWeight: "900" }}>#148</Text>
          </View>
          <View style={{ flexDirection: "row", gap: 10 }}>
            {[
              { label: "POINTS", value: stats.bestScore.toLocaleString() },
              { label: "WIN RATE", value: `${winRate}%` },
              { label: "STREAK", value: `${stats.streak} 🔥` },
            ].map((item) => (
              <View key={item.label} style={{ flex: 1, padding: 11, borderRadius: 14, backgroundColor: theme.surfaceRaised }}>
                <Text style={{ color: theme.muted, fontSize: 9, fontWeight: "800", letterSpacing: 0.8 }}>{item.label}</Text>
                <Text style={{ color: theme.text, fontSize: 15, fontWeight: "900", marginTop: 6 }}>{item.value}</Text>
              </View>
            ))}
          </View>
        </Surface>
      </View>
    </Page>
  );
}