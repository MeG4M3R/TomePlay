import { supabase } from "./auth";

export type GameOutcome = "win" | "loss" | "draw";
export type GameResult = {
  id: string;
  game_name: string;
  score: number;
  won: boolean;
  outcome: GameOutcome | null;
  duration_minutes: number;
  played_at: string;
};

const getClient = () => {
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  return supabase;
};

export const getFavorites = async (userId: string) => {
  return getClient().from("favorites").select("game_id").eq("user_id", userId);
};

export const saveFavorite = async (userId: string, gameId: string) => {
  return getClient().from("favorites").insert({
    user_id: userId,
    game_id: gameId,
  });
};

export const removeFavorite = async (userId: string, gameId: string) => {
  return getClient()
    .from("favorites")
    .delete()
    .eq("user_id", userId)
    .eq("game_id", gameId);
};

export const saveGameResult = async (
  userId: string,
  gameName: string,
  score: number,
  outcome: GameOutcome | boolean,
  duration = 0,
  difficulty?: string,
  mode?: string,
) => {
  let result: GameOutcome;

  if (outcome === true) {
    result = "win";
  } else if (outcome === false) {
    result = "loss";
  } else {
    result = outcome;
  }

  return getClient()
    .from("game_results")
    .insert({
      user_id: userId,
      game_name: gameName,
      score,
      won: result === "win",
      outcome: result,
      duration_minutes: duration,
      difficulty: difficulty ?? null,
      game_mode: mode ?? null,
    });
};

export const getGameResults = async (userId: string) => {
  const rows: GameResult[] = [];
  const pageSize = 500;
  let start = 0;

  while (true) {
    const { data, error } = await getClient()
      .from("game_results")
      .select("id, game_name, score, won, outcome, duration_minutes, played_at")
      .eq("user_id", userId)
      .order("played_at", { ascending: true })
      .order("id", { ascending: true })
      .range(start, start + pageSize - 1);

    if (error) {
      return { data: null, error };
    }

    for (const row of data) {
      rows.push(row as GameResult);
    }

    if (data.length < pageSize) {
      return { data: rows, error: null };
    }

    start += pageSize;
  }
};
