import { router, useLocalSearchParams } from "expo-router";
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getGame } from "../../constants/games";
import { useApp } from "../../context/AppContext";
import type { AppTheme } from "../../constants/theme";

const GameOver = () => {
  const insets = useSafeAreaInsets();

  const {
    id,
    outcome,
    score,
    duration,
    highScore,
    difficulty,
    mode,
    correct,
    total,
  } = useLocalSearchParams<{
    id: string;
    outcome: string;
    score: string;
    duration: string;
    highScore: string;
    difficulty?: string;
    mode?: string;
    correct?: string;
    total?: string;
  }>();

  const { gameStats, theme, darkMode } = useApp();
  const styles = createStyles(theme);
  const game = getGame(id);
  const stats = gameStats.find((game) => game.id === id)?.stats;
  const gamesPlayed = stats?.gamesPlayed ?? 0;
  const wins = stats?.wins ?? 0;
  const losses = stats?.losses ?? 0;
  const draws = stats?.draws ?? 0;
  const bestScore = stats?.bestScore ?? 0;

  const winRate =
    gamesPlayed === 0 ? 0 : Math.round((wins / gamesPlayed) * 100);

  const playAgain = () => {
    if (game?.route) {
      router.replace({
        pathname: game.route,
        params: {
          difficulty: difficulty || "medium",
          mode: mode || "bot",
        },
      });
    } else {
      router.replace("/(tabs)");
    }
  };
  const returnToDetails = () => {
    router.back();
  };
  // Getting the emoji to go with the win-loss-draw screen
  let resultIcon = "";

  if (outcome === "win") {
    resultIcon = "🏆";
  } else if (outcome === "draw") {
    resultIcon = "🤝";
  } else {
    resultIcon = "🏁";
  }
  return (
    <View
      style={[
        styles.screen,
        {
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
        },
      ]}
    >
      <StatusBar barStyle={darkMode ? "light-content" : "dark-content"} />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.heading}>
          <Text style={styles.icon}>{resultIcon}</Text>
          <Text style={styles.title}>
            {outcome === "win"
              ? "You won!"
              : outcome === "draw"
                ? "Its a draw!"
                : "You lost!"}
          </Text>
          <Text style={styles.gameName}>{game?.title || "Game Over"}</Text>
          <Text style={styles.subtitle}>
            {id === "tic-tac-toe" && mode === "human"
              ? "Two-player mode"
              : `Difficulty: ${difficulty || "medium"}`}
          </Text>
        </View>

        <View style={styles.scoreBox}>
          <Text style={styles.label}>Final score</Text>
          <Text style={styles.score}>
            {Number(score || 0).toLocaleString()}
          </Text>
          {highScore === "true" && (
            <Text style={styles.personalBest}>New personal best!</Text>
          )}
          {id === "quiz" && (
            <Text style={styles.label}>
              {correct}/{total} correct answers
            </Text>
          )}
        </View>

        <Text style={styles.sectionTitle}>Game statistics</Text>

        <View style={styles.statRow}>
          <Text style={styles.label}>Games played</Text>
          <Text style={styles.value}>{gamesPlayed}</Text>
        </View>

        <View style={styles.statRow}>
          <Text style={styles.label}>Wins</Text>
          <Text style={styles.value}>{wins}</Text>
        </View>

        <View style={styles.statRow}>
          <Text style={styles.label}>Losses</Text>
          <Text style={styles.value}>{losses}</Text>
        </View>

        <View style={styles.statRow}>
          <Text style={styles.label}>Draws</Text>
          <Text style={styles.value}>{draws}</Text>
        </View>

        <View style={styles.statRow}>
          <Text style={styles.label}>Win rate</Text>
          <Text style={styles.value}>{winRate}%</Text>
        </View>

        <View style={styles.statRow}>
          <Text style={styles.label}>Personal best</Text>
          <Text style={styles.value}>{bestScore.toLocaleString()}</Text>
        </View>

        <View style={styles.statRow}>
          <Text style={styles.label}>Time played</Text>
          <Text style={styles.value}>{duration || "1"} min</Text>
        </View>

        <Pressable style={styles.button} onPress={playAgain}>
          <Text style={styles.buttonText}>Play again</Text>
        </Pressable>
        <Pressable style={styles.secondaryButton} onPress={returnToDetails}>
          <Text style={styles.secondaryButtonText}>Return to game details</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
};

export default GameOver;

const createStyles = (theme: AppTheme) => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.background,
  },
  content: {
    padding: 20,
    gap: 12,
  },
  heading: {
    alignItems: "center",
    paddingVertical: 24,
    gap: 8,
  },
  icon: {
    fontSize: 52,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: theme.accent,
  },
  gameName: {
    fontSize: 20,
    color: theme.text,
  },
  subtitle: {
    fontSize: 15,
    color: theme.muted,
    textTransform: "capitalize",
  },
  scoreBox: {
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 8,
    padding: 20,
    alignItems: "center",
    gap: 8,
  },
  score: {
    fontSize: 44,
    fontWeight: "bold",
    color: theme.text,
  },
  personalBest: {
    color: theme.accent,
    fontSize: 16,
    fontWeight: "bold",
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: theme.text,
    marginTop: 14,
  },
  statRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderColor: theme.border,
  },
  label: {
    fontSize: 15,
    color: theme.muted,
  },
  value: {
    fontSize: 16,
    fontWeight: "bold",
    color: theme.text,
  },
  button: {
    backgroundColor: theme.accent,
    padding: 18,
    borderRadius: 8,
    marginTop: 16,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: theme.accent,
    borderRadius: 8,
    padding: 18,
  },
  secondaryButtonText: {
    color: theme.accent,
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
  },
});
