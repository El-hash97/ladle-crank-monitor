-- Create usage_entries table
CREATE TABLE usage_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  date_formatted TEXT NOT NULL,
  time_formatted TEXT NOT NULL,
  shift TEXT NOT NULL,
  team TEXT NOT NULL,
  shots INTEGER NOT NULL,
  accumulation INTEGER NOT NULL,
  is_repair BOOLEAN DEFAULT FALSE,
  status TEXT NOT NULL
);

-- Create relining_history table
CREATE TABLE relining_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  date_formatted TEXT NOT NULL,
  time_formatted TEXT NOT NULL,
  tonnage_at_relining NUMERIC NOT NULL,
  total_shots_at_relining INTEGER NOT NULL
);

-- Enable Row Level Security (RLS)
ALTER TABLE usage_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE relining_history ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (assuming anonymous access for now)
CREATE POLICY "Public Read Access" ON usage_entries FOR SELECT USING (true);
CREATE POLICY "Public Insert Access" ON usage_entries FOR INSERT WITH CHECK (true);
CREATE POLICY "Public Delete Access" ON usage_entries FOR DELETE USING (true);

CREATE POLICY "Public Read Access" ON relining_history FOR SELECT USING (true);
CREATE POLICY "Public Insert Access" ON relining_history FOR INSERT WITH CHECK (true);
