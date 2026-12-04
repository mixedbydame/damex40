import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
const hostInput=z.object({passcode:z.string().min(1).max(200)});
export const listFaceEdits=createServerFn({method:"POST"}).inputValidator((d)=>hostInput.parse(d)).handler(async({data})=>{
  const {requireHost}=await import("./host-access.server"); requireHost(data.passcode);
  const {supabaseAdmin:db}=await import("@/integrations/supabase/client.server");
  const {data:rows,error}=await db.from("face_edits").select("id,variant,status,error,created_at,source_path,result_path").order("created_at",{ascending:false}).limit(12);
  if(error) throw new Error("Could not load saved face edits");
  return Promise.all(rows.map(async(row)=>{
    const source=await db.storage.from("face-drafts").createSignedUrl(row.source_path,3600);
    const result=row.result_path ? await db.storage.from("face-drafts").createSignedUrl(row.result_path,3600) : null;
    return {id:row.id,variant:z.enum(["phone","tablet","desktop"]).parse(row.variant),status:row.status,error:row.error,createdAt:row.created_at,sourceUrl:source.data?.signedUrl ?? null,resultUrl:result?.data?.signedUrl ?? null};
  }));
});
export const changeFaceEdit=createServerFn({method:"POST"}).inputValidator((d)=>hostInput.extend({id:z.string().uuid(),action:z.enum(["apply","discard"])}).parse(d)).handler(async({data})=>{
  const {requireHost}=await import("./host-access.server"); requireHost(data.passcode);
  const {supabaseAdmin:db}=await import("@/integrations/supabase/client.server");
  if(data.action==="apply") {
    const {data:ok,error}=await db.rpc("apply_face_edit",{p_id:data.id});
    if(error || !ok) throw new Error("This preview no longer matches the invitation. Start a new edit from the current picture.");
  } else {
    const {error}=await db.from("face_edits").update({status:"discarded"}).eq("id",data.id).in("status",["ready","failed"]);
    if(error) throw new Error("Could not discard this preview");
  }
  return {ok:true};
});
export const restoreRoomArtwork=createServerFn({method:"POST"}).inputValidator((d)=>hostInput.extend({variant:z.enum(["phone","tablet","desktop"])}).parse(d)).handler(async({data})=>{
  const {requireHost}=await import("./host-access.server"); requireHost(data.passcode);
  const {supabaseAdmin:db}=await import("@/integrations/supabase/client.server");
  const {error}=await db.from("room_artwork_publication").delete().eq("variant",data.variant);
  if(error) throw new Error("Could not restore the original picture");
  return {ok:true};
});
