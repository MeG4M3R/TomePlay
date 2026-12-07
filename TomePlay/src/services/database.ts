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

function getClient() {
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  return supabase;
}

export async function getFavorites(userId: string) {
  return getClient().from("favorites").select("game_id").eq("user_id", userId);
}

export async function saveFavorite(userId: string, gameId: string) {
  return getClient().from("favorites").insert({
    user_id: userId,
    game_id: gameId,
  });
}

export async function removeFavorite(userId: string, gameId: string) {
  return getClient()
    .from("favorites")
    .delete()
    .eq("user_id", userId)
    .eq("game_id", gameId);
}

export async function saveGameResult(
  userId: string,
  gameName: string,
  score: number,
  outcome: GameOutcome | boolean,
  duration = 0,
  difficulty?: string,
  mode?: string,
) {
  const result =
    typeof outcome === "boolean" ? (outcome ? "win" : "loss") : outcome;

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
}

export async function getGameResults(userId: string) {
  const rows: GameResult[] = [];
  const pageSize = 500;

  for (let start = 0; ; start += pageSize) {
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

    rows.push(...(data as GameResult[]));

    if (data.length < pageSize) {
      return { data: rows, error: null };
    }
  }
}
