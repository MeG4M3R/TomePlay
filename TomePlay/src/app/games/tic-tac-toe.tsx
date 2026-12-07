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
import { useApp } from "../../context/AppContext";

type BoardCell = "X" | "O" | null;

const winningCombinations = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const getWinningLine = (board: BoardCell[]) => {
  for (const [a, b, c] of winningCombinations) {
    if (board[a] !== null && board[a] === board[b] && board[b] === board[c]) {
      return [a, b, c];
    }
  }

  return [];
};

const getResult = (board: BoardCell[]) => {
  const winningLine = getWinningLine(board);

  if (winningLine.length > 0) {
    return board[winningLine[0]];
  }

  if (!board.includes(null)) {
    return "draw";
  }

  return null;
};

const minimax = (board: BoardCell[], computerTurn: boolean): number => {
  const result = getResult(board);

  if (result === "O") {
    return 1;
  }

  if (result === "X") {
    return -1;
  }

  if (result === "draw") {
    return 0;
  }

  let bestScore = computerTurn ? -2 : 2;

  for (let i = 0; i < board.length; i++) {
    if (board[i] === null) {
      const testBoard = [...board];

      testBoard[i] = computerTurn ? "O" : "X";

      const score = minimax(testBoard, !computerTurn);

      if (computerTurn && score > bestScore) {
        bestScore = score;
      }

      if (!computerTurn && score < bestScore) {
        bestScore = score;
      }
    }
  }

  return bestScore;
};

const getComputerMove = (board: BoardCell[], difficulty: string) => {
  let accuracy = 0.6;

  if (difficulty === "easy") {
    accuracy = 0.2;
  } else if (difficulty === "hard") {
    accuracy = 0.97;
  }

  const moves: { index: number; score: number }[] = [];

  let bestScore = -2;

  // Calculate the score of every available move
  for (let i = 0; i < board.length; i++) {
    if (board[i] === null) {
      const testBoard = [...board];
      testBoard[i] = "O";

      const score = minimax(testBoard, false);

      moves.push({ index: i, score });

      if (score > bestScore) {
        bestScore = score;
      }
    }
  }

  // Separate optimal and non-optimal moves
  const bestMoves = moves.filter((move) => move.score === bestScore);

  const otherMoves = moves.filter((move) => move.score !== bestScore);

  // Decide whether to make an optimal move
  if (Math.random() < accuracy || otherMoves.length === 0) {
    const index = Math.floor(Math.random() * bestMoves.length);

    return bestMoves[index].index;
  }

  // Otherwise make a non-optimal move
  const index = Math.floor(Math.random() * otherMoves.length);

  return otherMoves[index].index;
};

