import { supabase } from './supabase';

// ============================================
// USER PROFILE
// Profile data, streaks, badges, and Pro status
// ============================================

/**
 * Get full user profile with credits (single DB call)
 */
export async function getUserProfile(userId) {
  const { data, error } = await supabase.rpc('get_user_profile', {
    p_user_id: userId,
  });

  return { data, error };
}

/**
 * Update user display name
 */
export async function updateDisplayName(userId, displayName) {
  const { data, error } = await supabase
    .from('users')
    .update({ display_name: displayName, updated_at: new Date().toISOString() })
    .eq('id', userId)
    .select()
    .single();

  return { data, error };
}

/**
 * Update user avatar
 */
export async function updateAvatar(userId, avatarUrl) {
  const { data, error } = await supabase
    .from('users')
    .update({ avatar_url: avatarUrl, updated_at: new Date().toISOString() })
    .eq('id', userId)
    .select()
    .single();

  return { data, error };
}

/**
 * Get user's subscription status
 */
export async function getSubscription(userId) {
  const { data, error } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', userId)
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  return { data, error };
}

/**
 * Get usage stats for badges/gamification
 */
export async function getUsageStats(userId) {
  const { data, error } = await supabase
    .from('history')
    .select('feature_name')
    .eq('user_id', userId);

  if (error) return { stats: null, error };

  // Count feature usage for badges
  const featureCounts = {};
  data.forEach((item) => {
    featureCounts[item.feature_name] = (featureCounts[item.feature_name] || 0) + 1;
  });

  // Calculate badges
  const badges = [];
  if (featureCounts['roast_my_text'] >= 10) badges.push({ name: 'Roast Master', icon: '🔥' });
  if (featureCounts['chat_analyzer'] >= 5) badges.push({ name: 'Social Analyst', icon: '🔍' });
  if (featureCounts['smart_reply'] >= 25) badges.push({ name: 'Reply Pro', icon: '⚡' });
  if (featureCounts['tone_transformer'] >= 15) badges.push({ name: 'Tone Master', icon: '🎭' });
  if (featureCounts['intent_detector'] >= 10) badges.push({ name: 'Mind Reader', icon: '🧠' });
  if (Object.values(featureCounts).reduce((a, b) => a + b, 0) >= 100) badges.push({ name: 'Power User', icon: '💎' });

  return {
    stats: {
      totalGenerations: data.length,
      featureCounts,
      badges,
    },
    error: null,
  };
}

/**
 * Delete user account and all data (PRD Section 16 — one-tap data deletion)
 */
export async function deleteAccount(userId) {
  // RLS + CASCADE handles cleanup of credits, history, ad_watches, subscriptions
  const { error } = await supabase
    .from('users')
    .delete()
    .eq('id', userId);

  if (!error) {
    await supabase.auth.signOut();
  }

  return { error };
}
