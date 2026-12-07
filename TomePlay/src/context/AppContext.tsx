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

type Props = {
  children: ReactNode;
};

const AppContext = createContext<AppContextValue | null>(null);

export const PROFILE_PHOTO_KEY = "tomeplay-profile-photo";

const gameIds = ["racing", "tic-tac-toe", "quiz"];

const emptyStats = (): PlayerStats => {
  return {
    gamesPlayed: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    playMinutes: 0,
    bestScore: 0,
    streak: 0,
  };
};

const emptyAccount = (session: Session | null): AccountData => {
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
      id: id,
      stats: emptyStats(),
    })),
    favorites: [],
    profilePhotoUri: null,
  };
};

const updateStats = (
  current: PlayerStats,
  score: number,
  outcome: GameOutcome,
  duration: number,
): PlayerStats => {
  const stats = { ...current };

  stats.gamesPlayed++;
  stats.playMinutes += duration;
  stats.bestScore = Math.max(stats.bestScore, score);

  if (outcome === "win") {
    stats.wins++;
    stats.streak++;
  } else if (outcome === "loss") {
    stats.losses++;
    stats.streak = 0;
  } else if (outcome === "draw") {
    stats.draws++;
    stats.streak = 0;
  }

  return stats;
};

const addResult = (
  account: AccountData,
  gameId: string,
  score: number,
  outcome: GameOutcome,
  duration: number,
): AccountData => {
  const stats = updateStats(account.stats, score, outcome, duration);

  const gameStats = account.gameStats.map((game) => {
    if (game.id === gameId) {
      return {
        id: game.id,
        stats: updateStats(game.stats, score, outcome, duration),
      };
    }

    return game;
  });

  return {
    ...account,
    stats,
    gameStats,
  };
};

export const AppProvider = ({ children }: Props) => {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(Boolean(supabase));

  const [account, setAccount] = useState<AccountData>(() => emptyAccount(null));

  const [loadedId, setLoadedId] = useState<string | null>(null);
  const [dataError, setDataError] = useState("");
  const [reload, setReload] = useState(0);
  const [volume, setVolume] = useState(65);
  const [darkMode, setDarkMode] = useState(false);
  const activeUser = useRef<string | null>(null);
  const favoriteBusy = useRef(false);
  const userId = session?.user.id ?? null;
  const accountLoading = userId !== null && loadedId !== userId;
  let theme = lightTheme;

  if (darkMode) {
    theme = darkTheme;
  }

  let current = account;

  if (account.owner !== userId) {
    current = emptyAccount(session);
  }

  useEffect(() => {
    if (!supabase) {
      return;
    }

    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      const nextId = nextSession?.user.id ?? null;

      if (nextId !== activeUser.current) {
        activeUser.current = nextId;

        setAccount(emptyAccount(nextSession));
        setLoadedId(null);
        setDataError("");
      }

      setSession(nextSession);
      setAuthLoading(false);
    });

    return () => {
      data.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!userId) {
      return;
    }

    const owner = userId;
    let cancelled = false;

    const loadAccount = async () => {
      setDataError("");

      try {
        const saved = await getFavorites(owner);

        if (saved.error) {
          throw saved.error;
        }

        const results = await getGameResults(owner);

        if (results.error) {
          throw results.error;
        }

        const key = `${PROFILE_PHOTO_KEY}:${owner}`;

        let photo: string | null = null;

        try {
          photo = await AsyncStorage.getItem(key);
        } catch {
          photo = null;
        }

        let next = emptyAccount(session);

        next.profilePhotoUri = photo;

        for (const row of saved.data ?? []) {
          if (!next.favorites.includes(row.game_id)) {
            next.favorites.push(row.game_id);
          }
        }

        for (const row of results.data ?? []) {
          let outcome: GameOutcome = "loss";

          if (row.outcome) {
            outcome = row.outcome;
          } else if (row.won) {
            outcome = "win";
          }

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
        console.error(error);

        if (!cancelled && activeUser.current === owner) {
          setDataError("Could not load your saved data. Please try again.");
        }
      }
    };

    loadAccount();

    return () => {
      cancelled = true;
    };
  }, [userId, reload]);

  const retryLoad = () => {
    setReload((old) => old + 1);
  };

  const updateAccount = (change: (old: AccountData) => AccountData) => {
    if (!userId || activeUser.current !== userId) {
      return;
    }

    setAccount((old) => {
      if (old.owner !== userId) {
        return old;
      }

      return change(old);
    });
  };

  const setProfile = (profile: PlayerProfile) => {
    updateAccount((old) => ({
      ...old,
      profile,
    }));
  };

  const setProfilePhotoUri = async (uri: string | null) => {
    if (!userId || activeUser.current !== userId) {
      return;
    }

    const key = `${PROFILE_PHOTO_KEY}:${userId}`;

    if (uri) {
      await AsyncStorage.setItem(key, uri);
    } else {
      await AsyncStorage.removeItem(key);
    }

    updateAccount((old) => ({
      ...old,
      profilePhotoUri: uri,
    }));
  };

  const toggleFavorite = async (gameId: string) => {
    if (
      !userId ||
      accountLoading ||
      activeUser.current !== userId ||
      favoriteBusy.current
    ) {
      return;
    }

    favoriteBusy.current = true;

    const removing = current.favorites.includes(gameId);

    try {
      if (removing) {
        const response = await removeFavorite(userId, gameId);

        if (response.error) {
          throw response.error;
        }
      } else {
        const response = await saveFavorite(userId, gameId);

        if (response.error) {
          throw response.error;
        }
      }

      updateAccount((old) => {
        let favorites = [...old.favorites];

        if (removing) {
          favorites = favorites.filter((id) => id !== gameId);
        } else if (!favorites.includes(gameId)) {
          favorites.push(gameId);
        }

        return {
          ...old,
          favorites,
        };
      });
    } catch (error) {
      console.error(error);

      if (activeUser.current === userId) {
        Alert.alert("Saved games", "Could not update your favorites.");
      }
    } finally {
      favoriteBusy.current = false;
    }
  };

  const recordGame = async (
    score: number,
    outcome: boolean | GameOutcome,
    duration: number,
    gameId?: string,
    difficulty?: string,
    mode?: string,
  ) => {
    if (!userId || !gameId || accountLoading || activeUser.current !== userId) {
      return;
    }

    let result: GameOutcome;

    if (outcome === true) {
      result = "win";
    } else if (outcome === false) {
      result = "loss";
    } else {
      result = outcome;
    }

    try {
      const response = await saveGameResult(
        userId,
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

      updateAccount((old) => addResult(old, gameId, score, result, duration));
    } catch (error) {
      console.error(error);

      if (activeUser.current === userId) {
        Alert.alert("Game result", "Could not save your result.");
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
        dataError: account.owner === userId ? dataError : "",
        retryLoad,

        profile: current.profile,
        stats: current.stats,
        gameStats: current.gameStats,
        favorites: current.favorites,

        profilePhotoUri: current.profilePhotoUri,
        profilePhotoLoading: accountLoading,

        volume,
        darkMode,
        theme,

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
};

export const useApp = () => {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error("useApp must be used within AppProvider");
  }

  return context;
};
