import type { ImageSourcePropType } from "react-native";

type ThemeLogos = {
  dark: ImageSourcePropType;
  light: ImageSourcePropType;
};

export const gameLogos: Record<string, ThemeLogos> = {
  "2048": {
    dark: require("../assets/2048-dark.png"),
    light: require("../assets/2048-light.png"),
  },
  "card-games": {
    dark: require("../assets/card-games-dark.png"),
    light: require("../assets/card-games-light.png"),
  },
  checkers: {
    dark: require("../assets/checkers-dark.png"),
    light: require("../assets/checkers-light.png"),
  },
  chess: {
    dark: require("../assets/chess-dark.png"),
    light: require("../assets/chess-light.png"),
  },
  "connect-four": {
    dark: require("../assets/connect-four-dark.png"),
    light: require("../assets/connect-four-light.png"),
  },
  "flappy-bird": {
    dark: require("../assets/flappy-bird-dark.png"),
    light: require("../assets/flappy-bird-light.png"),
  },
  hangman: {
    dark: require("../assets/hangman-dark.png"),
    light: require("../assets/hangman-light.png"),
  },
  memory: {
    dark: require("../assets/memory-dark.png"),
    light: require("../assets/memory-light.png"),
  },
  minesweeper: {
    dark: require("../assets/minesweeper-dark.png"),
    light: require("../assets/minesweeper-light.png"),
  },
  quiz: {
    dark: require("../assets/quiz-dark.png"),
    light: require("../assets/quiz-light.png"),
  },
  racing: {
    dark: require("../assets/racing-dark.png"),
    light: require("../assets/racing-light.png"),
  },
  snake: {
    dark: require("../assets/snake-dark.png"),
    light: require("../assets/snake-light.png"),
  },
  solitaire: {
    dark: require("../assets/solitaire-dark.png"),
    light: require("../assets/solitaire-light.png"),
  },
  sudoku: {
    dark: require("../assets/sudoku-dark.png"),
    light: require("../assets/sudoku-light.png"),
  },
  "tic-tac-toe": {
    dark: require("../assets/tic-tac-toe-dark.png"),
    light: require("../assets/tic-tac-toe-light.png"),
  },
  wordle: {
    dark: require("../assets/wordle-dark.png"),
    light: require("../assets/wordle-light.png"),
  },
};
