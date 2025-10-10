-- Wiki Speedrun Game - Supabase Database Schema
-- Run this SQL in your Supabase SQL Editor

-- Create the records table
CREATE TABLE IF NOT EXISTS speedrun_records (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  player_name VARCHAR(50) NOT NULL,
  start_article VARCHAR(255) NOT NULL,
  target_article VARCHAR(255) NOT NULL,
  difficulty INTEGER NOT NULL CHECK (difficulty >= 1 AND difficulty <= 5),
  clicks INTEGER NOT NULL CHECK (clicks > 0),
  duration_seconds INTEGER NOT NULL CHECK (duration_seconds > 0),
  path TEXT[] NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  -- Add constraints
  CONSTRAINT valid_player_name CHECK (LENGTH(TRIM(player_name)) >= 2),
  CONSTRAINT valid_articles CHECK (
    LENGTH(TRIM(start_article)) > 0 AND
    LENGTH(TRIM(target_article)) > 0 AND
    LOWER(start_article) != LOWER(target_article)
  )
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_records_start_target
  ON speedrun_records(start_article, target_article);

CREATE INDEX IF NOT EXISTS idx_records_difficulty
  ON speedrun_records(difficulty);

CREATE INDEX IF NOT EXISTS idx_records_created_at
  ON speedrun_records(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_records_clicks
  ON speedrun_records(clicks ASC);

CREATE INDEX IF NOT EXISTS idx_records_duration
  ON speedrun_records(duration_seconds ASC);

-- Create a composite index for challenge-specific leaderboards
CREATE INDEX IF NOT EXISTS idx_records_challenge_leaderboard
  ON speedrun_records(start_article, target_article, clicks, duration_seconds);

-- Enable Row Level Security (RLS)
ALTER TABLE speedrun_records ENABLE ROW LEVEL SECURITY;

-- Create policies
-- Allow anyone to read records
CREATE POLICY "Allow public read access"
  ON speedrun_records
  FOR SELECT
  TO public
  USING (true);

-- Allow anyone to insert records (anonymous submissions)
CREATE POLICY "Allow public insert access"
  ON speedrun_records
  FOR INSERT
  TO public
  WITH CHECK (true);

-- Create a view for top records by clicks (shortest path)
CREATE OR REPLACE VIEW top_records_by_clicks AS
SELECT
  id,
  player_name,
  start_article,
  target_article,
  difficulty,
  clicks,
  duration_seconds,
  array_length(path, 1) as path_length,
  created_at,
  ROW_NUMBER() OVER (
    PARTITION BY start_article, target_article
    ORDER BY clicks ASC, duration_seconds ASC, created_at ASC
  ) as rank_by_clicks
FROM speedrun_records
ORDER BY start_article, target_article, clicks ASC, duration_seconds ASC;

-- Create a view for top records by duration (fastest time)
CREATE OR REPLACE VIEW top_records_by_duration AS
SELECT
  id,
  player_name,
  start_article,
  target_article,
  difficulty,
  clicks,
  duration_seconds,
  array_length(path, 1) as path_length,
  created_at,
  ROW_NUMBER() OVER (
    PARTITION BY start_article, target_article
    ORDER BY duration_seconds ASC, clicks ASC, created_at ASC
  ) as rank_by_duration
FROM speedrun_records
ORDER BY start_article, target_article, duration_seconds ASC, clicks ASC;

-- Create a function to get challenge leaderboard
CREATE OR REPLACE FUNCTION get_challenge_leaderboard(
  p_start_article VARCHAR,
  p_target_article VARCHAR,
  p_limit INTEGER DEFAULT 10
)
RETURNS TABLE (
  player_name VARCHAR,
  clicks INTEGER,
  duration_seconds INTEGER,
  path_length INTEGER,
  created_at TIMESTAMP WITH TIME ZONE,
  is_shortest_path BOOLEAN,
  is_fastest_time BOOLEAN
) AS $$
BEGIN
  RETURN QUERY
  WITH min_values AS (
    SELECT
      MIN(sr.clicks) as min_clicks,
      MIN(sr.duration_seconds) as min_duration
    FROM speedrun_records sr
    WHERE LOWER(sr.start_article) = LOWER(p_start_article)
      AND LOWER(sr.target_article) = LOWER(p_target_article)
  )
  SELECT
    sr.player_name,
    sr.clicks,
    sr.duration_seconds,
    array_length(sr.path, 1) as path_length,
    sr.created_at,
    sr.clicks = mv.min_clicks as is_shortest_path,
    sr.duration_seconds = mv.min_duration as is_fastest_time
  FROM speedrun_records sr
  CROSS JOIN min_values mv
  WHERE LOWER(sr.start_article) = LOWER(p_start_article)
    AND LOWER(sr.target_article) = LOWER(p_target_article)
  ORDER BY
    sr.clicks ASC,
    sr.duration_seconds ASC,
    sr.created_at ASC
  LIMIT p_limit;
END;
$$ LANGUAGE plpgsql;

-- Create a function to get global leaderboard by difficulty
CREATE OR REPLACE FUNCTION get_global_leaderboard_by_difficulty(
  p_difficulty INTEGER,
  p_limit INTEGER DEFAULT 50
)
RETURNS TABLE (
  player_name VARCHAR,
  start_article VARCHAR,
  target_article VARCHAR,
  clicks INTEGER,
  duration_seconds INTEGER,
  created_at TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    sr.player_name,
    sr.start_article,
    sr.target_article,
    sr.clicks,
    sr.duration_seconds,
    sr.created_at
  FROM speedrun_records sr
  WHERE sr.difficulty = p_difficulty
  ORDER BY
    sr.clicks ASC,
    sr.duration_seconds ASC,
    sr.created_at ASC
  LIMIT p_limit;
END;
$$ LANGUAGE plpgsql;

-- Create a function to get recent records
CREATE OR REPLACE FUNCTION get_recent_records(
  p_limit INTEGER DEFAULT 20
)
RETURNS TABLE (
  player_name VARCHAR,
  start_article VARCHAR,
  target_article VARCHAR,
  difficulty INTEGER,
  clicks INTEGER,
  duration_seconds INTEGER,
  created_at TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    sr.player_name,
    sr.start_article,
    sr.target_article,
    sr.difficulty,
    sr.clicks,
    sr.duration_seconds,
    sr.created_at
  FROM speedrun_records sr
  ORDER BY sr.created_at DESC
  LIMIT p_limit;
END;
$$ LANGUAGE plpgsql;

-- Create a function to check if a record is the best for a challenge
CREATE OR REPLACE FUNCTION check_if_record_is_best(
  p_start_article VARCHAR,
  p_target_article VARCHAR,
  p_clicks INTEGER,
  p_duration_seconds INTEGER
)
RETURNS TABLE (
  is_best_clicks BOOLEAN,
  is_best_time BOOLEAN,
  current_best_clicks INTEGER,
  current_best_time INTEGER
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    p_clicks <= COALESCE(MIN(sr.clicks), p_clicks) as is_best_clicks,
    p_duration_seconds <= COALESCE(MIN(sr.duration_seconds), p_duration_seconds) as is_best_time,
    MIN(sr.clicks) as current_best_clicks,
    MIN(sr.duration_seconds) as current_best_time
  FROM speedrun_records sr
  WHERE LOWER(sr.start_article) = LOWER(p_start_article)
    AND LOWER(sr.target_article) = LOWER(p_target_article);
END;
$$ LANGUAGE plpgsql;
