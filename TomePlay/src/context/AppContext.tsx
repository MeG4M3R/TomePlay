import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Session } from "@supabase/supabase-js";
import { Alert } from "react-native";

import { darkTheme, lightTheme, type AppTheme } from "@/constants/theme";

import { supabase } from "@/services/auth";

import {
  getFavorites,
  getGameResults,
  removeFavorite,
  saveFavorite,
  saveGameResult,
  type GameOutcome,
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

type AccountData = {
  owner: string | null;
  profile: PlayerProfile;
  stats: PlayerStats;
  gameStats: GameStat[];
  favorites: string[];
  profilePhotoUri: string | null;
};

type AppContextValue = {
  session: Session | null;
  userId: string | null;
  authLoading: boolean;
  accountLoading: boolean;
  dataError: string;
  retryLoad: () => void;

  profile: PlayerProfile;
  stats: PlayerStats;
  gameStats: GameStat[];
  favorites: string[];

  profilePhotoUri: string | null;
  profilePhotoLoading: boolean;

  volume: number;
  darkMode: boolean;
  theme: AppTheme;

  setProfile: (profile: PlayerProfile) => void;
  setProfilePhotoUri: (uri: string | null) => Promise<void>;
  toggleFavorite: (gameId: string) => Promise<void>;
  setVolume: (volume: number) => void;
  setDarkMode: (darkMode: boolean) => void;

  recordGame: (
    score: number,
    outcome: boolean | GameOutcome,
    duration: number,
    gameId?: string,
    difficulty?: string,
    mode?: string,
  ) => Promise<void>;
};

const AppContext = createContext<AppContextValue | null>(null);

export const PROFILE_PHOTO_KEY = "tomeplay-profile-photo";

const gameIds = ["racing", "tic-tac-toe", "quiz"];

function emptyStats(): PlayerStats {
  return {
    gamesPlayed: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    playMinutes: 0,
    bestScore: 0,
    streak: 0,
  };
}

function emptyAccount(session: Session | null): AccountData {
  const user = session?.user;

  return {
    owner: user?.id ?? null,

    profile: {
      username: user?.user_metadata?.username ?? "Player",
      credential: user?.email ?? "",
      avatar: "🦊",
    },

    stats: emptyStats(),

    gameStats: gameIds.map((id) => ({
      id,
      stats: emptyStats(),
    })),

    favorites: [],
    profilePhotoUri: null,
  };
}

function updateStats(
  current: PlayerStats,
  score: number,
  outcome: GameOutcome,
  duration: number,
): PlayerStats {
  return {
    gamesPlayed: current.gamesPlayed + 1,

    wins: current.wins + (outcome === "win" ? 1 : 0),

    losses: current.losses + (outcome === "loss" ? 1 : 0),

    draws: current.draws + (outcome === "draw" ? 1 : 0),

    playMinutes: current.playMinutes + duration,

    bestScore: Math.max(current.bestScore, score),

    streak: outcome === "win" ? current.streak + 1 : 0,
  };
}

function addResult(
  account: AccountData,
  gameId: string,
  score: number,
  outcome: GameOutcome,
  duration: number,
): AccountData {
  return {
    ...account,

    stats: updateStats(account.stats, score, outcome, duration),

    gameStats: account.gameStats.map((game) => {
      if (game.id === gameId) {
        return {
          ...game,
          stats: updateStats(game.stats, score, outcome, duration),
        };
      }

      return game;
    }),
  };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);

  const [authLoading, setAuthLoading] = useState(true);

  const [account, setAccount] = useState<AccountData>(() => emptyAccount(null));

  const [loadedId, setLoadedId] = useState<string | null>(null);

  const [loadError, setLoadError] = useState<{
    owner: string;
    message: string;
  } | null>(null);

  const [reload, setReload] = useState(0);

  const [volume, setVolume] = useState(65);
  const [darkMode, setDarkMode] = useState(false);

  const activeUser = useRef<string | null>(null);
  const favoriteBusy = useRef(false);

  const userId = session?.user.id ?? null;

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      const nextId = nextSession?.user.id ?? null;

      if (nextId !== activeUser.current) {
        activeUser.current = nextId;

        setLoadedId(null);
        setAccount(emptyAccount(nextSession));
        setLoadError(null);
      }

      setSession(nextSession);
      setAuthLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!userId) {
      return;
    }

    let cancelled = false;

    const owner = userId;
    const initial = emptyAccount(session);

    async function loadAccount() {
      setLoadError(null);

      try {
        const [saved, results, photo] = await Promise.all([
          getFavorites(owner),

          getGameResults(owner),

          AsyncStorage.getItem(`${PROFILE_PHOTO_KEY}:${owner}`).catch(
            () => null,
          ),
        ]);

        if (saved.error) {
          throw saved.error;
        }

        if (results.error) {
          throw results.error;
        }

        let next = {
          ...initial,

          favorites: [
            ...new Set((saved.data ?? []).map((row) => row.game_id as string)),
          ],

          profilePhotoUri: photo,
        };

        for (const row of results.data ?? []) {
          const outcome = row.outcome ?? (row.won ? "win" : "loss");

          next = addResult(
            next,
            row.game_name,
            row.score,
            outcome,
            row.duration_minutes ?? 0,
          );
        }

        if (!cancelled && activeUser.current === owner) {
          setAccount(next);
          setLoadedId(owner);
        }
      } catch (error) {
        if (!cancelled && activeUser.current === owner) {
          console.error("LOAD ACCOUNT ERROR", error);

          setLoadError({
            owner,
            message:
              "Could not load your saved data. Check your connection and try again.",
          });
        }
      }
    }

    void loadAccount();

    return () => {
      cancelled = true;
    };
  }, [userId, reload]);

  const current = account.owner === userId ? account : emptyAccount(session);

  const accountLoading = !!userId && loadedId !== userId;

  const dataError =
    loadError && loadError.owner === userId ? loadError.message : "";

  const setProfile = (profile: PlayerProfile) => {
    if (!userId) {
      return;
    }

    setAccount((old) => {
      if (old.owner !== userId) {
        return old;
      }

      return {
        ...old,
        profile,
      };
    });
  };

  const setProfilePhotoUri = async (uri: string | null) => {
    const owner = userId;

    if (!owner || activeUser.current !== owner) {
      return;
    }

    const key = `${PROFILE_PHOTO_KEY}:${owner}`;

    if (uri) {
      await AsyncStorage.setItem(key, uri);
    } else {
      await AsyncStorage.removeItem(key);
    }

    if (activeUser.current === owner) {
      setAccount((old) =>
        old.owner === owner ? { ...old, profilePhotoUri: uri } : old,
      );
    }
  };

  const toggleFavorite = async (gameId: string) => {
    const owner = userId;

    if (
      !owner ||
      accountLoading ||
      activeUser.current !== owner ||
      favoriteBusy.current
    ) {
      return;
    }

    favoriteBusy.current = true;

    const removing = current.favorites.includes(gameId);

    try {
      const response = removing
        ? await removeFavorite(owner, gameId)
        : await saveFavorite(owner, gameId);

      if (response.error) {
        throw response.error;
      }

      if (activeUser.current !== owner) {
        return;
      }

      setAccount((old) => {
        if (old.owner !== owner) {
          return old;
        }

        return {
          ...old,

          favorites: removing
            ? old.favorites.filter((id) => id !== gameId)
            : [...new Set([...old.favorites, gameId])],
        };
      });
    } catch (error) {
      console.error("FAVORITE ERROR", error);

      if (activeUser.current === owner) {
        Alert.alert("Saved games", "Could not update your favorites.");
      }
    } finally {
      favoriteBusy.current = false;
    }
  };

  const recordGame: AppContextValue["recordGame"] = async (
    score,
    outcome,
    duration,
    gameId,
    difficulty,
    mode,
  ) => {
    const owner = userId;

    if (!owner || !gameId || accountLoading || activeUser.current !== owner) {
      return;
    }

    let result: GameOutcome;

    if (typeof outcome === "boolean") {
      result = outcome ? "win" : "loss";
    } else {
      result = outcome;
    }

    try {
      const response = await saveGameResult(
        owner,
        gameId,
        score,
        result,
        duration,
        difficulty,
        mode,
      );

      if (response.error) {
        throw response.error;
      }

      if (activeUser.current === owner) {
        setAccount((old) => {
          if (old.owner !== owner) {
            return old;
          }

          return addResult(old, gameId, score, result, duration);
        });
      }
    } catch (error) {
      console.error("SAVE GAME RESULT ERROR", error);

      if (activeUser.current === owner) {
        Alert.alert(
          "Game result",
          "Your result could not be saved. Check your connection.",
        );
      }
    }
  };

  return (
    <AppContext.Provider
      value={{
        session,
        userId,
        authLoading,
        accountLoading,
        dataError,

        retryLoad: () => setReload((value) => value + 1),

        profile: current.profile,
        stats: current.stats,
        gameStats: current.gameStats,
        favorites: current.favorites,

        profilePhotoUri: current.profilePhotoUri,
        profilePhotoLoading: accountLoading,

        volume,
        darkMode,
        theme: darkMode ? darkTheme : lightTheme,

        setProfile,
        setProfilePhotoUri,
        setVolume,
        setDarkMode,
        toggleFavorite,
        recordGame,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error("useApp must be used within AppProvider");
  }

  return context;
}
