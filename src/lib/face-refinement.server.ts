import { editImageStream, GatewayError } from "@lovable.dev/ai-gateway";
import { createHash } from "node:crypto";
import { z } from "zod";
import { requireHost } from "./host-access.server";
import { readPng, writePng, editInputs, compositeFace } from "./face-composite";
import type { RoomVariant } from "./face-region";

const variantSchema=z.enum(["phone","tablet","desktop"]);
export async function currentSource(variant: RoomVariant,origin: string) {
  const {supabaseAdmin:db}=await import("@/integrations/supabase/client.server");
  const {data,error}=await db.from("room_artwork_publication").select("path").eq("variant",variant).maybeSingle();
  if(error) throw new Error("Could not load the current invitation");
  const path=data?.path ?? `original/${variant}.png`;
  const stored=await db.storage.from("face-drafts").download(path);
  if(stored.data) return {path,bytes:new Uint8Array(await stored.data.arrayBuffer())};
  if(data) throw new Error("Could not read the approved picture");
  const response=await fetch(new URL(`${import.meta.env.BASE_URL}images/face-source-${variant}.png`,origin));
  if(!response.ok) throw new Error("Could not load the original picture");
  const bytes=new Uint8Array(await response.arrayBuffer());
  const upload=await db.storage.from("face-drafts").upload(path,bytes,{contentType:"image/png",upsert:true});
  if(upload.error) throw new Error("Could not preserve the original picture");
  return {path,bytes};
}
function messageFor(error: unknown): string {
  if(error instanceof GatewayError) {
    if(error.code==="payment_required") return "Image credits are unavailable. Your invitation has not changed.";
    if(error.code==="permission_denied") return "This image model is not permitted. Your invitation has not changed.";
    if(error.code==="rate_limited") return "The image service is busy. Wait before starting another edit.";
    if(error.outcome==="unknown") return "The image service did not confirm the outcome. This attempt will not be repeated automatically.";
    return "The image service could not complete this edit. Your invitation has not changed.";
  }
  return "Could not finish the preview. Your invitation has not changed.";
}
export async function refineResponse(request: Request): Promise<Response> {
  // Same-origin POSTs only; passcode validation is the authorization boundary.
  const origin=request.headers.get("origin");
  if(origin && origin!==new URL(request.url).origin) return new Response("Not allowed",{status:403});
  const declared=Number(request.headers.get("content-length") ?? 0);
  if(declared>26*1024*1024) return new Response("Upload is too large",{status:413});
  const form=await request.formData();
  try { requireHost(z.string().min(1).max(200).parse(form.get("passcode"))); } catch { return new Response("Host passcode did not match",{status:403}); }
  const variant=variantSchema.safeParse(form.get("variant"));
  if(!variant.success) return new Response("Choose a screen shape",{status:400});
  const references=form.getAll("references");
  if(references.length<1 || references.length>3) return new Response("Choose one to three reference photos",{status:400});
  const files: Blob[]=[];
  for(const value of references) {
    if(!(value instanceof File) || value.size===0 || value.size>8*1024*1024 || !["image/png","image/jpeg","image/webp"].includes(value.type)) return new Response("Use JPG, PNG or WebP photos, up to 8 MB each",{status:400});
    const header=new Uint8Array(await value.slice(0,12).arrayBuffer());
    const valid=(value.type==="image/png" && header[0]===137 && header[1]===80) || (value.type==="image/jpeg" && header[0]===255 && header[1]===216) || (value.type==="image/webp" && new TextDecoder().decode(header.slice(0,4))==="RIFF" && new TextDecoder().decode(header.slice(8,12))==="WEBP");
    if(!valid) return new Response("A reference photo could not be read",{status:400});
    files.push(value);
  }
  const notes=z.string().max(400).parse(form.get("notes") ?? "");
  const {supabaseAdmin:db}=await import("@/integrations/supabase/client.server");
  let source: Awaited<ReturnType<typeof currentSource>>;
  try { source=await currentSource(variant.data,request.url); } catch { return new Response("Could not read the invitation picture",{status:500}); }
  const original=readPng(source.bytes),inputs=editInputs(original,variant.data);
  const id=crypto.randomUUID();
  const {error:insertError}=await db.from("face_edits").insert({id,variant:variant.data,source_path:source.path,source_hash:createHash("sha256").update(source.bytes).digest("hex"),status:"running"});
  if(insertError) return new Response(insertError.code==="23505" ? "Another edit is still running or needs review. Open its saved status before starting again." : "Could not save the edit",{status:409});
  const encoder=new TextEncoder();
  const body=new ReadableStream<Uint8Array>({
    async start(controller) {
      let connected=true;
      const send=(event: object) => { if(connected) {try{controller.enqueue(encoder.encode(JSON.stringify(event)+"\n"));}catch{connected=false;}} };
      send({type:"started",id});
      const heartbeat=setInterval(()=>send({type:"progress",message:"Refining your face…"}),10000);
      try {
        const stream=await editImageStream({
          model:"openai/gpt-image-2.5-sunburst",image:[new Blob([new Uint8Array(inputs.context)],{type:"image/png"}),...files],
          mask:new Blob([new Uint8Array(inputs.mask)],{type:"image/png"}),size:"1024x1024",output_format:"png",n:1,
          prompt:`Refine only the face of the illustrated man in the FIRST image to match the same real man shown in the following reference photos. The first image is an exact crop of an existing illustration. Keep the exact head angle, downward gaze, head silhouette, lighting and soft muted hand-painted editorial texture. Preserve headphones, hair, neck, body and all surroundings. Do not beautify, blur or smooth skin. Do not change pose, expression, crop, scale, perspective, or add objects or writing. The transparent mask area is the face only. Return the first image in exactly its original framing. ${notes ? `Facial likeness notes: ${notes}` : ""}`,
        });
        let completed: string | undefined;
        for await(const event of stream) {
          if("error" in event) throw new Error("Image provider refused the edit");
          if(event.type==="image_edit.completed") completed=event.b64_json;
          else send({type:"progress",message:"Rendering your preview…"});
        }
        if(!completed) throw new Error("No completed image");
        send({type:"progress",message:"Preserving every pixel outside your face…"});
        const edited=readPng(new Uint8Array(Buffer.from(completed,"base64")));
        const bytes=writePng(compositeFace(original,edited,variant.data));
        const path=`results/${id}.png`;
        const uploaded=await db.storage.from("face-drafts").upload(path,bytes,{contentType:"image/png"});
        if(uploaded.error) throw new Error("Could not save the preview");
        const saved=await db.from("face_edits").update({status:"ready",result_path:path}).eq("id",id).eq("status","running");
        if(saved.error) throw new Error("Could not save preview status");
        send({type:"ready",id});
      } catch(error) {
        const message=messageFor(error);
        // An ambiguous billed attempt stays locked; never automatically replay it.
        const status=error instanceof GatewayError && error.outcome==="unknown" ? "uncertain" : "failed";
        console.error("Face edit failed",{id,...(error instanceof GatewayError ? {code:error.code,ids:error.ids} : {reason:error instanceof Error ? error.message : "processing failure"})});
        await db.from("face_edits").update({status,error:message}).eq("id",id);
        send({type:"error",id,message});
      } finally {
        clearInterval(heartbeat);
        if(connected) {try{controller.close();}catch{/* client disconnected */}}
      }
    },
  });
  return new Response(body,{headers:{"Content-Type":"application/x-ndjson","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
}
