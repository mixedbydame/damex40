import { useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { PARTY, WAYPOINTS, type WaypointId } from "@/lib/party";
import { getCounts } from "@/lib/rsvp.functions";
import { Corkboard } from "@/components/expedition/Corkboard";
import { RouteMap } from "@/components/expedition/RouteMap";
import { Telemetry } from "@/components/expedition/Telemetry";
import { RsvpDialog } from "@/components/expedition/RsvpDialog";
import { RoomScene } from "@/components/expedition/RoomScene";
import { AdminView } from "@/components/expedition/AdminView";

const countsQuery = queryOptions({
  queryKey: ["rsvp-counts"],
  queryFn: () => getCounts(),
  refetchInterval: 10_000,
});

export const Route = createFileRoute("/")({
  validateSearch: (s: Record<string, unknown>): { admin?: boolean } =>
    s["admin"] === true || s["admin"] === "true" ? { admin: true } : {},
  loader: ({ context }) => context.queryClient.ensureQueryData(countsQuery),
  head: () => ({
    meta: [
      { title: "Dame's 40th Expedition — Birthday Invitation" },
      { name: "description", content: "Plot your route through Dame's 40th: pick your waypoints, see who's coming and lock in your RSVP." },
      { property: "og:title", content: "Dame's 40th Expedition" },
      { property: "og:description", content: "Plot your route through Dame's 40th and lock in your RSVP." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const SECTIONS = [
  { id: "itinerary", label: "Itinerary" },
  { id: "map", label: "Map" },
  { id: "stats", label: "Crew Stats" },
] as const;

function Index() {
  const { admin } = Route.useSearch();
  if (admin) return <AdminView />;
  return <Expedition />;
}

function Expedition() {
  const { data: counts } = useSuspenseQuery(countsQuery);
  const [selected, setSelected] = useState<WaypointId[]>(["w1", "w2"]);
  const [focus, setFocus] = useState<WaypointId>("w1");
  const [open, setOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [tab, setTab] = useState<string>("itinerary");
  const pill = useRef<HTMLDivElement>(null);

  const toggle = (id: WaypointId) => {
    setFocus(id);
    setSelected((s) => {
      const next = s.includes(id) ? s.filter((x) => x !== id) : [...s, id];
      return WAYPOINTS.map((w) => w.id).filter((x) => next.includes(x));
    });
  };
  const goTo = (id: string) => {
    setTab(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const scrub = (clientX: number) => {
    const el = pill.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const i = Math.min(SECTIONS.length - 1, Math.max(0, Math.floor(((clientX - r.left) / r.width) * SECTIONS.length)));
    if (SECTIONS[i]!.id !== tab) goTo(SECTIONS[i]!.id);
  };

  return (
    <div className="min-h-screen pb-40 lg:pb-10">
      <header className="mx-auto max-w-7xl px-4 pt-8 pb-6 sm:px-8">
        <p className="font-mono text-xs uppercase tracking-widest">Expedition Log · No. {PARTY.age}</p>
        <div className="mt-2 grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <h1 className="text-4xl font-bold leading-none tracking-tight sm:text-6xl">
            {PARTY.honoree}'s <span className="text-primary">{PARTY.age}th</span> World Expedition
          </h1>
          <div className="hidden items-center gap-4 lg:flex">
            <span className="font-mono text-sm">{PARTY.dateLabel}</span>
            <button onClick={() => setOpen(true)} className="tactile bg-primary px-5 py-3 font-bold uppercase text-primary-foreground active:translate-x-[2px] active:translate-y-[2px] active:shadow-none">
              Lock In RSVP · {selected.length}
            </button>
          </div>
        </div>
        <p className="mt-3 max-w-xl text-sm sm:text-base">
          Four decades of adventures deserve one great night. Pick the waypoints you'll join, plot your route, and get your passport stamped.
        </p>
      </header>

      <div className="mb-8"><RoomScene onGo={goTo} onRsvp={() => setOpen(true)} /></div>

      <main className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-8 lg:grid-cols-12">
        <div className="grid content-start gap-6 lg:col-span-5">
          <div id="itinerary" className="scroll-mt-4"><Corkboard selected={selected} onToggle={toggle} /></div>
          <div id="stats" className="scroll-mt-4 max-lg:order-last"><Telemetry counts={counts} selected={selected} submitted={submitted} /></div>
        </div>
        <div id="map" className="scroll-mt-4 lg:col-span-7">
          <RouteMap selected={selected} focus={focus} onFocus={setFocus} onToggle={toggle} />
        </div>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-40 flex flex-col items-center gap-2 px-3 pb-3 lg:hidden">
        <div
          ref={pill}
          role="tablist"
          aria-label="Sections"
          className="tactile flex touch-none select-none rounded-full bg-card p-1"
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); scrub(e.clientX); }}
          onPointerMove={(e) => e.buttons && scrub(e.clientX)}
        >
          {SECTIONS.map((s) => (
            <button key={s.id} role="tab" aria-selected={tab === s.id} className={`rounded-full px-4 py-1.5 text-sm font-bold ${tab === s.id ? "bg-ink text-background" : ""}`}>
              {s.label}
            </button>
          ))}
        </div>
        <div className="tactile flex w-full max-w-lg items-center justify-between gap-3 bg-note-on px-4 py-2">
          <span className="font-mono text-sm"><b>{selected.length}</b>/3 stops</span>
          <button onClick={() => setOpen(true)} className="tactile bg-primary px-4 py-2 text-sm font-bold uppercase text-primary-foreground">Lock In RSVP</button>
        </div>
      </div>

      <RsvpDialog open={open} onOpenChange={setOpen} selected={selected} onSubmitted={() => setSubmitted(true)} />
    </div>
  );
}
