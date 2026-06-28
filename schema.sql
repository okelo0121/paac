-- Create decision_traces table in public schema
CREATE TABLE IF NOT EXISTS public.decision_traces (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  rationale text,
  actors text[] NOT NULL,
  confidence double precision NOT NULL,
  source_url text,
  source text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.decision_traces ENABLE ROW LEVEL SECURITY;

-- Allow anonymous or authenticated read access (so the dashboard can fetch decisions)
CREATE POLICY "Allow public read access" ON public.decision_traces
  FOR SELECT USING (true);

-- Allow webhook functions to insert traces (using service_role token automatically bypasses RLS)
CREATE POLICY "Allow service insert access" ON public.decision_traces
  FOR INSERT WITH CHECK (true);
