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
  dangerSoft: "#421E23",
  green: "#73D6A8",
  gold: "#F0C36A",
};

export const lightTheme: AppTheme = {
  background: "#F8F5F5",
  surface: "#FFFFFF",
  surfaceRaised: "#F2EBEC",
  border: "#E7DADD",
  text: "#21171A",
  muted: "#786A6E",
  accent: "#0F8A83",
  accentSoft: "#DDF3F1",
  danger: "#C62828",
  dangerSoft: "#FDE8E8",
  green: "#258A5C",
  gold: "#A96D13",
};
