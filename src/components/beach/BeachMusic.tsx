import { useState } from "react";
import { ExternalLink, Music2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SPOTIFY_EMBED_URL, SPOTIFY_PLAYLIST_URL } from "@/lib/playlist";

export function BeachMusic() {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="absolute bottom-3 right-3 z-20 flex flex-col items-end gap-2">
      {loaded && (
        <section
          id="spotify-playlist"
          aria-label="Spotify playlist"
          hidden={!open}
          className="w-[min(360px,calc(100vw-24px))] overflow-hidden rounded-lg bg-background shadow-md"
        >
          <iframe
            src={SPOTIFY_EMBED_URL}
            title="Dame's Spotify playlist"
            width="100%"
            height="352"
            className="block border-0"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            allowFullScreen
          />
        </section>
      )}
      <div className="flex items-center gap-2">
        {open && (
          <Button asChild variant="secondary" size="icon" className="h-11 w-11 rounded-full bg-note-off/90 text-ink shadow-md hover:bg-note-on">
            <a href={SPOTIFY_PLAYLIST_URL} target="_blank" rel="noopener noreferrer" aria-label="Open playlist in Spotify" title="Open playlist in Spotify">
              <ExternalLink aria-hidden="true" />
            </a>
          </Button>
        )}
        <Button
          type="button"
          variant="secondary"
          size="icon"
          className="h-11 w-11 rounded-full bg-note-off/90 text-ink shadow-md hover:bg-note-on"
          aria-label={open ? "Hide Spotify player" : "Show Spotify playlist"}
          title={open ? "Hide Spotify player" : "Show Spotify playlist"}
          aria-expanded={open}
          aria-controls="spotify-playlist"
          onClick={() => { setLoaded(true); setOpen((current) => !current); }}
        >
          {open ? <X aria-hidden="true" /> : <Music2 aria-hidden="true" />}
        </Button>
      </div>
    </div>
  );
}
