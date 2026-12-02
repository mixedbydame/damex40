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
- RSVP table has no client policies; all reads/writes go through server functions in src/lib/rsvp.functions.ts using the admin client. Why: guests are anonymous and guest names must stay private.
- Host view (`/?admin=true`) is gated by the HOST_PASSCODE secret checked server-side. Why: no host accounts needed.
- Route map uses Google Maps JS (managed connector browser key, google.maps.Marker, no mapId). Why: user wanted a real satellite map; Google Earth cannot be embedded.
- Party name, date and venues live in src/lib/party.ts. Why: one place to edit invitation facts.
- Public headcounts refresh by polling every 10s. Why: simpler than realtime for a small party.
- Public room artwork uses aspect-specific background outpaints with the same lossless central master pasted into each; uniformly cover-scale in a fixed viewport, keeping host mode separate. Why: anatomy, cable and appearance must not change between devices.
- Room clock, SVG calendar print and decorative phone-light overlay share the preserved central-square coordinates; clock SVG fits the painted elliptical face using explicit width/height and preserveAspectRatio="none", reads device-local time after hydration every second, calendar retains the portaled dialog, and light animates only opacity with reduced-motion support. Why: overlays stay aligned across devices without distorting the drawing.
- Beach landmarks and independent ambient layers use a preserved central-square coordinate space within aspect-specific outpaints; calendar/map use motion layoutId transitions to body-portaled full-viewport dialogs with focus trapping. Why: anatomy stays pixel-identical, landmarks align, and transformed artwork cannot clip expanded views.
- Ambient motion transforms only isolated transparent palm, balloon and boat assets, with non-warping foam overlays and reduced-motion/pause support; never distort the base painting or simulate character joints from flat pixels. Why: character anatomy and hammock support must remain intact.
- Hispaniola overlays use simplified Natural Earth coastlines for both countries. Why: the complete island must be geographically accurate rather than AI-invented.
- Public beach music uses a single native audio element with a CDN asset, looping playback and a gesture fallback; keep it outside hotspot dialogs and off the host view. Why: ad-free playback must continue while guests explore, respecting browser autoplay restrictions and manual pause.
