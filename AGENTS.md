<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Serve the favicon from public using import.meta.env.BASE_URL in the root head. Why: the same tab icon must resolve on both root hosting and GitHub Pages subpaths.
- RSVP table has no client policies; all reads/writes go through server functions in src/lib/rsvp.functions.ts using the admin client. Why: guests are anonymous and guest names must stay private.
- Host view (`/?admin=true`) is gated by the HOST_PASSCODE secret checked server-side. Why: no host accounts needed.
- Route map uses Google Maps JS (managed connector browser key, google.maps.Marker, no mapId). Why: user wanted a real satellite map; Google Earth cannot be embedded.
- Party name, date and venues live in src/lib/party.ts. Why: one place to edit invitation facts.
- Multi-day calendar events use CELEBRATION_DAYS in src/lib/party.ts and CalendarSchedule for a selected-day-only screen after date selection, separate from RSVP waypoints; use viewport-bounded translucent layouts with a blurred room backdrop, null unknown times/locations, and confirmed Maps links only. Why: calendar planning must stay readable, neither scroll nor fabricate locations, and not change RSVP behavior.
- Public headcounts refresh by polling every 10s. Why: simpler than realtime for a small party.
- Public room artwork uses reference-matched aspect-specific compositions with uniformly cover-scaled fixed viewports, a minimum browser scale of 1 without a maximum, and decorative empty-alt images with touch callouts disabled, keeping host mode separate. Why: retain full coverage and zoom-in accessibility without exposing artwork labels.
- Room clock, SVG calendar print and decorative phone-light overlay use measured per-composition coordinates; clock fits the painted elliptical face and reads device-local time every second, calendar retains the portaled dialog, and light animates only opacity with reduced-motion support. Why: overlays align with each composition without distorting the drawing.
- Beach landmarks and independent ambient layers use a preserved central-square coordinate space within aspect-specific outpaints; calendar/map use motion layoutId transitions to body-portaled full-viewport dialogs with focus trapping. Why: anatomy stays pixel-identical, landmarks align, and transformed artwork cannot clip expanded views.
- Ambient motion transforms only isolated transparent palm, balloon and boat assets, with non-warping foam overlays and reduced-motion/pause support; never distort the base painting or simulate character joints from flat pixels. Why: character anatomy and hammock support must remain intact.
- Hispaniola overlays use simplified Natural Earth coastlines for both countries. Why: the complete island must be geographically accurate rather than AI-invented.
- Public music uses the official Spotify playlist iframe configured in src/lib/playlist.ts, loaded on first open and kept mounted when hidden; no native audio runs alongside it. Keep it outside dialogs and off host mode. Why: Spotify controls licensed playback and hiding the player must not interrupt it.
- GitHub Pages deployment uses the standard Actions workflow with GITHUB_PAGES=true, the matching Vite/router subpath and home-page prerender, uploading ./dist/client without custom post-build scripts. Why: TanStack Start places index.html at that folder's root; uploading its parent nests the homepage and exposes server output.
- The current room's three original pictures are committed in public/images and referenced through roomArtworkPaths(import.meta.env.BASE_URL). Why: both hosts serve identical artwork without relying on Lovable asset endpoints or CI download scripts.
- Host face refinement uses server-verified passcodes, Gateway image-edit streams, private drafts, and atomic approvals; the model sees a face-context crop and only pixels inside the measured face polygon are composited into a lossless PNG. Why: reference photos and drafts stay private and every surrounding pixel is preserved.
- Lovable serves approved artwork through a narrow public image endpoint; GitHub Pages retains the committed originals and original BASE_URL paths. Why: static Pages cannot run host editing or dynamically publish images.
- Original lossless PNG copies are immutable processing sources; changing an artwork composition requires updating its face polygon and baseline together. Why: Worker-safe PNG compositing must use known, unchanged source dimensions.
- Shared calendars, guests and attendance have no client policies; guests are identified by a personal invitation code (stored hashed) passed to server functions in src/lib/calendars.functions.ts, host actions by HOST_PASSCODE. Why: guests have no sign-in accounts and private calendars must never reach an unverified browser.
- Public calendar events come from the server, falling back to CELEBRATION_DAYS when it is unreachable. Why: the static GitHub Pages copy cannot call server functions.
