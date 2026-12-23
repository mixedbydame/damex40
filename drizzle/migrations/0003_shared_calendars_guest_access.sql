CREATE TABLE public.calendars (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE CHECK (char_length(name) BETWEEN 1 AND 60),
  is_public boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.guest_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 120),
  code_hash text NOT NULL UNIQUE,
  join_mode text NOT NULL DEFAULT 'request' CHECK (join_mode IN ('join','request','view')),
  can_propose boolean NOT NULL DEFAULT true,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.guest_calendar_access (
  guest_id uuid NOT NULL REFERENCES public.guest_accounts(id) ON DELETE CASCADE,
  calendar_id uuid NOT NULL REFERENCES public.calendars(id) ON DELETE CASCADE,
  PRIMARY KEY (guest_id, calendar_id)
);
CREATE INDEX guest_calendar_access_calendar_id_idx ON public.guest_calendar_access (calendar_id);
CREATE TABLE public.calendar_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  calendar_id uuid NOT NULL REFERENCES public.calendars(id) ON DELETE CASCADE,
  event_date date NOT NULL,
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 120),
  time_text text CHECK (char_length(time_text) <= 80),
  venue text CHECK (char_length(venue) <= 160),
  meeting_point text CHECK (char_length(meeting_point) <= 200),
  maps_url text CHECK (char_length(maps_url) <= 500),
  note text CHECK (char_length(note) <= 600),
  status text NOT NULL DEFAULT 'published' CHECK (status IN ('published','proposed','declined')),
  proposed_by uuid REFERENCES public.guest_accounts(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX calendar_events_calendar_date_idx ON public.calendar_events (calendar_id, event_date);
CREATE INDEX calendar_events_proposed_by_idx ON public.calendar_events (proposed_by);
CREATE TABLE public.event_attendance (
  event_id uuid NOT NULL REFERENCES public.calendar_events(id) ON DELETE CASCADE,
  guest_id uuid NOT NULL REFERENCES public.guest_accounts(id) ON DELETE CASCADE,
  status text NOT NULL CHECK (status IN ('joined','requested','declined')),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (event_id, guest_id)
);
CREATE INDEX event_attendance_guest_id_idx ON public.event_attendance (guest_id);

GRANT ALL ON public.calendars, public.guest_accounts, public.guest_calendar_access, public.calendar_events, public.event_attendance TO service_role;
ALTER TABLE public.calendars ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guest_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guest_calendar_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_attendance ENABLE ROW LEVEL SECURITY;

INSERT INTO public.calendars (id, name, is_public) VALUES
  ('00000000-0000-4000-8000-000000000001', 'Everyone', true),
  ('00000000-0000-4000-8000-000000000002', 'Family', false),
  ('00000000-0000-4000-8000-000000000003', 'Friends', false);
INSERT INTO public.calendar_events (calendar_id, event_date, title, venue) VALUES
  ('00000000-0000-4000-8000-000000000001', '2028-01-26', 'Boat day', NULL),
  ('00000000-0000-4000-8000-000000000001', '2028-01-28', 'OcoaBay Wine tour/day', 'OcoaBay'),
  ('00000000-0000-4000-8000-000000000001', '2028-01-29', 'Birthday Celebration', NULL);