import { createFileRoute } from "@tanstack/react-router";
import { roomArtworkPaths } from "@/lib/room-artwork";
import { AdminView } from "@/components/expedition/AdminView";
import { BeachHotspots } from "@/components/beach/BeachHotspots";
import { BeachMusic } from "@/components/beach/BeachMusic";
import { GuestClock } from "@/components/expedition/GuestClock";
import { RoomAtmosphere } from "@/components/expedition/RoomAtmosphere";

const originalArtwork = roomArtworkPaths(import.meta.env.BASE_URL);
// Pages is static; dynamic approval is served only by the full-stack invitation.
const roomArtwork = import.meta.env.BASE_URL === "/damex40/" ? originalArtwork : {
  phone: `${import.meta.env.BASE_URL}api/public/room-artwork/phone`,
  tablet: `${import.meta.env.BASE_URL}api/public/room-artwork/tablet`,
  desktop: `${import.meta.env.BASE_URL}api/public/room-artwork/desktop`,
};

export const Route = createFileRoute("/")({
  validateSearch: (s: Record<string, unknown>): { admin?: boolean } =>
    s["admin"] === true || s["admin"] === "true" ? { admin: true } : {},
  head: () => ({
    meta: [
      { title: "Join Dame — Life, shared" },
      { name: "description", content: "A place for family and friends to join Dame in life's moments — gatherings, adventures, celebrations, and whatever comes next." },
      { property: "og:title", content: "Join Dame — Life, shared" },
      { property: "og:description", content: "Step inside, explore the calendar, and join Dame for the moments you'd like to share." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { admin } = Route.useSearch();
  if (admin) return <AdminView />;

  return (
    <main aria-label="Join Dame — life events for family and friends" className="invitation-screen fixed inset-0 h-dvh w-full overflow-hidden bg-background">
      <div className="brooklyn-artwork">
        <picture>
          <source media="(max-aspect-ratio: 13/20)" srcSet={roomArtwork.phone} />
          <source media="(min-aspect-ratio: 19/20)" srcSet={roomArtwork.desktop} />
          <source media="(max-aspect-ratio: 13/10)" srcSet={roomArtwork.tablet} />
          <img
          src={roomArtwork.desktop}
          alt=""
          fetchPriority="high"
          className="room-image block h-full w-full"
          draggable={false}
        />
        </picture>
        <div className="brooklyn-scene">
          <RoomAtmosphere />
          <GuestClock />
          <BeachHotspots scene="room" />
        </div>
      </div>
      <BeachMusic />
    </main>
  );
}
