import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { darkTheme, lightTheme, type AppTheme } from "@/constants/theme";

type PlayerProfile = {
  username: string;
  credential: string;
  avatar: string;
};

type PlayerStats = {
  gamesPlayed: number;
  wins: number;
  losses: number;
  playMinutes: number;
  bestScore: number;
  streak: number;
};

type AppContextValue = {
  profile: PlayerProfile;
  stats: PlayerStats;
  favorites: string[];
  volume: number;
  darkMode: boolean;
  theme: AppTheme;
  setProfile: (profile: PlayerProfile) => void;
  toggleFavorite: (gameId: string) => void;
  setVolume: (volume: number) => void;
  setDarkMode: (darkMode: boolean) => void;
  recordGame: (score: number, won: boolean, duration: number) => void;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<PlayerProfile>({
    username: "Player One",
    credential: "player@example.com",
    avatar: "🦊",
  });
  const [stats, setStats] = useState<PlayerStats>({
    gamesPlayed: 28,
    wins: 18,
    losses: 10,
    playMinutes: 522,
    bestScore: 680,
    streak: 4,
  });
  const [favorites, setFavorites] = useState(["tic-tac-toe", "2048", "quiz"]);
  const [volume, setVolume] = useState(65);
  const [darkMode, setDarkMode] = useState(true);

  const value = useMemo<AppContextValue>(
    () => ({
      profile,
      stats,
      favorites,
      volume,
      darkMode,
      theme: darkMode ? darkTheme : lightTheme,
      setProfile,
      toggleFavorite: (gameId) => {
        setFavorites((current) =>
          current.includes(gameId)
            ? current.filter((id) => id !== gameId)
            : [...current, gameId],
        );
      },
      setVolume,
      setDarkMode,
      recordGame: (score, won, duration) => {
        setStats((current) => ({
          gamesPlayed: current.gamesPlayed + 1,
          wins: current.wins + Number(won),
          losses: current.losses + Number(!won),
          playMinutes: current.playMinutes + duration,
          bestScore: Math.max(current.bestScore, score),
          streak: won ? current.streak + 1 : 0,
        }));
      },
    }),
    [darkMode, favorites, profile, stats, volume],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within AppProvider");
  }
  return context;
}
