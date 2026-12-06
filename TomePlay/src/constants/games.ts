export type GameCategory = "Quick" | "Puzzle" | "Strategy" | "Arcade" | "Cards";
export type PlayableRoute = "/games/tic-tac-toe" | "/games/quiz" | "/games/racing";

export type GameInfo = {
  id: string;
  title: string;
  icon: string;
  category: GameCategory;
  description: string;
  difficulty: string;
  duration: string;
  route?: PlayableRoute;
  versus?: boolean;
  instructions: string[];
};

export const games: GameInfo[] = [
  {
    id: "tic-tac-toe",
    title: "Tic Tac Toe",
    icon: "✕",
    category: "Quick",
    description: "Three in a row. A tiny board, a surprisingly big brain game.",
    difficulty: "Easy",
    duration: "2 min",
    route: "/games/tic-tac-toe",
    versus: true,
    instructions: ["Take turns placing Xs and Os.", "Get three marks in a line to win."],
  },
  {
    id: "sudoku",
    title: "Sudoku",
    icon: "▦",
    category: "Puzzle",
    description: "Fill every row, column, and box without repeating a number.",
    difficulty: "Chill",
    duration: "10 min",
    instructions: ["Fill the 9 × 9 grid with numbers 1–9.", "Each row, column, and 3 × 3 box needs every number once."],
  },
  {
    id: "2048",
    title: "2048",
    icon: "2⁴",
    category: "Puzzle",
    description: "Slide, stack, and combine tiles on your way to 2048.",
    difficulty: "Medium",
    duration: "5 min",
    instructions: ["Swipe to move every tile.", "Matching numbers merge. Reach 2048 to win."],
  },
  {
    id: "snake",
    title: "Snake",
    icon: "〰",
    category: "Arcade",
    description: "One more snack. One longer snake. Try not to hit your tail.",
    difficulty: "Medium",
    duration: "3 min",
    instructions: ["Guide the snake toward the snacks.", "Avoid the walls and your own tail."],
  },
  {
    id: "chess",
    title: "Chess",
    icon: "♞",
    category: "Strategy",
    description: "A classic battle of plans, patience, and the occasional gambit.",
    difficulty: "Expert",
    duration: "15 min",
    versus: true,
    instructions: ["Move each piece according to its rules.", "Checkmate the opposing king to win."],
  },
  {
    id: "checkers",
    title: "Checkers",
    icon: "◉",
    category: "Strategy",
    description: "Jump your way across the board and crown your pieces.",
    difficulty: "Easy",
    duration: "8 min",
    versus: true,
    instructions: ["Move diagonally across dark squares.", "Jump opponent pieces and reach the far side to king."],
  },
  {
    id: "wordle",
    title: "Wordle",
    icon: "W",
    category: "Puzzle",
    description: "Six guesses to find the five-letter word of the day.",
    difficulty: "Medium",
    duration: "4 min",
    instructions: ["Guess a five-letter word.", "Green letters are in the right place; yellow letters are in the word."],
  },
  {
    id: "hangman",
    title: "Hangman",
    icon: "⌁",
    category: "Quick",
    description: "Guess the hidden word one letter at a time.",
    difficulty: "Easy",
    duration: "3 min",
    instructions: ["Pick letters to reveal the hidden word.", "Solve it before you run out of guesses."],
  },
  {
    id: "minesweeper",
    title: "Minesweeper",
    icon: "✳",
    category: "Puzzle",
    description: "Read the clues, mark the mines, and clear the board.",
    difficulty: "Medium",
    duration: "5 min",
    instructions: ["Numbers show how many mines touch a square.", "Clear every safe square without hitting a mine."],
  },
  {
    id: "connect-four",
    title: "4 in a Row",
    icon: "●",
    category: "Quick",
    description: "Drop your discs and connect four before your opponent does.",
    difficulty: "Easy",
    duration: "4 min",
    versus: true,
    instructions: ["Drop a disc into any open column.", "Connect four horizontally, vertically, or diagonally."],
  },
  {
    id: "card-games",
    title: "Card Table",
    icon: "♧",
    category: "Cards",
    description: "A cozy table for solitaire, matching, and more.",
    difficulty: "Chill",
    duration: "5 min",
    instructions: ["Choose a card game and settle in.", "The rules are explained before each round."],
  },
  {
    id: "flappy-bird",
    title: "Flappy Bird",
    icon: "➤",
    category: "Arcade",
    description: "Tap to fly. Thread the gaps. Chase that high score.",
    difficulty: "Hard",
    duration: "2 min",
    instructions: ["Tap to flap upward.", "Pass through the gaps without touching a pipe."],
  },
  {
    id: "quiz",
    title: "Quick Quiz",
    icon: "?",
    category: "Quick",
    description: "A fast round of fun facts for curious minds.",
    difficulty: "Easy",
    duration: "3 min",
    route: "/games/quiz",
    instructions: ["Choose one answer for each question.", "Get as many right as you can before the round ends."],
  },
  {
    id: "racing",
    title: "Pocket Racing",
    icon: "↗",
    category: "Arcade",
    description: "A pocket-sized sprint. Tap the gas and make every second count.",
    difficulty: "Medium",
    duration: "1 min",
    route: "/games/racing",
    instructions: ["Tap the accelerator to build speed.", "Make it to the finish before the timer runs out."],
  },
  {
    id: "solitaire",
    title: "Solitaire",
    icon: "♠",
    category: "Cards",
    description: "Sort the deck, clear the tableau, and take a breather.",
    difficulty: "Medium",
    duration: "8 min",
    instructions: ["Build descending alternating-color stacks.", "Move each suit to its foundation pile from ace to king."],
  },
  {
    id: "memory",
    title: "Memory Match",
    icon: "▧",
    category: "Puzzle",
    description: "Flip a few cards and see how much you can remember.",
    difficulty: "Easy",
    duration: "3 min",
    instructions: ["Flip two cards at a time.", "Find all matching pairs in as few turns as possible."],
  },
];

export function getGame(id: string | undefined) {
  return games.find((game) => game.id === id);
}
