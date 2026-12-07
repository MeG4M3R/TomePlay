import { useApp } from "@/context/AppContext";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { AppTheme } from "../../constants/theme";

const finishLine = 1000;
const playerSpeed = 10;
const updateSpeed = 150;
const carNames = ["YOU", "CPU 1", "CPU 2", "CPU 3"];
const speedRanges = {
  easy: { min: 4, max: 15 },
  medium: { min: 8, max: 20 },
  hard: { min: 14, max: 26 },
};
export default function RacingScreen() {
  const insets = useSafeAreaInsets();
  const { gameStats, recordGame, theme, darkMode } = useApp();
  const styles = createStyles(theme);
  const carColors = [theme.accent, "#E85858", "#E7B83E", "#478BD1"];

  const { difficulty } = useLocalSearchParams<{
    difficulty?: string;
  }>();

  function randomSpeed(min: number, max: number) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  const bestScore =
    gameStats.find((game) => game.id === "racing")?.stats.bestScore ?? 0;

  const level =
    difficulty === "easy" || difficulty === "hard" ? difficulty : "medium";

  const [started, setStarted] = useState(false);

  const [positions, setPositions] = useState([0, 0, 0, 0]);

  const hasFinished = useRef(false);
  const startTime = useRef(0);

  const progress = Math.floor((positions[0] / finishLine) * 100);

  // Logic to move computer cars
  useEffect(() => {
    if (!started) return;

    const range = speedRanges[level];

    const timer = setInterval(() => {
      if (hasFinished.current) return;

      const speeds = [
        0,
        randomSpeed(range.min, range.max),
        randomSpeed(range.min, range.max),
        randomSpeed(range.min, range.max),
      ];

      setPositions((current) => {
        if (current.some((position) => position >= finishLine)) {
          return current;
        }

        return current.map((position, index) =>
          Math.min(position + speeds[index], finishLine),
        );
      });
    }, updateSpeed);

    return () => clearInterval(timer);
  }, [started, level]);

  // Check whether a car has reached the finish
  useEffect(() => {
    if (!started || hasFinished.current) return;

    const winner = positions.findIndex((position) => position >= finishLine);

    if (winner === -1) return;
    hasFinished.current = true;

    let won = false;

    if (winner === 0) {
      won = true;
    }
    const score = Math.round(progress * 18);
    const duration = Math.max(
      1,
      Math.ceil((Date.now() - startTime.current) / 60000),
    );

    recordGame(score, won ? "win" : "loss", duration, "racing", level, "bot");

    router.replace({
      pathname: "/game/game-over",
      params: {
        id: "racing",
        outcome: won ? "win" : "loss",
        score: String(score),
        duration: String(duration),
        highScore: String(score > bestScore),
        difficulty: level,
      },
    });
  }, [positions, started, progress, level, recordGame, bestScore]);

  function startRace() {
    startTime.current = Date.now();
    setStarted(true);
  }

  // Move players car when button pressed
  function accelerate() {
    if (!started || hasFinished.current) return;

    setPositions((current) => {
      if (current.some((position) => position >= finishLine)) {
        return current;
      }

      return current.map((position, index) =>
        index === 0 ? Math.min(position + playerSpeed, finishLine) : position,
      );
    });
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
        <Pressable onPress={() => router.back()}>
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>

        <Text style={styles.title}>Racing</Text>
        <Text style={styles.subtitle}>Difficulty: {level}</Text>

        <Text style={styles.instructions}>
          {started
            ? "Race in progress!"
            : "Be the first to reach the finish line."}
        </Text>

        <View style={styles.track}>
          {positions.map((position, index) => (
            <View key={index} style={styles.lane}>
              <Text style={styles.carName}>{carNames[index]}</Text>

              <View style={styles.road}>
                <View style={styles.movementArea}>
                  <View
                    style={[
                      styles.car,
                      {
                        left: `${(position / finishLine) * 100}%`,
                        backgroundColor: carColors[index],
                      },
                    ]}
                  >
                    <Text style={styles.carIcon}>🏎️</Text>
                  </View>
                </View>

                <View style={styles.finishLine} />
              </View>
            </View>
          ))}
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Start</Text>
          <Text style={styles.label}>Finish 🏁</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Your progress</Text>
          <Text style={styles.label}>{progress}%</Text>
        </View>

        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>

        <Pressable
          style={styles.button}
          onPress={started ? accelerate : startRace}
        >
          <Text style={styles.buttonText}>
            {started ? "Accelerate" : "Start race"}
          </Text>
        </Pressable>

        <Text style={styles.hint}>Tap as fast as you can!</Text>

        <View style={styles.personalBest}>
          <Text style={styles.label}>Personal best</Text>
          <Text style={styles.label}>{bestScore.toLocaleString()} pts</Text>
        </View>
      </ScrollView>
    </View>
  );
}
const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: theme.background,
    },
    content: {
      padding: 20,
      gap: 12,
    },
    back: {
      color: theme.accent,
      fontSize: 18,
    },
    title: {
      fontSize: 28,
      fontWeight: "bold",
      color: theme.text,
    },
    subtitle: {
      fontSize: 16,
      color: theme.muted,
      textTransform: "capitalize",
    },
    instructions: {
      fontSize: 15,
      color: theme.text,
      marginBottom: 10,
    },
    track: {
      backgroundColor: "#495057",
      borderRadius: 5,
      padding: 8,
    },
    lane: {
      height: 70,
      flexDirection: "row",
      alignItems: "center",
      borderBottomWidth: 1,
      borderColor: "#92999F",
    },
    carName: {
      width: 48,
      fontSize: 11,
      fontWeight: "bold",
      color: "#FFFFFF",
    },
    road: {
      flex: 1,
      height: 50,
      justifyContent: "center",
    },
    movementArea: {
      position: "absolute",
      left: 0,
      right: 36,
      top: 0,
      bottom: 0,
    },
    car: {
      position: "absolute",
      top: 8,
      width: 36,
      height: 34,
      borderRadius: 5,
      justifyContent: "center",
      alignItems: "center",
    },
    carIcon: {
      fontSize: 24,
    },
    finishLine: {
      position: "absolute",
      right: 0,
      top: 0,
      bottom: 0,
      width: 4,
      backgroundColor: "#FFFFFF",
    },
    row: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    label: {
      fontSize: 14,
      color: theme.text,
    },
    progressBar: {
      height: 8,
      backgroundColor: theme.border,
      borderRadius: 4,
      overflow: "hidden",
    },
    progressFill: {
      height: "100%",
      backgroundColor: theme.accent,
    },
    button: {
      backgroundColor: theme.accent,
      paddingVertical: 22,
      borderRadius: 8,
      marginTop: 12,
    },
    buttonText: {
      color: "#FFFFFF",
      fontSize: 20,
      fontWeight: "bold",
      textAlign: "center",
    },
    hint: {
      color: theme.muted,
      textAlign: "center",
      fontSize: 14,
    },
    personalBest: {
      flexDirection: "row",
      justifyContent: "space-between",
      borderTopWidth: 1,
      borderColor: theme.border,
      paddingTop: 16,
      marginTop: 12,
    },
  });
