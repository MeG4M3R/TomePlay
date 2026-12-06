// src/services/database.ts

import { supabase } from "./auth";

function getSupabase() {
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }
  return supabase;
}

export async function saveFavorite(
  userId: string,
  gameId: string
) {
  return getSupabase().from("favorites").insert({
    user_id: userId,
    game_id: gameId,
  });
}

export async function getFavorites(
  userId: string
) {
  return getSupabase()
    .from("favorites")
    .select("*")
    .eq("user_id", userId);
}

export async function removeFavorite(
  userId: string,
  gameId: string
) {
  return getSupabase()
    .from("favorites")
    .delete()
    .eq("user_id", userId)
    .eq("game_id", gameId);
}

export async function saveGameResult(
  userId: string,
  gameName: string,
  score: number,
  won: boolean
) {
  return getSupabase()
    .from("game_results")
    .insert({
      user_id: userId,
      game_name: gameName,
      score,
      won,
    });
}

export async function getGameResults(
  userId: string
) {
  return getSupabase()
    .from("game_results")
    .select("*")
    .eq("user_id", userId)
    .order("played_at", {
      ascending: false,
    });
}
