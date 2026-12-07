
import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { useApp } from "@/context/AppContext";
import { supabase } from "@/services/auth";
import { getGameResults } from "@/services/database";
import {
  ActionButton,
  Eyebrow,
  Page,
  Surface,
  TopBar,
} from "@/components/ui";

type GameResult = {
  game_name: string;
  score: number;
  won: boolean;
};

const games = [
  { id: "quiz", name: "Quiz" },
  { id: "tic-tac-toe", name: "Tic Tac Toe" },
  { id: "racing", name: "Racing" },
];

export default function StatsScreen() {
  const { theme } = useApp();

  const [records, setRecords] = useState<GameResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshCount, setRefreshCount] = useState(0);

  useEffect(() => {
    let active = true;

    const loadStats = async () => {
      setLoading(true);
      setError("");

      try {
        if (!supabase) {
          throw new Error("Supabase is not configured.");
        }

        const { data, error: authError } =
          await supabase.auth.getUser();

        if (authError || !data.user) {
          throw new Error(
            "Sign in to view your saved game stats."
          );
        }

        const { data: results, error: dbError } =
          await getGameResults(data.user.id);

        if (dbError) {
          throw dbError;
        }

        if (active) {
          setRecords((results ?? []) as GameResult[]);
        }
      } catch (problem) {
        if (active) {
          setRecords([]);
          setError(
            problem instanceof Error
              ? problem.message
              : "Failed to load game stats."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadStats();

    return () => {
      active = false;
    };
  }, [refreshCount]);

  return (
    <Page scroll>
      <TopBar
        title="Stats"
        eyebrow="Your game performance"
      />

      <View
        style={{
          paddingHorizontal: 20,
          paddingBottom: 28,
          gap: 16,
        }}
      >
        <Surface style={{ gap: 8 }}>
          <Eyebrow>My Game Statistics</Eyebrow>

          <Text
            style={{
              color: theme.text,
              fontSize: 19,
              fontWeight: "900",
            }}
          >
            Your Personal Records
          </Text>

          <Text
            style={{
              color: theme.muted,
              fontSize: 13,
              lineHeight: 20,
            }}
          >
            Your saved scores from Supabase,
            organized by game.
          </Text>
        </Surface>

        {loading ? (
          <Surface>
            <Text style={{ color: theme.muted }}>
              Loading your game stats...
            </Text>
          </Surface>
        ) : error ? (
          <Surface>
            <Text style={{ color: theme.danger }}>
              {error}
            </Text>
          </Surface>
        ) : (
          games.map((game) => {
            const gameRecords = records.filter(
              (record) => record.game_name === game.id
            );

            const played = gameRecords.length;

            const wins = gameRecords.filter(
              (record) => record.won
            ).length;

            const notWon = played - wins;

            const bestScore =
              played === 0
                ? 0
                : Math.max(
                    ...gameRecords.map(
                      (record) => record.score
                    )
                  );

            const winRate =
              played === 0
                ? 0
                : Math.round((wins / played) * 100);

            const stats = [
              {
                label: "GAMES PLAYED",
                value: String(played),
              },
              {
                label: "WINS",
                value: String(wins),
              },
              {
                label:
                  game.id === "tic-tac-toe"
                    ? "LOSSES / DRAWS"
                    : "LOSSES",
                value: String(notWon),
              },
              {
                label: "WIN RATE",
                value: `${winRate}%`,
              },
            ];

            return (
              <Surface
                key={game.id}
                style={{ gap: 15 }}
              >
                <View style={{ gap: 5 }}>
                  <Eyebrow>Game Statistics</Eyebrow>

                  <Text
                    style={{
                      color: theme.text,
                      fontSize: 21,
                      fontWeight: "900",
                    }}
                  >
                    {game.name}
                  </Text>
                </View>

                <View
                  style={{
                    backgroundColor: theme.accentSoft,
                    borderRadius: 16,
                    padding: 16,
                    gap: 6,
                  }}
                >
                  <Eyebrow>Personal Best</Eyebrow>

                  <Text
                    style={{
                      color: theme.text,
                      fontSize: 32,
                      fontWeight: "900",
                    }}
                  >
                    {bestScore.toLocaleString()}
                  </Text>
                </View>

                <View
                  style={{
                    flexDirection: "row",
                    flexWrap: "wrap",
                    gap: 10,
                  }}
                >
                  {stats.map((item) => (
                    <View
                      key={item.label}
                      style={{
                        width: "48%",
                        backgroundColor:
                          theme.surfaceRaised,
                        padding: 14,
                        borderRadius: 14,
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
                          fontSize: 22,
                          fontWeight: "900",
                        }}
                      >
                        {item.value}
                      </Text>
                    </View>
                  ))}
                </View>

                {played === 0 ? (
                  <Text
                    style={{
                      color: theme.muted,
                      fontSize: 12,
                      textAlign: "center",
                    }}
                  >
                    No saved results for this game yet.
                  </Text>
                ) : null}
              </Surface>
            );
          })
        )}

        <ActionButton
          title="Refresh Stats"
          kind="secondary"
          onPress={() =>
            setRefreshCount((count) => count + 1)
          }
        />
      </View>
    </Page>
  );
}
