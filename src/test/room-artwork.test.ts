import { statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { roomArtworkPaths } from "../lib/room-artwork";

describe("self-hosted room pictures", () => {
  it("loads all three pictures inside the GitHub Pages subpath", () => {
    expect(roomArtworkPaths("/damex40/")).toEqual({
      phone: "/damex40/images/dame-room-phone.webp",
      tablet: "/damex40/images/dame-room-tablet.webp",
      desktop: "/damex40/images/dame-room-desktop.webp",
    });
  });

  it("loads the same pictures from the root on Lovable hosting", () => {
    expect(roomArtworkPaths("/")).toEqual({
      phone: "/images/dame-room-phone.webp",
      tablet: "/images/dame-room-tablet.webp",
      desktop: "/images/dame-room-desktop.webp",
    });
  });

  it("ships all three full-size room compositions", () => {
    for (const name of ["phone", "tablet", "desktop"]) {
      expect(statSync(`public/images/dame-room-${name}.webp`).size).toBeGreaterThan(1_000_000);
    }
  });
});