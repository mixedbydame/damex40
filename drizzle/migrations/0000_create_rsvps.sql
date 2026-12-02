CREATE TABLE public.rsvps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL CHECK (char_length(full_name) BETWEEN 1 AND 120),
  plus_ones int NOT NULL DEFAULT 0 CHECK (plus_ones BETWEEN 0 AND 5),
  waypoints text[] NOT NULL DEFAULT '{}',
  notes text NOT NULL DEFAULT '' CHECK (char_length(notes) <= 1000),
  pass_code text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.rsvps TO service_role;
ALTER TABLE public.rsvps ENABLE ROW LEVEL SECURITY;