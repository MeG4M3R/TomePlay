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
  background: "#101A1A",
  surface: "#192727",
  surfaceRaised: "#243535",
  border: "#36504D",
  text: "#F1FAF8",
  muted: "#A7BDBA",
  accent: "#00897B",
  accentSoft: "#234943",
  danger: "#FF737D",
  dangerSoft: "#43272B",
  green: "#73D6A8",
  gold: "#F0C36A",
};
