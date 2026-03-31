import { supabase } from './supabase';

// ============================================
// HISTORY & SAVED ITEMS
// Manages AI generation history and bookmarks
// ============================================

/**
 * Save a new AI generation to history
 */
export async function saveToHistory({ userId, featureName, inputText, outputJson, mode = 'auto', creditsUsed = 1 }) {
  const { data, error } = await supabase
    .from('history')
    .insert({
      user_id: userId,
      feature_name: featureName,
      input_text: inputText,
      output_json: outputJson,
      mode,
      credits_used: creditsUsed,
    })
    .select()
    .single();

  return { data, error };
}

/**
 * Get user's generation history (reverse chronological)
 * Supports pagination via limit/offset
 */
export async function getHistory(userId, { limit = 20, offset = 0 } = {}) {
  const { data, error, count } = await supabase
    .from('history')
    .select('*', { count: 'exact' })
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  return { data, error, count };
}

/**
 * Get saved items only
 */
export async function getSavedItems(userId, { limit = 20, offset = 0 } = {}) {
  const { data, error, count } = await supabase
    .from('saved_items')
    .select('*', { count: 'exact' })
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  return { data, error, count };
}

/**
 * Toggle save/unsave a history item
 */
export async function toggleSaveItem(historyId, isSaved) {
  const { data, error } = await supabase
    .from('history')
    .update({ is_saved: isSaved })
    .eq('id', historyId)
    .select()
    .single();

  return { data, error };
}

/**
 * Delete a history item
 */
export async function deleteHistoryItem(historyId) {
  const { error } = await supabase
    .from('history')
    .delete()
    .eq('id', historyId);

  return { error };
}

/**
 * Search history by keyword (uses full-text search index)
 */
export async function searchHistory(userId, query) {
  const { data, error } = await supabase
    .from('history')
    .select('*')
    .eq('user_id', userId)
    .textSearch('input_text', query, { type: 'websearch' })
    .order('created_at', { ascending: false })
    .limit(20);

  return { data, error };
}
