import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const ids = z.enum(["w1", "w2", "w3"]);

export type Counts = { w1: number; w2: number; w3: number; crew: number; rsvps: number };

export const getCounts = createServerFn({ method: "GET" }).handler(async (): Promise<Counts> => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.from("rsvps").select("plus_ones, waypoints").limit(5000);
  if (error) {
    console.error(error);
    return { w1: 0, w2: 0, w3: 0, crew: 0, rsvps: 0 };
  }
  const c: Counts = { w1: 0, w2: 0, w3: 0, crew: 0, rsvps: data.length };
  for (const r of data) {
    const n = 1 + r.plus_ones;
    c.crew += n;
    for (const w of r.waypoints) if (w === "w1" || w === "w2" || w === "w3") c[w] += n;
  }
  return c;
});

export const submitRsvp = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        fullName: z.string().trim().min(1).max(120),
        plusOnes: z.number().int().min(0).max(5),
        notes: z.string().max(1000),
        waypoints: z.array(ids).min(1).max(3),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const code = "EXP-" + crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase();
    const { error } = await supabaseAdmin.from("rsvps").insert({
      full_name: data.fullName,
      plus_ones: data.plusOnes,
      notes: data.notes,
      waypoints: [...new Set(data.waypoints)],
      pass_code: code,
    });
    if (error) {
      console.error(error);
      throw new Error("Could not save RSVP");
    }
    return { passCode: code };
  });

export const getAdminRsvps = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ passcode: z.string().min(1).max(200) }).parse(d))
  .handler(async ({ data }) => {
    const { hostPasscodeMatches } = await import("./host-access.server");
    if (!hostPasscodeMatches(data.passcode, process.env["HOST_PASSCODE"])) return { ok: false as const, rows: [] };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin
      .from("rsvps")
      .select("id, full_name, plus_ones, waypoints, notes, pass_code, created_at")
      .order("created_at", { ascending: false })
      .limit(5000);
    if (error) throw new Error("Could not load RSVPs");
    return { ok: true as const, rows };
  });
