import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useApp } from "@/context/AppContext";
import { Eyebrow, Page, Surface, TopBar } from "@/components/ui";

type Mark = "X" | "O" | null;
type Board = Mark[];
type Result = "X" | "O" | "draw" | null;

const wins = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function getResult(board: Board): Result {
  for (const [a, b, c] of wins) {
    if (board[a] && board[a] === board[b] && board[b] === board[c]) {
      return board[a];
    }
  }
  return board.every(Boolean) ? "draw" : null;
}

export default function TicTacToeScreen() {
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const { theme, stats, recordGame } = useApp();
  const [board, setBoard] = useState<Board>(Array(9).fill(null));
  const [turn, setTurn] = useState<"X" | "O">("X");
  const isBot = mode !== "human";

  const endRound = (result: Exclude<Result, null>) => {
    const won = result === "X";
    const score = won ? 900 : result === "draw" ? 350 : 100;
    recordGame(score, won, 2);
    router.replace({
      pathname: "/game/game-over",
      params: {
        id: "tic-tac-toe",
        outcome: won ? "win" : result === "draw" ? "draw" : "loss",
        score: String(score),
        duration: "2",
        highScore: String(score > stats.bestScore),
      },
    });
  };

  const takeTurn = (index: number) => {
    if (board[index] || turn !== "X") return;
    const afterPlayer: Board = [...board];
    afterPlayer[index] = "X";
    const playerResult = getResult(afterPlayer);
    if (playerResult) {
      setBoard(afterPlayer);
      endRound(playerResult);
      return;
    }

    if (isBot) {
      const empty = afterPlayer.flatMap((cell, cellIndex) => cell ? [] : [cellIndex]);
      const botIndex = empty.includes(4) ? 4 : empty[0];
      const afterBot: Board = [...afterPlayer];
      afterBot[botIndex] = "O";
      setBoard(afterBot);
      const botResult = getResult(afterBot);
      if (botResult) {
        endRound(botResult);
      } else {
        setTurn("X");
      }
    } else {
      setBoard(afterPlayer);
      setTurn("O");
    }
  };

  const takeHumanTurn = (index: number) => {
    if (isBot || board[index] || turn !== "O") return;
    const next: Board = [...board];
    next[index] = "O";
    setBoard(next);
    const result = getResult(next);
    if (result) {
      endRound(result);
    } else {
      setTurn("X");
    }
  };

  return (
    <Page scroll>
      <TopBar title="Tic Tac Toe" eyebrow={isBot ? "A quick match vs bot" : "Pass & play"} back />
      <View style={{ paddingHorizontal: 20, paddingBottom: 24, gap: 18 }}>
        <Surface style={{ gap: 8 }}>
          <Eyebrow>{isBot ? "You're X · Bot is O" : "Two players · one board"}</Eyebrow>
          <Text style={{ color: theme.text, fontSize: 21, fontWeight: "900" }}>
            {isBot ? "Your move." : `${turn === "X" ? "Player X" : "Player O"}'s move.`}
          </Text>
          <Text style={{ color: theme.muted, fontSize: 13 }}>
            {isBot ? "Line up three marks to take the round." : "Take turns and get three in a row."}
          </Text>
        </Surface>

        <View
          style={{
            width: "100%",
            aspectRatio: 1,
            maxWidth: 420,
            alignSelf: "center",
            padding: 10,
            gap: 9,
            borderRadius: 24,
            backgroundColor: theme.surface,
            borderColor: theme.border,
            borderWidth: 1,
          }}
        >
          {[0, 1, 2].map((row) => (
            <View key={row} style={{ flex: 1, flexDirection: "row", gap: 9 }}>
              {[0, 1, 2].map((column) => {
                const index = row * 3 + column;
                const mark = board[index];
                return (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Square ${index + 1}${mark ? `, ${mark}` : ""}`}
                    key={column}
                    onPress={() => turn === "X" ? takeTurn(index) : takeHumanTurn(index)}
                    style={{
                      flex: 1,
                      borderRadius: 17,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: theme.surfaceRaised,
                    }}
                  >
                    <Text style={{ color: mark === "X" ? theme.accent : theme.green, fontSize: 44, fontWeight: "900" }}>
                      {mark ?? ""}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ))}
        </View>

        <View style={{ flexDirection: "row", gap: 10 }}>
          {[
            { label: "ROUNDS PLAYED", value: String(stats.gamesPlayed) },
            { label: "WIN RATE", value: `${Math.round((stats.wins / Math.max(stats.gamesPlayed, 1)) * 100)}%` },
          ].map((item) => (
            <Surface key={item.label} style={{ flex: 1, padding: 13 }}>
              <Text style={{ color: theme.muted, fontSize: 9, fontWeight: "800" }}>{item.label}</Text>
              <Text style={{ color: theme.text, fontSize: 20, fontWeight: "900", marginTop: 6 }}>{item.value}</Text>
            </Surface>
          ))}
        </View>
        <Text style={{ color: theme.muted, fontSize: 11, textAlign: "center" }}>
          Tap an empty square to place your mark. Three in a row wins.
        </Text>
      </View>
    </Page>
  );
}