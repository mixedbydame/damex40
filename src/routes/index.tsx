import { createFileRoute } from "@tanstack/react-router";
import beach from "@/assets/dame-hammock-corrected.png.asset.json";
import { AdminView } from "@/components/expedition/AdminView";
import { BeachHotspots } from "@/components/beach/BeachHotspots";
import { BeachMusic } from "@/components/beach/BeachMusic";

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
    <main className="fixed inset-0 flex h-dvh w-full items-center justify-center overflow-hidden bg-ocean">
      <div className="relative aspect-square h-[min(100dvh,100vw)] w-[min(100dvh,100vw)]">
        <img
          src={beach.url}
          alt="Dame relaxing in a hammock between palm trees on Playa Rincón, Dominican Republic"
          fetchPriority="high"
          className="block h-full w-full object-contain"
          draggable={false}
        />
        <BeachHotspots />
        <BeachMusic />
      </div>
    </main>
  );
}
