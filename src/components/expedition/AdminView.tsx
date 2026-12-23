import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { WAYPOINTS } from "@/lib/party";
import { getAdminRsvps } from "@/lib/rsvp.functions";
import { Button } from "@/components/ui/button";
import { FaceRefinement } from "@/components/host/FaceRefinement";
import { HostCalendars } from "@/components/host/HostCalendars";
import { CalendarDays, Camera, ClipboardList, Download } from "lucide-react";

export function AdminView() {
  const [code, setCode] = useState("");
  const [tab, setTab] = useState<"rsvps" | "face" | "calendars">("rsvps");
  const load = useServerFn(getAdminRsvps);
  const m = useMutation({ mutationFn: load });
  const rows = m.data?.ok ? m.data.rows : null;
  const csv = () => {
    if (!rows) return;
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const lines = [
      ["Name", "Plus ones", ...WAYPOINTS.map((w) => w.name), "Notes", "Pass", "Submitted"].map(esc).join(","),
      ...rows.map((r) =>
        [r.full_name, String(r.plus_ones), ...WAYPOINTS.map((w) => (r.waypoints.includes(w.id) ? "yes" : "")), r.notes, r.pass_code, r.created_at].map(esc).join(","),
      ),
    ];
    const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "rsvps.csv";
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <main className="mx-auto max-w-5xl p-4 sm:p-8">
      <h1 className="mb-4 text-2xl font-bold">Join Dame · Host</h1>
      {!rows ? (
        <form className="tactile grid max-w-sm gap-3 bg-card p-4" onSubmit={(e) => { e.preventDefault(); m.mutate({ data: { passcode: code } }); }}>
          <label className="grid gap-1 text-sm font-bold">
            Host passcode
            <input type="password" value={code} onChange={(e) => setCode(e.target.value)} className="tactile bg-background px-3 py-2" />
          </label>
          <Button type="submit" disabled={m.isPending}>Open host tools</Button>
          {m.data && !m.data.ok && <p className="text-sm text-destructive">That passcode didn't match.</p>}
          {m.isError && <p role="alert" className="text-sm text-destructive">Could not open host tools. Please try again.</p>}
        </form>
      ) : (
        <>
          <div className="flex flex-wrap gap-2" aria-label="Host tools">
            <Button variant={tab === "rsvps" ? "secondary" : "outline"} aria-pressed={tab === "rsvps"} onClick={() => setTab("rsvps")}><ClipboardList className="size-4"/>RSVPs</Button>
            <Button variant={tab === "calendars" ? "secondary" : "outline"} aria-pressed={tab === "calendars"} onClick={() => setTab("calendars")}><CalendarDays className="size-4"/>Calendars & guests</Button>
            <Button variant={tab === "face" ? "secondary" : "outline"} aria-pressed={tab === "face"} onClick={() => setTab("face")}><Camera className="size-4"/>Portrait studio</Button>
            <Button variant="ghost" className="ml-auto" asChild><a href={import.meta.env.BASE_URL}>View invitation</a></Button>
          </div>
          {tab === "calendars" ? (import.meta.env.BASE_URL === "/damex40/" ? <p className="mt-6">Calendars and guests are managed on the Lovable-hosted site, not the GitHub Pages copy.</p> : <HostCalendars passcode={code}/>) : tab === "face" ? (import.meta.env.BASE_URL === "/damex40/" ? <p className="mt-6">Portrait edits are available on the Lovable-hosted invitation, not the GitHub Pages copy.</p> : <FaceRefinement passcode={code}/>) : <div className="mt-6">
          <div className="mb-4 flex flex-wrap gap-3">
            {WAYPOINTS.map((w) => (
              <div key={w.id} className="tactile bg-note-on px-3 py-2">
                <p className="font-mono text-xs">{w.num} · {w.name}</p>
                <p className="font-mono text-xl font-bold">{rows.filter((r) => r.waypoints.includes(w.id)).reduce((a, r) => a + 1 + r.plus_ones, 0)}</p>
              </div>
            ))}
            <Button onClick={csv} className="ml-auto self-center"><Download className="size-4"/>Export CSV</Button>
          </div>
          <div className="tactile overflow-x-auto bg-card">
            <table className="w-full text-left text-sm">
              <thead className="border-b-2 border-ink font-mono text-xs uppercase">
                <tr><th className="p-2">Name</th><th className="p-2">+1</th>{WAYPOINTS.map((w) => <th key={w.id} className="p-2">{w.num}</th>)}<th className="p-2">Notes</th><th className="p-2">Pass</th></tr>
              </thead>
              <tbody>
                {rows.length === 0 && <tr><td colSpan={7} className="p-4 text-center text-muted-foreground">No RSVPs yet.</td></tr>}
                {rows.map((r) => (
                  <tr key={r.id} className="border-b border-dashed border-ink/40">
                    <td className="p-2 font-bold">{r.full_name}</td>
                    <td className="p-2 font-mono">{r.plus_ones}</td>
                    {WAYPOINTS.map((w) => <td key={w.id} className="p-2">{r.waypoints.includes(w.id) ? "●" : ""}</td>)}
                    <td className="max-w-xs p-2">{r.notes}</td>
                    <td className="p-2 font-mono text-xs">{r.pass_code}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </div>}
        </>
      )}
    </main>
  );
}
