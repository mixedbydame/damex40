import { createFileRoute } from "@tanstack/react-router";
import phoneBeach from "@/assets/beach-phone-v2.webp.asset.json";
import tabletBeach from "@/assets/beach-tablet-v2.webp.asset.json";
import desktopBeach from "@/assets/beach-desktop-v2.webp.asset.json";
import { AdminView } from "@/components/expedition/AdminView";
import { BeachHotspots } from "@/components/beach/BeachHotspots";
import { BeachMusic } from "@/components/beach/BeachMusic";
import { BeachAmbient } from "@/components/beach/BeachAmbient";

export const Route = createFileRoute("/")({
  validateSearch: (s: Record<string, unknown>): { admin?: boolean } =>
    s["admin"] === true || s["admin"] === "true" ? { admin: true } : {},
  head: () => ({
    meta: [
      { title: "Dame on Playa Rincón — Dame's 40th" },
      { name: "description", content: "Dame relaxing in a hammock on Playa Rincón, Dominican Republic, for his 40th birthday." },
      { property: "og:title", content: "Dame on Playa Rincón — Dame's 40th" },
      { property: "og:description", content: "A beach portrait of Dame in a hammock on Playa Rincón, Dominican Republic." },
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
    <main className="fixed inset-0 h-dvh w-full overflow-hidden bg-ocean">
      <div className="beach-artwork">
        <picture>
          <source media="(max-aspect-ratio: 13/20)" srcSet={phoneBeach.url} />
          <source media="(max-aspect-ratio: 13/10)" srcSet={tabletBeach.url} />
          <img
          src={desktopBeach.url}
          alt="Dame relaxing in a hammock between palm trees on Playa Rincón, Dominican Republic"
          fetchPriority="high"
          className="block h-full w-full"
          draggable={false}
        />
        </picture>
        <div className="beach-scene">
          <BeachAmbient />
          <span className="speaker-power" aria-hidden="true" />
          <BeachHotspots />
        </div>
      </div>
      <BeachMusic />
    </main>
  );
}
