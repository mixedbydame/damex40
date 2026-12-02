import { useEffect, useState } from "react";
import { motion } from "motion/react";
import QRCode from "qrcode";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PARTY, WAYPOINTS, buildIcs, type WaypointId } from "@/lib/party";
import { submitRsvp } from "@/lib/rsvp.functions";

type Pass = { name: string; passCode: string; plusOnes: number; waypoints: WaypointId[] };

function BoardingPass({ pass }: { pass: Pass }) {
  const [qr, setQr] = useState("");
  useEffect(() => {
    QRCode.toDataURL(`${pass.passCode}|${pass.name}|${pass.waypoints.join(",")}`, { margin: 1, width: 240 }).then(setQr);
  }, [pass]);
  const downloadIcs = () => {
    const blob = new Blob([buildIcs(pass.name, pass.waypoints)], { type: "text/calendar" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "dame-40th-expedition.ics";
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <div className="grid gap-4">
      <div className="tactile relative overflow-hidden bg-card">
        <div className="flex items-center justify-between bg-ocean px-4 py-2 text-primary-foreground">
          <span className="font-bold uppercase tracking-wide">Explorer Boarding Pass</span>
          <span className="font-mono text-xs">{pass.passCode}</span>
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 p-4">
          <div className="min-w-0 space-y-2">
            <div>
              <p className="font-mono text-[10px] uppercase text-muted-foreground">Explorer</p>
              <p className="truncate text-lg font-bold">{pass.name}{pass.plusOnes ? ` +${pass.plusOnes}` : ""}</p>
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase text-muted-foreground">Expedition</p>
              <p className="text-sm font-bold">{PARTY.title}</p>
              <p className="font-mono text-xs">{PARTY.dateLabel}</p>
            </div>
            <ul className="space-y-0.5">
              {WAYPOINTS.filter((w) => pass.waypoints.includes(w.id)).map((w) => (
                <li key={w.id} className="font-mono text-xs">{w.num} · {w.time} · {w.name}</li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col items-center">
            {qr ? <img src={qr} alt="Boarding pass QR code" className="h-24 w-24 border-2 border-ink" /> : <div className="h-24 w-24 border-2 border-ink bg-muted" />}
          </div>
        </div>
        <motion.div
          initial={{ scale: 2.4, opacity: 0, rotate: -30 }}
          animate={{ scale: 1, opacity: 0.9, rotate: -14 }}
          transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.2 }}
          className="pointer-events-none absolute bottom-2 right-3 rounded-md border-4 border-double border-primary px-2 py-1 font-mono text-lg font-bold text-primary"
        >
          VISA APPROVED
        </motion.div>
      </div>
      <button type="button" onClick={downloadIcs} className="tactile bg-note-on px-4 py-2 font-bold">
        Add to Calendar (.ics)
      </button>
      <p className="text-center font-mono text-xs text-muted-foreground">Screenshot this pass — it's your ticket in.</p>
    </div>
  );
}

export function RsvpDialog({
  open,
  onOpenChange,
  selected,
  onSubmitted,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  selected: WaypointId[];
  onSubmitted: () => void;
}) {
  const [name, setName] = useState("");
  const [plus, setPlus] = useState(0);
  const [notes, setNotes] = useState("");
  const [pass, setPass] = useState<Pass | null>(null);
  const qc = useQueryClient();
  const submit = useServerFn(submitRsvp);
  const m = useMutation({
    mutationFn: (vars: { data: { fullName: string; plusOnes: number; notes: string; waypoints: WaypointId[] } }) => submit(vars),
    onSuccess: (res, vars) => {
      setPass({ name: vars.data.fullName, passCode: res.passCode, plusOnes: vars.data.plusOnes, waypoints: vars.data.waypoints });
      onSubmitted();
      qc.invalidateQueries({ queryKey: ["rsvp-counts"] });
    },
    onError: () => toast.error("Couldn't save your RSVP. Please try again."),
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="tactile max-h-[92vh] overflow-y-auto rounded-none bg-background sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold uppercase">{pass ? "You're on the manifest" : "Lock In RSVP"}</DialogTitle>
          <DialogDescription className="font-mono text-xs">
            {pass ? "Visa stamped. See you on the expedition." : `${selected.length} waypoint${selected.length === 1 ? "" : "s"} selected`}
          </DialogDescription>
        </DialogHeader>
        {pass ? (
          <BoardingPass pass={pass} />
        ) : (
          <form
            className="grid gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (!selected.length) {
                toast.error("Pick at least one waypoint first.");
                return;
              }
              if (!name.trim()) return;
              m.mutate({ data: { fullName: name.trim(), plusOnes: plus, notes: notes.trim(), waypoints: selected } });
            }}
          >
            <label className="grid gap-1 text-sm font-bold">
              Full name
              <input required maxLength={120} value={name} onChange={(e) => setName(e.target.value)} className="tactile bg-card px-3 py-2 font-normal outline-hidden focus:bg-note-on" />
            </label>
            <label className="grid gap-1 text-sm font-bold">
              +1 guests
              <select value={plus} onChange={(e) => setPlus(Number(e.target.value))} className="tactile bg-card px-3 py-2 font-mono font-normal">
                {[0, 1, 2, 3].map((n) => <option key={n} value={n}>{n === 0 ? "Just me" : `+${n}`}</option>)}
              </select>
            </label>
            <label className="grid gap-1 text-sm font-bold">
              Dietary needs / song requests
              <textarea maxLength={1000} rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className="tactile bg-card px-3 py-2 font-normal outline-hidden focus:bg-note-on" />
            </label>
            <button type="submit" disabled={m.isPending} className="tactile mt-1 bg-primary px-4 py-2.5 font-bold uppercase text-primary-foreground disabled:opacity-60">
              {m.isPending ? "Stamping visa…" : "Submit & stamp my passport"}
            </button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
