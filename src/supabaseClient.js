import { createClient } from '@supabase/supabase-js'

// Get Supabase credentials from environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Check if credentials are configured
if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase credentials not configured. Leaderboard features will be disabled.')
  console.warn('Please create a .env file with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY')
}

// Create Supabase client (will be null if credentials missing)
export const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null

// Check if Supabase is configured
export const isSupabaseConfigured = () => {
  return supabase !== null
}

// Submit a speedrun record
export const submitRecord = async (recordData) => {
  if (!supabase) {
    throw new Error('Supabase is not configured')
  }

  const { data, error } = await supabase
    .from('speedrun_records')
    .insert([
      {
        player_name: recordData.playerName,
        start_article: recordData.startArticle,
        target_article: recordData.targetArticle,
        difficulty: recordData.difficulty,
        clicks: recordData.clicks,
        duration_seconds: recordData.durationSeconds,
        path: recordData.path
      }
    ])
    .select()

  if (error) {
    console.error('Error submitting record:', error)
    throw error
  }

  return data[0]
}

// Get leaderboard for a specific challenge
export const getChallengeLeaderboard = async (startArticle, targetArticle, limit = 10) => {
  if (!supabase) {
    return []
  }

  const { data, error } = await supabase
    .rpc('get_challenge_leaderboard', {
      p_start_article: startArticle,
      p_target_article: targetArticle,
      p_limit: limit
    })

  if (error) {
    console.error('Error fetching leaderboard:', error)
    return []
  }

  return data || []
}

// Check if a record is the best
export const checkIfRecordIsBest = async (startArticle, targetArticle, clicks, durationSeconds) => {
  if (!supabase) {
    return { is_best_clicks: false, is_best_time: false }
  }

  const { data, error } = await supabase
    .rpc('check_if_record_is_best', {
      p_start_article: startArticle,
      p_target_article: targetArticle,
      p_clicks: clicks,
      p_duration_seconds: durationSeconds
    })

  if (error) {
    console.error('Error checking record:', error)
    return { is_best_clicks: false, is_best_time: false }
  }

  return data[0] || { is_best_clicks: false, is_best_time: false }
}

// Get recent records
export const getRecentRecords = async (limit = 20) => {
  if (!supabase) {
    return []
  }

  const { data, error } = await supabase
    .rpc('get_recent_records', {
      p_limit: limit
    })

  if (error) {
    console.error('Error fetching recent records:', error)
    return []
  }

  return data || []
}

// Get global leaderboard by difficulty
export const getGlobalLeaderboardByDifficulty = async (difficulty, limit = 50) => {
  if (!supabase) {
    return []
  }

  const { data, error } = await supabase
    .rpc('get_global_leaderboard_by_difficulty', {
      p_difficulty: difficulty,
      p_limit: limit
    })

  if (error) {
    console.error('Error fetching global leaderboard:', error)
    return []
  }

  return data || []
}

// Subscribe to new records for a challenge (realtime)
export const subscribeToChallenge = (startArticle, targetArticle, callback) => {
  if (!supabase) {
    return () => {} // Return empty unsubscribe function
  }

  const channel = supabase
    .channel(`challenge:${startArticle}:${targetArticle}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'speedrun_records',
        filter: `start_article=eq.${startArticle},target_article=eq.${targetArticle}`
      },
      (payload) => {
        callback(payload.new)
      }
    )
    .subscribe()

  // Return unsubscribe function
  return () => {
    supabase.removeChannel(channel)
  }
}

// Get statistics for a challenge
export const getChallengeStats = async (startArticle, targetArticle) => {
  if (!supabase) {
    return null
  }

  const { data, error } = await supabase
    .from('speedrun_records')
    .select('clicks, duration_seconds')
    .ilike('start_article', startArticle)
    .ilike('target_article', targetArticle)

  if (error) {
    console.error('Error fetching challenge stats:', error)
    return null
  }

  if (!data || data.length === 0) {
    return {
      totalAttempts: 0,
      bestClicks: null,
      bestTime: null,
      avgClicks: null,
      avgTime: null
    }
  }

  const clicks = data.map(r => r.clicks)
  const times = data.map(r => r.duration_seconds)

  return {
    totalAttempts: data.length,
    bestClicks: Math.min(...clicks),
    bestTime: Math.min(...times),
    avgClicks: Math.round(clicks.reduce((a, b) => a + b, 0) / clicks.length * 10) / 10,
    avgTime: Math.round(times.reduce((a, b) => a + b, 0) / times.length)
  }
}
