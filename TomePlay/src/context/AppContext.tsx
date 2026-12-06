import {
  createContext,
  useContext,
  useMemo,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import { darkTheme, lightTheme, type AppTheme } from "@/constants/theme";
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
  toggleFavorite: (gameId: string) => Promise<void>;
  setVolume: (volume: number) => void;
  setDarkMode: (darkMode: boolean) => void;
  recordGame: (score: number, won: boolean, duration: number) => Promise<void>;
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

  const [favorites, setFavorites] = useState<string[]>([]);

  const [volume, setVolume] = useState(65);
  const [darkMode, setDarkMode] = useState(true);

  useEffect(() => {
  async function loadFavorites() {
    const { data } = await supabase.auth.getUser();

    const userId = data.user?.id;

    if (!userId) return;

    const {
      data: favoritesData,
      error,
    } = await getFavorites(userId);

    if (error) {
      console.log(
        "LOAD FAVORITES ERROR:",
        error
      );
      return;
    }

    setFavorites(
      favoritesData.map(
        (favorite) => favorite.game_id
      )
    );

    console.log(
      "LOADED FAVORITES:",
      favoritesData
    );
  }

  loadFavorites();
}, []);

  const value = useMemo<AppContextValue>(
    () => ({
      profile,
      stats,
      favorites,
      volume,
      darkMode,
      theme: darkMode ? darkTheme : lightTheme,
      setProfile,

      toggleFavorite: async (gameId) => {
        const { data } = await supabase.auth.getUser();

        const userId = data.user?.id;

        console.log("USER ID:", userId);
        console.log("GAME ID:", gameId);

        if (!userId) {
          console.log("NO USER FOUND");
          return;
        }

        const isFavorite = favorites.includes(gameId);

        if (isFavorite) {
          const result = await removeFavorite(userId, gameId);

          console.log("REMOVE RESULT:", result);

          setFavorites((current) =>
            current.filter((id) => id !== gameId)
          );
        } else {
          const result = await saveFavorite(userId, gameId);

          console.log("SAVE RESULT:", result);

          setFavorites((current) => [
            ...current,
            gameId,
          ]);
        }
      },

      setVolume,
      setDarkMode,

      recordGame: async (
  score,
  won,
  duration
) => {
  const { data } =
    await supabase.auth.getUser();

  const userId = data.user?.id;

  if (userId) {
    const result =
      await saveGameResult(
        userId,
        "Unknown",
        score,
        won
      );

    console.log(
      "GAME RESULT:",
      result
    );
  }

  setStats((current) => ({
    gamesPlayed: current.gamesPlayed + 1,
    wins: current.wins + Number(won),
    losses: current.losses + Number(!won),
    playMinutes:
      current.playMinutes + duration,
    bestScore: Math.max(
      current.bestScore,
      score
    ),
    streak: won
      ? current.streak + 1
      : 0,
  }));
},
    }),
    [darkMode, favorites, profile, stats, volume],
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