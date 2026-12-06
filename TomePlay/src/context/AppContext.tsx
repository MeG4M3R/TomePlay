import { darkTheme, lightTheme, type AppTheme } from "@/constants/theme";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  darkTheme,
  lightTheme,
  type AppTheme,
} from "@/constants/theme";

type PlayerProfile = {
  username: string;
  credential: string;
  avatar: string;
};

type PlayerStats = {
  gamesPlayed: number;
  wins: number;
  losses: number;
  draws: number;
  playMinutes: number;
  bestScore: number;
  streak: number;
};
type GameStat = {
  id: string;
  stats: PlayerStats;
};

type GameOutcome = "win" | "loss" | "draw";
type AppContextValue = {
  profile: PlayerProfile;
  stats: PlayerStats;
  gameStats: GameStat[];
  favorites: string[];
  volume: number;
  darkMode: boolean;
  theme: AppTheme;
  setProfile: (profile: PlayerProfile) => void;
  toggleFavorite: (gameId: string) => void;
  setVolume: (volume: number) => void;
  setDarkMode: (darkMode: boolean) => void;
  recordGame: (
    score: number,
    outcome: boolean | GameOutcome,
    duration: number,
    gameId?: string,
  ) => void;
};

const FAVORITES_KEY = "tomeplay-favorites";
const STATS_KEY = "tomeplay-stats";

const AppContext = createContext<AppContextValue | null>(null);
const emptyStats: PlayerStats = {
  gamesPlayed: 0,
  wins: 0,
  losses: 0,
  draws: 0,
  playMinutes: 0,
  bestScore: 0,
  streak: 0,
};
const updateStats = (
  current: PlayerStats,
  score: number,
  outcome: GameOutcome,
  duration: number,
) => {
  return {
    gamesPlayed: current.gamesPlayed + 1,
    wins: current.wins + (outcome === "win" ? 1 : 0),
    losses: current.losses + (outcome === "loss" ? 1 : 0),
    draws: current.draws + (outcome === "draw" ? 1 : 0),
    playMinutes: current.playMinutes + duration,
    bestScore: Math.max(current.bestScore, score),
    streak: outcome === "win" ? current.streak + 1 : 0,
  };
};
export function AppProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<PlayerProfile>({
    username: "Player One",
    credential: "player@example.com",
    avatar: "🦊",
  });
  const [stats, setStats] = useState<PlayerStats>(emptyStats);

  const [gameStats, setGameStats] = useState<GameStat[]>([
    {
      id: "racing",
      stats: emptyStats,
    },
    {
      id: "tic-tac-toe",
      stats: emptyStats,
    },
    {
      id: "quiz",
      stats: emptyStats,
    },
  ]);
  const [favorites, setFavorites] = useState(["tic-tac-toe", "quiz", "racing"]);
  const [loading, setLoading] = useState(true);
  const [volume, setVolume] = useState(65);
  const [darkMode, setDarkMode] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const savedFavorites = await AsyncStorage.getItem(
          FAVORITES_KEY
        );

        if (savedFavorites !== null) {
          setFavorites(JSON.parse(savedFavorites));
        }

        const savedStats = await AsyncStorage.getItem(STATS_KEY);

        if (savedStats !== null) {
          setStats(JSON.parse(savedStats));
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  useEffect(() => {
    if (!loading) {
      AsyncStorage.setItem(
        FAVORITES_KEY,
        JSON.stringify(favorites)
      );

      AsyncStorage.setItem(
        STATS_KEY,
        JSON.stringify(stats)
      );
    }
  }, [favorites, stats, loading]);

  const value = useMemo<AppContextValue>(
    () => ({
      profile,
      stats,
      gameStats,
      favorites,
      volume,
      darkMode,
      theme: darkMode ? darkTheme : lightTheme,
      setProfile,
      toggleFavorite: (gameId) => {
        setFavorites((current) =>
          current.includes(gameId)
            ? current.filter((id) => id !== gameId)
            : [...current, gameId]
        );
      },
      setVolume,
      setDarkMode,
      recordGame: (score, outcome, duration, gameId) => {
        const result =
          outcome === true ? "win" : outcome === false ? "loss" : outcome;

        setStats((current) => updateStats(current, score, result, duration));

        setGameStats((current) =>
          current.map((game) =>
            game.id === gameId
              ? {
                  ...game,
                  stats: updateStats(game.stats, score, result, duration),
                }
              : game,
          ),
        );
      },
    }),
    [darkMode, favorites, profile, stats, gameStats, volume],
  );

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error(
      "useApp must be used within AppProvider"
    );
  }

  return context;
}
