export type AppTheme = {
  background: string;
  surface: string;
  surfaceRaised: string;
  border: string;
  text: string;
  muted: string;
  accent: string;
  accentSoft: string;
  danger: string;
  dangerSoft: string;
  green: string;
  gold: string;
};

export const lightTheme: AppTheme = {
  background: "#F5FAF9",
  surface: "#FFFFFF",
  surfaceRaised: "#EAF5F3",
  border: "#D4E5E3",
  text: "#203333",
  muted: "#647777",
  accent: "#00897B",
  accentSoft: "#DDF3EF",
  danger: "#C62828",
  dangerSoft: "#FDE8E8",
  green: "#258A5C",
  gold: "#A96D13",
};

export const darkTheme: AppTheme = {
  background: "#0D0B0D",
  surface: "#171316",
  surfaceRaised: "#211A1D",
  border: "#33272B",
  text: "#F8F3F4",
  muted: "#A99DA1",
  accent: "#F04B50",
  accentSoft: "#421E23",
  danger: "#FF737D",
  dangerSoft: "#43272B",
  green: "#73D6A8",
  gold: "#F0C36A",
};
