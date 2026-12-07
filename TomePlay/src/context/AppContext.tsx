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
import { supabase } from "@/services/auth";
import {
  saveFavorite,
  removeFavorite,
  getFavorites,
  saveGameResult,
} from "@/services/database";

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
  profilePhotoUri: string | null;
  profilePhotoLoading: boolean;
  stats: PlayerStats;
  gameStats: GameStat[];
  favorites: string[];
  volume: number;
  darkMode: boolean;
  theme: AppTheme;
  setProfile: (profile: PlayerProfile) => void;
  setProfilePhotoUri: (uri: string | null) => void;
  toggleFavorite: (gameId: string) => Promise<void>;
  setVolume: (volume: number) => void;
  setDarkMode: (darkMode: boolean) => void;
  recordGame: (
    score: number,
    outcome: boolean | GameOutcome,
    duration: number,
    gameId?: string,
  ) => Promise<void>;
};

const FAVORITES_KEY = "tomeplay-favorites";
const STATS_KEY = "tomeplay-stats";
export const PROFILE_PHOTO_KEY = "tomeplay-profile-photo";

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
  const [profilePhotoUri, setProfilePhotoUri] = useState<string | null>(null);
  const [profilePhotoLoading, setProfilePhotoLoading] = useState(true);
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
        const savedPhoto = await AsyncStorage.getItem(PROFILE_PHOTO_KEY);
        setProfilePhotoUri(savedPhoto);

        const savedFavorites = await AsyncStorage.getItem(FAVORITES_KEY);

        if (savedFavorites !== null) {
          setFavorites(JSON.parse(savedFavorites));
        }

        const savedStats = await AsyncStorage.getItem(STATS_KEY);

        if (savedStats !== null) {
          setStats(JSON.parse(savedStats));
        }

        if (supabase) {
          const { data } = await supabase.auth.getUser();
          const userId = data.user?.id;

          if (userId) {
            const { data: favoritesData, error } = await getFavorites(userId);

            if (error) {
              console.error("LOAD FAVORITES ERROR:", error);
            } else {
              setFavorites(favoritesData.map((favorite) => favorite.game_id));
            }
          }
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
        setProfilePhotoLoading(false);
      }
    };

    loadData();
  }, []);

  useEffect(() => {
    if (!loading) {
      AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
      AsyncStorage.setItem(STATS_KEY, JSON.stringify(stats));
    }
  }, [favorites, stats, loading]);

  const value = useMemo<AppContextValue>(
    () => ({
      profile,
      profilePhotoUri,
      profilePhotoLoading,
      stats,
      gameStats,
      favorites,
      volume,
      darkMode,
      theme: darkMode ? darkTheme : lightTheme,
      setProfile,
      setProfilePhotoUri,
      toggleFavorite: async (gameId) => {
        const isFavorite = favorites.includes(gameId);

        if (!supabase) {
          setFavorites((current) =>
            isFavorite
              ? current.filter((id) => id !== gameId)
              : [...current, gameId]
          );
          return;
        }

        const { data } = await supabase.auth.getUser();
        const userId = data.user?.id;

        if (!userId) {
          setFavorites((current) =>
            isFavorite
              ? current.filter((id) => id !== gameId)
              : [...current, gameId]
          );
          return;
        }

        if (isFavorite) {
          const result = await removeFavorite(userId, gameId);
          if (result.error) {
            console.error("REMOVE FAVORITE ERROR:", result.error);
            return;
          }
          setFavorites((current) => current.filter((id) => id !== gameId));
        } else {
          const result = await saveFavorite(userId, gameId);
          if (result.error) {
            console.error("SAVE FAVORITE ERROR:", result.error);
            return;
          }
          setFavorites((current) => [...current, gameId]);
        }

      },

      setVolume,
      setDarkMode,
      recordGame: async (score, outcome, duration, gameId) => {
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

        if (supabase) {
          const { data } = await supabase.auth.getUser();
          if (data.user?.id) {
            const saveResult = await saveGameResult(
              data.user.id,
              gameId ?? "Unknown",
              score,
              result === "win",
            );
            if (saveResult.error) {
              console.error("SAVE GAME RESULT ERROR:", saveResult.error);
            }
          }
        }
      },
    }),
    [darkMode, favorites, profile, profilePhotoUri, profilePhotoLoading, stats, gameStats, volume],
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