
import { Text, View } from "react-native";
import { useApp } from "@/context/AppContext";
import {
  Eyebrow,
  Page,
  Surface,
  TopBar,
} from "@/components/ui";

export default function RanksScreen() {
  const { theme, profile, stats } = useApp();

  const winRate =
    stats.gamesPlayed === 0
      ? 0
      : Math.round(
          (stats.wins / stats.gamesPlayed) * 100
        );

  const hours = Math.floor(stats.playMinutes / 60);
  const minutes = stats.playMinutes % 60;

  const results = [
    {
      label: "GAMES PLAYED",
      value: String(stats.gamesPlayed),
    },
    {
      label: "GAMES WON",
      value: String(stats.wins),
    },
    {
      label: "WIN RATE",
      value: `${winRate}%`,
    },
    {
      label: "WIN STREAK",
      value: String(stats.streak),
    },
    {
      label: "BEST SCORE",
      value: stats.bestScore.toLocaleString(),
    },
    {
      label: "ESTIMATED PLAY TIME",
      value: `${hours}h ${minutes}m`,
    },
  ];

  return (
    <Page scroll>
      <TopBar
        title="Ranks"
        eyebrow="Your game results"
      />

      <View
        style={{
          paddingHorizontal: 20,
          paddingBottom: 28,
          gap: 17,
        }}
      >
        <Surface style={{ gap: 14 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
            }}
          >
            <View
              style={{
                width: 56,
                height: 56,
                borderRadius: 18,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: theme.accentSoft,
              }}
            >
              <Text style={{ fontSize: 28 }}>
                {profile.avatar}
              </Text>
            </View>

            <View style={{ flex: 1 }}>
              <Eyebrow>Your player card</Eyebrow>

              <Text
                style={{
                  color: theme.text,
                  fontSize: 20,
                  fontWeight: "900",
                  marginTop: 5,
                }}
              >
                {profile.username}
              </Text>

              <Text
                style={{
                  color: theme.muted,
                  fontSize: 12,
                  marginTop: 4,
                }}
              >
                Local game statistics
              </Text>
            </View>
          </View>

          <View
            style={{
              backgroundColor: theme.accentSoft,
              borderRadius: 16,
              padding: 18,
              gap: 8,
            }}
          >
            <Eyebrow>Personal best</Eyebrow>

            <Text
              style={{
                color: theme.text,
                fontSize: 36,
                fontWeight: "900",
              }}
            >
              {stats.bestScore.toLocaleString()}
            </Text>

            <Text
              style={{
                color: theme.muted,
                fontSize: 12,
              }}
            >
              Highest score recorded on this device
            </Text>
          </View>
        </Surface>

        <Surface style={{ gap: 15 }}>
          <View style={{ gap: 5 }}>
            <Eyebrow>Your performance</Eyebrow>

            <Text
              style={{
                color: theme.text,
                fontSize: 19,
                fontWeight: "900",
              }}
            >
              Game Statistics
            </Text>
          </View>

          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 10,
            }}
          >
            {results.map((item) => (
              <View
                key={item.label}
                style={{
                  width: "48%",
                  borderRadius: 15,
                  padding: 14,
                  backgroundColor: theme.surfaceRaised,
                  gap: 7,
                }}
              >
                <Text
                  style={{
                    color: theme.muted,
                    fontSize: 10,
                    fontWeight: "800",
                  }}
                >
                  {item.label}
                </Text>

                <Text
                  style={{
                    color: theme.text,
                    fontSize: 21,
                    fontWeight: "900",
                  }}
                >
                  {item.value}
                </Text>
              </View>
            ))}
          </View>
        </Surface>

        <Surface style={{ gap: 12 }}>
          <Eyebrow>Online leaderboard</Eyebrow>

          <Text
            style={{
              color: theme.text,
              fontSize: 18,
              fontWeight: "900",
            }}
          >
            Coming Soon
          </Text>

          <Text
            style={{
              color: theme.muted,
              fontSize: 13,
              lineHeight: 21,
            }}
          >
            Online rankings will be available when
            player results are connected to Supabase.
          </Text>
        </Surface>

        {stats.gamesPlayed === 0 ? (
          <Text
            style={{
              color: theme.muted,
              fontSize: 12,
              textAlign: "center",
            }}
          >
            Play your first game to record your results.
          </Text>
        ) : null}
      </View>
    </Page>
  );
}
