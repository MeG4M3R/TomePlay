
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
  recordGame: (
    score: number,
    won: boolean,
    duration: number
  ) => void;
};

const FAVORITES_KEY = "tomeplay-favorites";
const STATS_KEY = "tomeplay-stats";

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [profile, setProfile] = useState<PlayerProfile>({
    username: "Player One",
    credential: "player@example.com",
    avatar: "🦊",
  });

  const [stats, setStats] = useState<PlayerStats>({
    gamesPlayed: 0,
    wins: 0,
    losses: 0,
    playMinutes: 0,
    bestScore: 0,
    streak: 0,
  });

  const [favorites, setFavorites] = useState<string[]>([]);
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
    [darkMode, favorites, profile, stats, volume]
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
