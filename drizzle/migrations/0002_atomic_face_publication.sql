CREATE FUNCTION public.apply_face_edit(p_id uuid) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE draft public.face_edits; current_path text;
BEGIN
 PERFORM pg_advisory_xact_lock(714040);
 SELECT * INTO draft FROM public.face_edits WHERE id = p_id FOR UPDATE;
 IF draft.status IS DISTINCT FROM 'ready' OR draft.result_path IS NULL THEN RETURN false; END IF;
 SELECT path INTO current_path FROM public.room_artwork_publication WHERE variant = draft.variant;
 IF COALESCE(current_path,'original/' || draft.variant || '.png') <> draft.source_path THEN RETURN false; END IF;
 INSERT INTO public.room_artwork_publication(variant,edit_id,path) VALUES(draft.variant,draft.id,draft.result_path)
 ON CONFLICT(variant) DO UPDATE SET edit_id=EXCLUDED.edit_id,path=EXCLUDED.path,updated_at=now();
 UPDATE public.face_edits SET status='applied' WHERE id=p_id;
 RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.apply_face_edit(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.apply_face_edit(uuid) TO service_role;