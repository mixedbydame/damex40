import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export type ProposalInput = { date: string; title: string; time: string; venue: string; note: string };

export function GuestCodeForm({ busy, error, onSubmit, onBack }: { busy: boolean; error: string | null; onSubmit: (code: string) => void; onBack: () => void }) {
  const [code, setCode] = useState("");
  return <section className="calendar-day-detail" aria-labelledby="guest-code-title">
    <Button variant="ghost" className="mb-5 w-fit gap-2 px-0" onClick={onBack}><ArrowLeft />Calendar</Button>
    <h2 id="guest-code-title" className="text-2xl font-bold">Your invitation code</h2>
    <p className="mt-2 text-sm text-muted-foreground">Enter the code Dame gave you to see the calendars he shared with you. This device will remember it.</p>
    <form className="mt-6 grid gap-3" onSubmit={(e) => { e.preventDefault(); if (code.trim()) onSubmit(code); }}>
      <Label htmlFor="guest-code">Invitation code</Label>
      <Input id="guest-code" value={code} onChange={(e) => setCode(e.target.value)} autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={40} placeholder="ABCD-2345" className="calendar-field font-mono text-lg uppercase" />
      {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
      <Button type="submit" disabled={busy || !code.trim()}>{busy ? "Checking…" : "Open my calendars"}</Button>
    </form>
  </section>;
}

export function ProposeForm({ defaultDate, busy, error, sent, onSubmit, onBack }: { defaultDate: string; busy: boolean; error: string | null; sent: boolean; onSubmit: (input: ProposalInput) => void; onBack: () => void }) {
  const [form, setForm] = useState<ProposalInput>({ date: defaultDate, title: "", time: "", venue: "", note: "" });
  const field = (key: keyof ProposalInput) => ({ value: form[key], onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: e.target.value }), className: "calendar-field" });
  if (sent) return <section className="calendar-day-detail" aria-labelledby="propose-title">
    <h2 id="propose-title" className="text-2xl font-bold">Invitation sent</h2>
    <p className="mt-3 text-muted-foreground" role="status">Dame will see it and answer. Once he accepts, it appears on the calendar.</p>
    <Button className="mt-6" onClick={onBack}>Back to calendar</Button>
  </section>;
  return <section className="calendar-day-detail" aria-labelledby="propose-title">
    <Button variant="ghost" className="mb-3 w-fit gap-2 px-0" onClick={onBack}><ArrowLeft />Calendar</Button>
    <h2 id="propose-title" className="text-2xl font-bold">Invite Dame to something</h2>
    <form className="mt-4 grid gap-3 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); onSubmit(form); }}>
      <div className="grid gap-1 sm:col-span-2"><Label htmlFor="propose-what">What is it?</Label><Input id="propose-what" required maxLength={120} {...field("title")} /></div>
      <div className="grid gap-1"><Label htmlFor="propose-date">Date</Label><Input id="propose-date" type="date" required {...field("date")} /></div>
      <div className="grid gap-1"><Label htmlFor="propose-time">Time</Label><Input id="propose-time" maxLength={80} placeholder="e.g. 7 PM" {...field("time")} /></div>
      <div className="grid gap-1 sm:col-span-2"><Label htmlFor="propose-where">Where</Label><Input id="propose-where" maxLength={160} {...field("venue")} /></div>
      <div className="grid gap-1 sm:col-span-2"><Label htmlFor="propose-note">Note for Dame</Label><Input id="propose-note" maxLength={600} {...field("note")} /></div>
      {error && <p role="alert" className="text-sm font-medium text-destructive sm:col-span-2">{error}</p>}
      <Button type="submit" className="sm:col-span-2" disabled={busy || !form.title.trim() || !form.date}>{busy ? "Sending…" : "Send invitation"}</Button>
    </form>
  </section>;
}