const TicTacToe = () => {
  const insets = useSafeAreaInsets();

  const { difficulty, mode } = useLocalSearchParams<{
    difficulty?: string;
    mode?: string;
  }>();

  const { gameStats, recordGame, theme, darkMode } = useApp();
  const styles = createStyles(theme);

  const bestScore =
    gameStats.find((game) => game.id === "tic-tac-toe")?.stats.bestScore ?? 0;

  const level = difficulty || "medium";
  const isBot = mode !== "human";

  const [board, setBoard] = useState<BoardCell[]>(Array(9).fill(null));

  const [turn, setTurn] = useState<"X" | "O">("X");
  const startTime = useRef(0);

  useEffect(() => {
    startTime.current = Date.now();
  }, []);

  const result = getResult(board);
  const winningLine = getWinningLine(board);

  const takeTurn = (index: number) => {
    if (board[index] !== null || result !== null) {
      return;
    }

    const nextBoard = [...board];
    nextBoard[index] = turn;

    // Stop if the player wins or the board is full.
    if (getResult(nextBoard) !== null) {
      setBoard(nextBoard);
      return;
    }

    if (isBot) {
      const computerMove = getComputerMove(nextBoard, level);

      nextBoard[computerMove] = "O";
      setBoard(nextBoard);
    } else {
      setBoard(nextBoard);
      setTurn(turn === "X" ? "O" : "X");
    }
  };

  const restartGame = () => {
    setBoard(Array(9).fill(null));
    setTurn("X");
    startTime.current = Date.now();
  };

  const finishGame = () => {
    if (result === null) return;

    const won = result === "X";

    const score = result === "X" ? 900 : result === "draw" ? 350 : 100;

    const duration = Math.max(
      1,
      Math.ceil((Date.now() - startTime.current) / 60000),
    );

    recordGame(
      score,
      result === "draw" ? "draw" : won ? "win" : "loss",
      duration,
      "tic-tac-toe",
      level,
      isBot ? "bot" : "human",
    );

    router.replace({
      pathname: "/game/game-over",
      params: {
        id: "tic-tac-toe",
        outcome: result === "draw" ? "draw" : won ? "win" : "loss",
        score: String(score),
        duration: String(duration),
        highScore: String(score > bestScore),
        difficulty: level,
        mode: isBot ? "bot" : "human",
      },
    });
  };

  const getMessage = () => {
    if (result === "draw") {
      return "It's a draw!";
    }

    if (result === "X") {
      return isBot ? "You win!" : "Player X wins!";
    }

    if (result === "O") {
      return isBot ? "Computer wins!" : "Player O wins!";
    }

    return isBot ? "Your turn" : `Player ${turn}'s turn`;
  };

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

        <Text style={styles.title}>Tic-tac-toe</Text>

        <Text style={styles.subtitle}>
          {isBot ? `${level} · Player vs computer` : "Two players"}
        </Text>

        <View style={styles.players}>
          <View style={styles.player}>
            <Text style={styles.playerX}>X</Text>
            <Text style={styles.label}>{isBot ? "You" : "Player 1"}</Text>
          </View>

          <View style={styles.player}>
            <Text style={styles.playerO}>O</Text>
            <Text style={styles.label}>{isBot ? "Computer" : "Player 2"}</Text>
          </View>
        </View>

        <Text style={styles.message}>{getMessage()}</Text>

        <View style={styles.board}>
          {board.map((BoardCell, index) => (
            <Pressable
              key={index}
              accessibilityRole="button"
              accessibilityLabel={`Square ${index + 1}: ${BoardCell || "empty"}`}
              disabled={BoardCell !== null || result !== null}
              onPress={() => takeTurn(index)}
              style={[
                styles.square,
                index % 3 !== 2 && styles.rightBorder,
                index < 6 && styles.bottomBorder,
                winningLine.includes(index) && styles.winningSquare,
              ]}
            >
              <Text
                style={[
                  styles.BoardCell,
                  BoardCell === "X" ? styles.x : styles.o,
                ]}
              >
                {BoardCell}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.hint}>Get three in a row to win.</Text>

        {result !== null ? (
          <Pressable style={styles.button} onPress={finishGame}>
            <Text style={styles.buttonText}>See results</Text>
          </Pressable>
        ) : (
          <Pressable style={styles.button} onPress={restartGame}>
            <Text style={styles.buttonText}>Restart game</Text>
          </Pressable>
        )}
      </ScrollView>
    </View>
  );
};

export default TicTacToe;

const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: theme.background,
    },
    content: {
      padding: 20,
      gap: 16,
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
      fontSize: 15,
      color: theme.muted,
      textTransform: "capitalize",
    },
    players: {
      flexDirection: "row",
      gap: 12,
    },
    player: {
      flex: 1,
      backgroundColor: theme.surface,
      alignItems: "center",
      padding: 16,
      borderRadius: 6,
    },
    playerX: {
      fontSize: 34,
      fontWeight: "bold",
      color: theme.accent,
    },
    playerO: {
      fontSize: 34,
      fontWeight: "bold",
      color: theme.text,
    },
    label: {
      fontSize: 15,
      color: theme.text,
    },
    message: {
      fontSize: 22,
      fontWeight: "bold",
      color: theme.accent,
      textAlign: "center",
      marginVertical: 12,
    },
    board: {
      width: "100%",
      maxWidth: 360,
      aspectRatio: 1,
      alignSelf: "center",
      flexDirection: "row",
      flexWrap: "wrap",
    },
    square: {
      width: "33.3333%",
      height: "33.3333%",
      alignItems: "center",
      justifyContent: "center",
    },
    rightBorder: {
      borderRightWidth: 3,
      borderColor: theme.border,
    },
    bottomBorder: {
      borderBottomWidth: 3,
      borderColor: theme.border,
    },
    winningSquare: {
      backgroundColor: theme.accentSoft,
    },
    BoardCell: {
      fontSize: 65,
      fontWeight: "bold",
    },
    x: {
      color: theme.accent,
    },
    o: {
      color: theme.text,
    },
    hint: {
      color: theme.muted,
      textAlign: "center",
      marginTop: 12,
    },
    button: {
      backgroundColor: theme.accent,
      padding: 18,
      borderRadius: 8,
      marginTop: 8,
    },
    buttonText: {
      color: "#FFFFFF",
      fontWeight: "bold",
      fontSize: 18,
      textAlign: "center",
    },
  });
