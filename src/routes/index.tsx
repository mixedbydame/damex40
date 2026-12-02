import { createFileRoute } from "@tanstack/react-router";
import phoneRoom from "@/assets/brooklyn-consistent-phone.webp.asset.json";
import tabletRoom from "@/assets/brooklyn-consistent-tablet.webp.asset.json";
import desktopRoom from "@/assets/brooklyn-consistent-desktop.webp.asset.json";
import squareRoom from "@/assets/brooklyn-consistent-square.webp.asset.json";
import { AdminView } from "@/components/expedition/AdminView";
import { BeachHotspots } from "@/components/beach/BeachHotspots";
import { BeachMusic } from "@/components/beach/BeachMusic";
import { GuestClock } from "@/components/expedition/GuestClock";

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
    <main className="fixed inset-0 h-dvh w-full overflow-hidden bg-background">
      <div className="brooklyn-artwork">
        <picture>
          <source media="(max-aspect-ratio: 13/20)" srcSet={phoneRoom.url} />
          <source media="(min-aspect-ratio: 19/20) and (max-aspect-ratio: 13/10)" srcSet={squareRoom.url} />
          <source media="(max-aspect-ratio: 13/10)" srcSet={tabletRoom.url} />
          <img
          src={desktopRoom.url}
          alt="Dame wearing blue headphones, a navy shirt and olive running shorts, reclining on a light-blue couch in his Brooklyn apartment with a charging phone"
          fetchPriority="high"
          className="block h-full w-full"
          draggable={false}
        />
        </picture>
        <div className="brooklyn-scene">
          <svg className="room-phone-glow" viewBox="0 0 1024 1024" aria-hidden="true">
            <defs>
              <radialGradient id="phone-soft-light">
                <stop offset="0" className="phone-light-center" />
                <stop offset="1" className="phone-light-edge" />
              </radialGradient>
            </defs>
            <g className="phone-light-breathe">
              <ellipse cx="330" cy="365" rx="48" ry="43" fill="url(#phone-soft-light)" />
              <ellipse cx="277" cy="327" rx="30" ry="38" fill="url(#phone-soft-light)" className="phone-face-spill" />
            </g>
          </svg>
          <GuestClock />
          <BeachHotspots scene="room" />
        </div>
      </div>
      <BeachMusic />
    </main>
  );
}
