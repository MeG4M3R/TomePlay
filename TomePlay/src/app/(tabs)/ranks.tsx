import { useApp } from "@/context/AppContext";
import { Text, View } from "react-native";

import { Eyebrow, GameLogo, Page, Surface, TopBar } from "@/components/ui";

export default function RanksScreen() {
  const { theme, profile, stats, gameStats } = useApp();

  function winRate(wins: number, played: number) {
    if (played === 0) {
      return 0;
    }

    return Math.round((wins / played) * 100);
  }

  const titles: Record<string, string> = {
    racing: "Racing",
    "tic-tac-toe": "Tic-tac-toe",
    quiz: "Quiz",
  };

  const playedGames = gameStats.filter((game) => game.stats.gamesPlayed > 0);

  const strongest = [...playedGames].sort(
    (a, b) =>
      b.stats.wins / b.stats.gamesPlayed - a.stats.wins / a.stats.gamesPlayed ||
      b.stats.gamesPlayed - a.stats.gamesPlayed,
  )[0];

  const summary = [
    {
      label: "Games played",
      value: stats.gamesPlayed,
    },
    {
      label: "Win rate",
      value: `${winRate(stats.wins, stats.gamesPlayed)}%`,
    },
    {
      label: "Wins",
      value: stats.wins,
    },
    {
      label: "Play time",
      value: `${stats.playMinutes} min`,
    },
    {
      label: "Losses",
      value: stats.losses,
    },
    {
      label: "Draws",
      value: stats.draws,
    },
  ];

  return (
    <Page scroll>
      <TopBar
        title="Game Statistics"
        eyebrow={`${profile.username}'s performance`}
      />

      <View
        style={{
          paddingHorizontal: 20,
          paddingBottom: 28,
          gap: 16,
        }}
      >
        <Surface style={{ gap: 12 }}>
          <Eyebrow>Overall performance</Eyebrow>

          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 10,
            }}
          >
            {summary.map((item) => (
              <View
                key={item.label}
                style={{
                  width: "48%",
                  padding: 12,
                  borderRadius: 12,
                  backgroundColor: theme.surfaceRaised,
                }}
              >
                <Text
                  style={{
                    color: theme.muted,
                    fontSize: 12,
                  }}
                >
                  {item.label}
                </Text>

                <Text
                  style={{
                    color: theme.text,
                    fontSize: 21,
                    fontWeight: "800",
                  }}
                >
                  {item.value}
                </Text>
              </View>
            ))}
          </View>
        </Surface>

        <Surface
          style={{
            gap: 8,
            backgroundColor: theme.accentSoft,
          }}
        >
          <Eyebrow>Strongest game by win rate</Eyebrow>

          <Text
            style={{
              color: theme.text,
              fontSize: 23,
              fontWeight: "800",
            }}
          >
            {strongest ? titles[strongest.id] : "No games played yet"}
          </Text>

          {strongest && (
            <Text style={{ color: theme.text }}>
              {winRate(strongest.stats.wins, strongest.stats.gamesPlayed)}% win
              rate
            </Text>
          )}
        </Surface>

        {gameStats.map((game) => {
          const s = game.stats;

          const rate = winRate(s.wins, s.gamesPlayed);

          const details = [
            {
              label: "Personal best",
              value: s.bestScore.toLocaleString(),
            },
            {
              label: "Games played",
              value: s.gamesPlayed,
            },
            {
              label: "Wins / losses / draws",
              value: `${s.wins} / ${s.losses} / ${s.draws}`,
            },
            {
              label: "Win rate",
              value: `${rate}%`,
            },
            {
              label: "Current win streak",
              value: s.streak,
            },
          ];

          return (
            <Surface key={game.id} style={{ gap: 10 }}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <GameLogo gameId={game.id} size={40} />

                <Text
                  style={{
                    color: theme.text,
                    fontSize: 19,
                    fontWeight: "800",
                  }}
                >
                  {titles[game.id] ?? game.id}
                </Text>
              </View>

              {details.map((item) => (
                <View
                  key={item.label}
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                  }}
                >
                  <Text style={{ color: theme.muted }}>{item.label}</Text>

                  <Text
                    style={{
                      color: theme.text,
                      fontWeight: "700",
                    }}
                  >
                    {item.value}
                  </Text>
                </View>
              ))}

              <View
                style={{
                  height: 7,
                  borderRadius: 5,
                  backgroundColor: theme.surfaceRaised,
                  overflow: "hidden",
                }}
              >
                <View
                  style={{
                    height: 7,
                    width: `${rate}%`,
                    backgroundColor: theme.accent,
                  }}
                />
              </View>
            </Surface>
          );
        })}

        <Text
          style={{
            color: theme.muted,
            textAlign: "center",
            fontSize: 12,
          }}
        >
          Statistics are based on your saved game results.
        </Text>
      </View>
    </Page>
  );
}
