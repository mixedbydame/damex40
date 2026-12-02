import { describe, expect, it } from "vitest";
import { SPOTIFY_EMBED_URL, SPOTIFY_PLAYLIST_URL } from "@/lib/playlist";

describe("Selected Spotify soundtrack", () => {
  it("uses Dame's supplied playlist for embedded playback", () => {
    const url = new URL(SPOTIFY_EMBED_URL);
    expect(url.origin).toBe("https://open.spotify.com");
    expect(url.pathname).toBe("/embed/playlist/4vivCkii2Myr1t7GmxjEmO");
  });
  it("opens the same playlist in Spotify", () => {
    expect(SPOTIFY_PLAYLIST_URL).toBe("https://open.spotify.com/playlist/4vivCkii2Myr1t7GmxjEmO");
  });
});
