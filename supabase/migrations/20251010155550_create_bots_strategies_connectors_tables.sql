/*
  # Create Trading Application Tables
  
  1. New Tables
    - `strategies`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `name` (text, unique per user)
      - `engine` (text)
      - `description` (text)
      - `parameters` (jsonb)
      - `status` (text, default active)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `connectors`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `label` (text)
      - `exchange` (text)
      - `api_key` (text, encrypted)
      - `api_secret` (text, encrypted)
      - `status` (text, default disconnected)
      - `last_used` (timestamptz)
      - `created_at` (timestamptz)
    
    - `bots`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `name` (text)
      - `strategy_id` (uuid, references strategies)
      - `connector_id` (uuid, references connectors)
      - `mode` (text)
      - `pair` (text)
      - `budget` (numeric)
      - `status` (text, default stopped)
      - `pnl` (numeric, default 0)
      - `pnl_percentage` (numeric, default 0)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
  
  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their own data
*/

CREATE TABLE IF NOT EXISTS strategies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  engine text NOT NULL DEFAULT 'javascript',
  description text DEFAULT '',
  parameters jsonb DEFAULT '{}',
  status text DEFAULT 'active',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, name)
);

ALTER TABLE strategies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own strategies"
  ON strategies
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own strategies"
  ON strategies
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own strategies"
  ON strategies
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own strategies"
  ON strategies
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS connectors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  label text NOT NULL,
  exchange text NOT NULL,
  api_key text NOT NULL,
  api_secret text NOT NULL,
  status text DEFAULT 'disconnected',
  last_used timestamptz,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE connectors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own connectors"
  ON connectors
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own connectors"
  ON connectors
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own connectors"
  ON connectors
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own connectors"
  ON connectors
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS bots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  strategy_id uuid REFERENCES strategies(id) ON DELETE SET NULL,
  connector_id uuid REFERENCES connectors(id) ON DELETE SET NULL,
  mode text NOT NULL DEFAULT 'paper',
  pair text NOT NULL,
  budget numeric DEFAULT 0,
  status text DEFAULT 'stopped',
  pnl numeric DEFAULT 0,
  pnl_percentage numeric DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE bots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own bots"
  ON bots
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own bots"
  ON bots
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own bots"
  ON bots
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own bots"
  ON bots
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);
