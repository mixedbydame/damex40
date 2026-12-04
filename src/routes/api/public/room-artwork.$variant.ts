import {createFileRoute} from "@tanstack/react-router";
import {z} from "zod";
export const Route=createFileRoute("/api/public/room-artwork/$variant")({server:{handlers:{GET:async({params})=>{
  const variant=z.enum(["phone","tablet","desktop"]).safeParse(params.variant);
  if(!variant.success) return new Response("Not found",{status:404});
  // Public endpoint exposes only the approved room picture, never drafts or reference photos.
  const {supabaseAdmin:db}=await import("@/integrations/supabase/client.server");
  const {data,error}=await db.from("room_artwork_publication").select("path").eq("variant",variant.data).maybeSingle();
  if(!error && data) {
    const file=await db.storage.from("face-drafts").download(data.path);
    if(file.data) return new Response(file.data,{headers:{"Content-Type":"image/png","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
  }
  return new Response(null,{status:307,headers:{Location:`${import.meta.env.BASE_URL}images/dame-room-${variant.data}.webp`,"Cache-Control":"no-store"}});
}}}});
