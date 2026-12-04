CREATE TABLE public.face_edits (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 variant text NOT NULL CHECK (variant IN ('phone','tablet','desktop')),
 status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','running','ready','applied','discarded','failed','uncertain')),
 source_path text NOT NULL,
 source_hash text NOT NULL,
 result_path text,
 error text,
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.face_edits TO service_role;
ALTER TABLE public.face_edits ENABLE ROW LEVEL SECURITY;
CREATE UNIQUE INDEX face_edits_one_active ON public.face_edits ((true)) WHERE status IN ('pending','running','uncertain');
CREATE TABLE public.room_artwork_publication (
 variant text PRIMARY KEY CHECK (variant IN ('phone','tablet','desktop')),
 edit_id uuid REFERENCES public.face_edits(id),
 path text NOT NULL,
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.room_artwork_publication TO service_role;
ALTER TABLE public.room_artwork_publication ENABLE ROW LEVEL SECURITY;
CREATE POLICY face_drafts_service_access ON storage.objects FOR ALL TO service_role USING (bucket_id = 'face-drafts') WITH CHECK (bucket_id = 'face-drafts');