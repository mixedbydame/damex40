/// <reference types="google.maps" />
import { useEffect, useRef, useState } from "react";
import { WAYPOINTS, type WaypointId } from "@/lib/party";

declare global {
  interface Window {
    __expeditionMapReady?: () => void;
  }
}

let loader: Promise<void> | null = null;
function loadMaps(): Promise<void> {
  if (window.google?.maps?.Map) return Promise.resolve();
  if (loader) return loader;
  loader = new Promise((resolve, reject) => {
    window.__expeditionMapReady = () => resolve();
    const key = import.meta.env["VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_BROWSER_KEY"] as string;
    const channel = import.meta.env["VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_TRACKING_ID"] as string;
    const s = document.createElement("script");
    s.src = `https://maps.googleapis.com/maps/api/js?key=${key}&loading=async&callback=__expeditionMapReady&channel=${channel}`;
    s.async = true;
    s.onerror = () => reject(new Error("maps failed"));
    document.head.appendChild(s);
  });
  return loader;
}

function arcPath(a: google.maps.LatLngLiteral, b: google.maps.LatLngLiteral) {
  const dx = b.lng - a.lng;
  const dy = b.lat - a.lat;
  const ctrl = { lat: (a.lat + b.lat) / 2 + dx * 0.25, lng: (a.lng + b.lng) / 2 - dy * 0.25 };
  const pts: google.maps.LatLngLiteral[] = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const u = 1 - t;
    pts.push({
      lat: u * u * a.lat + 2 * u * t * ctrl.lat + t * t * b.lat,
      lng: u * u * a.lng + 2 * u * t * ctrl.lng + t * t * b.lng,
    });
  }
  return pts;
}

function cssVar(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

export function GoogleRouteMap({
  selected,
  focus,
  onFocus,
}: {
  selected: WaypointId[];
  focus: WaypointId;
  onFocus: (id: WaypointId) => void;
}) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<google.maps.Map | null>(null);
  const markers = useRef<Map<WaypointId, google.maps.Marker>>(new Map());
  const lines = useRef<google.maps.Polyline[]>([]);
  const onFocusRef = useRef(onFocus);
  onFocusRef.current = onFocus;
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [satellite, setSatellite] = useState(true);

  useEffect(() => {
    let cancelled = false;
    loadMaps()
      .then(() => {
        if (cancelled || !el.current) return;
        const m = new google.maps.Map(el.current, {
          center: { lat: WAYPOINTS[0]!.lat, lng: WAYPOINTS[0]!.lng },
          zoom: 13,
          mapTypeId: "hybrid",
          clickableIcons: false,
          disableDefaultUI: true,
          zoomControl: true,
          fullscreenControl: true,
          styles: [{ featureType: "poi", stylers: [{ visibility: "off" }] }],
        });
        const bounds = new google.maps.LatLngBounds();
        WAYPOINTS.forEach((w) => {
          const pos = { lat: w.lat, lng: w.lng };
          bounds.extend(pos);
          const mk = new google.maps.Marker({ position: pos, map: m, title: `${w.num} · ${w.name}` });
          mk.addListener("click", () => onFocusRef.current(w.id));
          markers.current.set(w.id, mk);
        });
        m.fitBounds(bounds, 70);
        map.current = m;
        setReady(true);
      })
      .catch(() => setFailed(true));
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    map.current?.setMapTypeId(satellite ? "hybrid" : "roadmap");
  }, [satellite, ready]);

  useEffect(() => {
    const m = map.current;
    if (!m) return;
    const terracotta = cssVar("--primary") || "#C86D51";
    const stone = cssVar("--note-off") || "#D8CFC0";
    const ink = cssVar("--ink") || "#26231F";
    const yellow = cssVar("--note-on") || "#F4D06F";
    WAYPOINTS.forEach((w) => {
      const on = selected.includes(w.id);
      markers.current.get(w.id)?.setOptions({
        label: { text: w.num, fontFamily: "Space Mono", fontWeight: "700", fontSize: "13px", color: ink },
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: focus === w.id ? 19 : 16,
          fillColor: on ? terracotta : stone,
          fillOpacity: 1,
          strokeColor: focus === w.id ? yellow : ink,
          strokeWeight: focus === w.id ? 4 : 2.5,
        },
        zIndex: focus === w.id ? 10 : 1,
      });
    });
    lines.current.forEach((l) => l.setMap(null));
    const active = WAYPOINTS.filter((w) => selected.includes(w.id));
    lines.current = active.slice(1).map((w, i) => {
      const a = active[i]!;
      return new google.maps.Polyline({
        map: m,
        path: arcPath({ lat: a.lat, lng: a.lng }, { lat: w.lat, lng: w.lng }),
        strokeOpacity: 0,
        icons: [{ icon: { path: "M 0,-1 0,1", strokeOpacity: 1, strokeColor: yellow, strokeWeight: 4, scale: 3 }, offset: "0", repeat: "14px" }],
      });
    });
  }, [selected, focus, ready]);

  useEffect(() => {
    const w = WAYPOINTS.find((x) => x.id === focus);
    if (w && map.current) map.current.panTo({ lat: w.lat, lng: w.lng });
  }, [focus]);

  return (
    <div className="relative h-[420px] bg-ocean sm:h-[480px]">
      <div ref={el} className="absolute inset-0" aria-label="Map of the three waypoints" />
      {!ready && (
        <div className="absolute inset-0 grid place-items-center font-mono text-sm text-primary-foreground">
          {failed ? "Map couldn't load — the Field Note below has every detail." : "Loading map…"}
        </div>
      )}
      {ready && (
        <button
          type="button"
          onClick={() => setSatellite((s) => !s)}
          className="tactile absolute top-3 left-3 bg-card px-3 py-1.5 font-mono text-xs font-bold"
        >
          {satellite ? "Street view" : "Satellite view"}
        </button>
      )}
    </div>
  );
}
