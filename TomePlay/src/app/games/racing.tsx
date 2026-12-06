import { useCallback, useEffect, useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import { useApp } from "@/context/AppContext";
import { ActionButton, Eyebrow, Page, Surface, TopBar } from "@/components/ui";

export default function RacingScreen() {
  const { theme, stats, recordGame } = useApp();
  const [started, setStarted] = useState(false);
  const [distance, setDistance] = useState(0);
  const [timeLeft, setTimeLeft] = useState(12);
  const hasFinished = useRef(false);

  const finish = useCallback((finalDistance: number) => {
    if (hasFinished.current) return;
    hasFinished.current = true;
    const score = Math.round(finalDistance * 18);
    const won = finalDistance >= 100;
    recordGame(score, won, 1);
    router.replace({
      pathname: "/game/game-over",
      params: {
        id: "racing",
        outcome: won ? "win" : "loss",
        score: String(score),
        duration: "1",
        highScore: String(score > stats.bestScore),
      },
    });
  }, [recordGame, stats.bestScore]);

  useEffect(() => {
    if (!started) return;
    const timer = setInterval(() => {
      setTimeLeft((remaining) => Math.max(remaining - 1, 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [started]);

  useEffect(() => {
    if (started && timeLeft === 0) finish(distance);
  }, [distance, finish, started, timeLeft]);

  const accelerate = () => {
    const nextDistance = Math.min(distance + 13, 100);
    setDistance(nextDistance);
    if (nextDistance >= 100) finish(nextDistance);
  };

  return (
    <Page scroll>
      <TopBar title="Pocket Racing" eyebrow="A tiny track, a big finish" back />
      <View style={{ paddingHorizontal: 20, paddingBottom: 28, gap: 18 }}>
        <View
          style={{
            height: 235,
            borderRadius: 23,
            backgroundColor: theme.surface,
            borderWidth: 1,
            borderColor: theme.border,
            overflow: "hidden",
            justifyContent: "center",
            padding: 20,
            gap: 18,
          }}
        >
          <View style={{ position: "absolute", top: 0, bottom: 0, left: "50%", width: 2, backgroundColor: theme.border }} />
          <View style={{ height: 1, backgroundColor: theme.border }} />
          <View style={{ height: 1, backgroundColor: theme.border }} />
          <View style={{ height: 1, backgroundColor: theme.border }} />
          <View
            style={{
              position: "absolute",
              left: `${Math.min(14 + distance * 0.69, 82)}%`,
              top: 88,
              width: 48,
              height: 38,
              borderRadius: 12,
              backgroundColor: theme.accent,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ fontSize: 23 }}>🏎️</Text>
          </View>
          <View style={{ position: "absolute", right: 16, top: 15, bottom: 15, width: 5, backgroundColor: theme.accent, borderRadius: 5 }} />
          <Text style={{ position: "absolute", bottom: 14, left: 18, color: theme.muted, fontSize: 9, letterSpacing: 1 }}>START</Text>
          <Text style={{ position: "absolute", bottom: 14, right: 26, color: theme.accent, fontSize: 9, letterSpacing: 1 }}>FINISH</Text>
        </View>

        <Surface style={{ gap: 13 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <View>
              <Eyebrow>{started ? "Final stretch" : "Ready when you are"}</Eyebrow>
              <Text style={{ color: theme.text, fontSize: 20, fontWeight: "900", marginTop: 4 }}>
                {started ? "Keep that speed up!" : "Beat the clock."}
              </Text>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={{ color: theme.accent, fontSize: 20, fontWeight: "900" }}>{distance}%</Text>
              {started ? <Text style={{ color: theme.muted, fontSize: 10, marginTop: 2 }}>{timeLeft}s left</Text> : null}
            </View>
          </View>
          <View style={{ height: 9, borderRadius: 9, backgroundColor: theme.surfaceRaised, overflow: "hidden" }}>
            <View style={{ width: `${distance}%`, height: "100%", borderRadius: 9, backgroundColor: theme.accent }} />
          </View>
          <Text style={{ color: theme.muted, fontSize: 12, lineHeight: 19 }}>
            {started ? "Tap as fast as you can to make it to the finish." : "Get ready to tap the gas. Make it to 100% to win."}
          </Text>
        </Surface>

        {!started ? (
          <ActionButton title="Start your engine  →" onPress={() => setStarted(true)} />
        ) : (
          <Pressable
            accessibilityRole="button"
            onPress={accelerate}
            style={({ pressed }) => ({
              height: 138,
              borderRadius: 24,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: pressed ? theme.accentSoft : theme.accent,
              transform: [{ scale: pressed ? 0.98 : 1 }],
            })}
          >
            <Text style={{ color: "#FFFFFF", fontSize: 23, fontWeight: "900" }}>TAP TO ACCELERATE</Text>
            <Text style={{ color: "#FFFFFF", opacity: 0.85, fontSize: 12, marginTop: 7 }}>One tap. More speed.</Text>
          </Pressable>
        )}
        <Surface style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <View>
            <Eyebrow>Personal best</Eyebrow>
            <Text style={{ color: theme.text, fontSize: 17, fontWeight: "900", marginTop: 4 }}>{stats.bestScore.toLocaleString()} pts</Text>
          </View>
          <Text style={{ fontSize: 28 }}>🏁</Text>
        </Surface>
        <Text style={{ color: theme.muted, fontSize: 11, textAlign: "center" }}>
          Tap the accelerator until the distance bar reaches the finish.
        </Text>
      </View>
    </Page>
  );
}