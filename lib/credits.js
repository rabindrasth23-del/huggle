import { supabase } from './supabase';

// ============================================
// CREDIT SYSTEM
// Handles credit balance, deduction & ad rewards
// Realtime subscription for live updates
// ============================================

/**
 * Get current credit balance for a user
 */
export async function getCreditBalance(userId) {
  const { data, error } = await supabase
    .from('credits')
    .select('current_balance, total_earned, total_spent')
    .eq('user_id', userId)
    .single();

  return { data, error };
}

/**
 * Deduct credits atomically (uses database function to prevent race conditions)
 * Returns true if deduction succeeded, false if insufficient balance
 */
export async function deductCredits(userId, amount = 1) {
  const { data, error } = await supabase.rpc('deduct_credits', {
    p_user_id: userId,
    p_amount: amount,
  });

  return { success: data === true, error };
}

/**
 * Award credits after verified ad watch
 * Returns true if credits awarded, false if ad_watch_id already used
 */
export async function awardAdCredits(userId, adWatchId, credits = 10) {
  const { data, error } = await supabase.rpc('award_ad_credits', {
    p_user_id: userId,
    p_ad_watch_id: adWatchId,
    p_credits: credits,
  });

  return { success: data === true, error };
}

/**
 * Subscribe to real-time credit balance changes
 * Used for the live credit counter in the nav bar (PRD Section 6)
 */
export function subscribeToCreditChanges(userId, callback) {
  const channel = supabase
    .channel(`credits:${userId}`)
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'credits',
        filter: `user_id=eq.${userId}`,
      },
      (payload) => {
        callback(payload.new);
      }
    )
    .subscribe();

  // Return unsubscribe function
  return () => {
    supabase.removeChannel(channel);
  };
}

/**
 * Check if user has enough credits for a feature
 */
export async function hasEnoughCredits(userId, required = 1) {
  const { data, error } = await getCreditBalance(userId);
  if (error) return { hasEnough: false, balance: 0, error };
  return {
    hasEnough: data.current_balance >= required,
    balance: data.current_balance,
    error: null,
  };
}
