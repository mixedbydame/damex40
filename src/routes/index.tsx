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
      { title: "Dame's Brooklyn Room — Dame's 40th" },
      { name: "description", content: "Dame's illustrated Brooklyn apartment and invitation to his 40th birthday on Saturday, January 29, 2028." },
      { property: "og:title", content: "Dame's Brooklyn Room — Dame's 40th" },
      { property: "og:description", content: "Step inside Dame's Brooklyn room for his January 29, 2028 birthday invitation." },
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
    <main aria-label="Dame's 40th birthday invitation" className="invitation-screen fixed inset-0 h-dvh w-full overflow-hidden bg-background">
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
