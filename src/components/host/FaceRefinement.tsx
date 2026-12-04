import {useEffect,useRef,useState} from "react";
import {useQuery,useQueryClient} from "@tanstack/react-query";
import {useServerFn} from "@tanstack/react-start";
import {Camera,ImagePlus,LoaderCircle,Monitor,Smartphone,Tablet,Trash2,Undo2,Check,X} from "lucide-react";
import {z} from "zod";
import {Button} from "@/components/ui/button";
import {listFaceEdits,changeFaceEdit,restoreRoomArtwork} from "@/lib/face.functions";
import {FACE_REGIONS,ROOM_VARIANTS,type RoomVariant} from "@/lib/face-region";

type Reference={file:File;url:string};
const icons={phone:Smartphone,tablet:Tablet,desktop:Monitor};
const labels={phone:"Phone",tablet:"Tablet",desktop:"Desktop"};
const eventSchema=z.object({type:z.enum(["started","progress","ready","error"]),id:z.string().optional(),message:z.string().optional()});
function FaceCrop({src,variant,label}:{src:string;variant:RoomVariant;label:string}) {
  const ref=useRef<HTMLCanvasElement>(null);
  const [failed,setFailed]=useState(false);
  useEffect(()=>{
    let active=true;setFailed(false);
    const image=new Image();image.crossOrigin="anonymous";
    image.onload=()=>{
      const ctx=ref.current?.getContext("2d");if(!active || !ctx) return;
      const [x,y,w,h]=FACE_REGIONS[variant].box;
      ctx.clearRect(0,0,380,340);ctx.drawImage(image,x,y,w,h,0,0,380,340);
    };
    image.onerror=()=>{if(active)setFailed(true);};image.src=src;
    return()=>{active=false;};
  },[src,variant]);
  return <div className="min-w-0"><p className="mb-2 text-xs font-bold uppercase text-muted-foreground">{label}</p>{failed ? <p role="alert">Could not load this preview.</p> : <canvas ref={ref} width={380} height={340} aria-label={label} className="aspect-[19/17] w-full rounded-md border border-border/25 bg-muted"/>}</div>;
}
export function FaceRefinement({passcode}:{passcode:string}) {
  const [variant,setVariant]=useState<RoomVariant>("phone");
  const [references,setReferences]=useState<Reference[]>([]);
  const [notes,setNotes]=useState("");
  const [busy,setBusy]=useState(false),[actionBusy,setActionBusy]=useState(false);
  const [status,setStatus]=useState(""),[error,setError]=useState("");
  const [selected,setSelected]=useState<string | null>(null);
  const [confirm,setConfirm]=useState<"apply" | "restore" | null>(null);
  const fileInput=useRef<HTMLInputElement>(null);
  const referencesRef=useRef(references);referencesRef.current=references;
  const client=useQueryClient(),list=useServerFn(listFaceEdits),change=useServerFn(changeFaceEdit),restore=useServerFn(restoreRoomArtwork);
  const query=useQuery({queryKey:["host-face-edits"],queryFn:()=>list({data:{passcode}}),refetchInterval:(q)=>q.state.data?.some(r=>["running","pending"].includes(r.status)) ? 10000 : false});
  useEffect(()=>()=>{for(const ref of referencesRef.current)URL.revokeObjectURL(ref.url);},[]);
  const rows=query.data ?? [];
  const active=rows.find(r=>["running","pending","uncertain"].includes(r.status));
  const chosen=rows.find(r=>r.id===selected && r.variant===variant) ?? rows.find(r=>r.variant===variant && r.status==="ready");
  const refresh=()=>client.invalidateQueries({queryKey:["host-face-edits"]});
  const currentUrl=`${import.meta.env.BASE_URL}api/public/room-artwork/${variant}`;
  function addPhotos(files:FileList | null) {
    setError("");if(!files)return;
    const next=Array.from(files);
    if(references.length+next.length>3) {setError("Choose up to three reference photos.");return;}
    if(next.some(f=>!["image/jpeg","image/png","image/webp"].includes(f.type)||f.size>8*1024*1024||f.size===0)) {setError("Use JPG, PNG or WebP photos up to 8 MB each.");return;}
    setReferences(prev=>[...prev,...next.map(file=>({file,url:URL.createObjectURL(file)}))]);
  }
  async function generate() {
    if(!references.length || busy || active)return;
    setBusy(true);setError("");setStatus("Preparing your preview…");setSelected(null);
    let ready=false;
    try {
      const form=new FormData();form.set("passcode",passcode);form.set("variant",variant);form.set("notes",notes);
      for(const ref of references)form.append("references",ref.file);
      const response=await fetch(`${import.meta.env.BASE_URL}api/public/face-refine`,{method:"POST",body:form});
      if(!response.ok)throw new Error(await response.text());
      if(!response.body)throw new Error("Could not read the edit status.");
      const reader=response.body.getReader(),decoder=new TextDecoder();let pending="";
      const consume=(line:string)=>{
        if(!line.trim())return;
        const event=eventSchema.parse(JSON.parse(line));
        if(event.id)setSelected(event.id);
        if(event.type==="started") {setStatus("Refining your face…");void refresh();}
        if(event.type==="progress")setStatus(event.message ?? "Refining your face…");
        if(event.type==="ready"){ready=true;setStatus("Preview ready. Your invitation has not changed.");}
        if(event.type==="error")throw new Error(event.message ?? "Could not finish the preview.");
      };
      while(true) {
        const chunk=await reader.read();if(chunk.done)break;
        pending+=decoder.decode(chunk.value,{stream:true});
        const lines=pending.split("\n");pending=lines.pop() ?? "";
        for(const line of lines)consume(line);
      }
      pending+=decoder.decode();consume(pending);
      if(!ready)throw new Error("The connection ended before a result was confirmed. Check saved edits; do not start the same attempt again.");
    } catch(e) {setError(e instanceof Error ? e.message : "Could not finish this edit.");setStatus("");}
    finally {setBusy(false);await refresh();}
  }
  async function act(action:"apply" | "discard" | "restore") {
    setActionBusy(true);setError("");
    try {
      if(action==="restore")await restore({data:{passcode,variant}});
      else if(chosen)await change({data:{passcode,id:chosen.id,action}});
      setStatus(action==="apply" ? `${labels[variant]} invitation updated.` : action==="restore" ? `${labels[variant]} original restored.` : "Preview discarded.");
      setConfirm(null);setSelected(null);await refresh();
    }catch(e){setError(e instanceof Error ? e.message : "Could not save the change.");}
    finally {setActionBusy(false);}
  }
  return <section aria-labelledby="face-tool-heading" className="mt-6 border-t border-border/30 pt-6">
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <h2 id="face-tool-heading" className="flex items-center gap-2 text-xl font-bold"><Camera className="size-5"/>Portrait studio</h2>
      <div className="flex gap-1 rounded-md border border-border/25 bg-card p-1" aria-label="Screen shape">
        {ROOM_VARIANTS.map(v=>{const Icon=icons[v];return <Button key={v} variant={variant===v ? "secondary" : "ghost"} size="sm" aria-pressed={variant===v} disabled={busy} onClick={()=>{setVariant(v);setSelected(null);setConfirm(null);setStatus("");}}><Icon className="size-4"/>{labels[v]}</Button>;})}
      </div>
    </div>
    <div className="grid gap-6 lg:grid-cols-[minmax(240px,1fr)_minmax(0,1.65fr)]">
      <div className="min-w-0 space-y-5">
        <div>
          <label className="mb-2 block text-sm font-bold" htmlFor="face-references">Reference photos</label>
          <input ref={fileInput} id="face-references" type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" disabled={busy} onChange={e=>{addPhotos(e.target.files);e.target.value="";}}/>
          <div className="flex flex-wrap gap-2">
            {references.map((r,i)=><div key={r.url} className="relative aspect-square w-20 overflow-hidden rounded-md border border-border/25"><img src={r.url} alt={`Reference ${i+1}`} className="h-full w-full object-cover"/><Button variant="secondary" size="icon" className="absolute right-0 top-0 size-6" aria-label={`Remove reference ${i+1}`} disabled={busy} onClick={()=>{URL.revokeObjectURL(r.url);setReferences(prev=>prev.filter(p=>p.url!==r.url));}}><X className="size-3"/></Button></div>)}
            <Button variant="outline" className="h-20 w-20 flex-col gap-1 border-dashed" aria-label="Upload reference photos" disabled={busy || references.length>=3} onClick={()=>fileInput.current?.click()}><ImagePlus className="size-5"/><span className="text-xs">Add photo</span></Button>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">JPG, PNG or WebP · 3 photos maximum · 8 MB each</p>
        </div>
        <label className="grid gap-2 text-sm font-bold">Facial likeness notes <span className="text-xs font-normal text-muted-foreground">Optional</span><textarea value={notes} onChange={e=>setNotes(e.target.value)} maxLength={400} disabled={busy} className="min-h-24 rounded-md border border-input/40 bg-card p-3 text-sm font-normal" placeholder="Cheek shape, nose, facial hair…"/></label>
        <p className="text-xs leading-relaxed text-muted-foreground">Reference photos are sent to the image model and are not saved in the invitation. Each preview uses AI credits. Only artwork you approve becomes visible to guests.</p>
        <Button onClick={()=>void generate()} disabled={busy || !!active || !references.length || query.isPending || query.isError} className="w-full">{busy ? <LoaderCircle className="size-4 animate-spin"/> : <Camera className="size-4"/>}{busy ? "Refining…" : "Refine face"}</Button>
        <Button variant="ghost" size="sm" disabled={busy || actionBusy || !!active} onClick={()=>setConfirm("restore")}><Undo2 className="size-4"/>Restore original {labels[variant].toLowerCase()} picture</Button>
        {active && !busy && <p role="status" className="text-sm text-muted-foreground">{active.status==="uncertain" ? "The last attempt has an unconfirmed outcome. No automatic retry will be made." : "A saved edit is still processing. Its status will refresh here."}</p>}
        {query.isError && <div role="alert" className="text-sm text-destructive">Could not load saved edits. <Button variant="outline" size="sm" onClick={()=>void query.refetch()}>Refresh</Button></div>}
        {status && <p role="status" className="text-sm">{status}</p>}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      </div>
      <div className="min-w-0">
        {chosen?.sourceUrl && chosen.resultUrl ? <>
          <div className="grid grid-cols-2 gap-3"><FaceCrop src={chosen.sourceUrl} variant={variant} label="Before"/><FaceCrop src={chosen.resultUrl} variant={variant} label="Face preview"/></div>
          <div className="mt-3 grid grid-cols-2 gap-3"><img src={chosen.sourceUrl} alt="" className="max-h-72 w-full rounded-md object-contain"/><img src={chosen.resultUrl} alt="" className="max-h-72 w-full rounded-md object-contain"/></div>
          {chosen.status==="ready" && <div className="mt-4 flex flex-wrap gap-2"><Button disabled={actionBusy || busy} onClick={()=>setConfirm("apply")}><Check className="size-4"/>Use this face</Button><Button variant="outline" disabled={actionBusy || busy} onClick={()=>void act("discard")}><Trash2 className="size-4"/>Discard preview</Button></div>}
        </> : <><FaceCrop src={currentUrl} variant={variant} label="Current face"/><img src={currentUrl} alt="" className="mt-3 max-h-72 w-full rounded-md object-contain"/></>}
        {confirm && <div role="alertdialog" aria-labelledby="face-confirm-title" className="mt-4 rounded-md border border-border/30 bg-card p-4"><h3 id="face-confirm-title" className="font-bold">{confirm==="apply" ? `Apply this face to the ${labels[variant].toLowerCase()} invitation?` : `Restore the original ${labels[variant].toLowerCase()} picture?`}</h3><div className="mt-3 flex gap-2"><Button disabled={actionBusy} onClick={()=>void act(confirm=== "apply" ? "apply" : "restore")}>{actionBusy ? <LoaderCircle className="size-4 animate-spin"/> : <Check className="size-4"/>}Confirm</Button><Button variant="outline" disabled={actionBusy} onClick={()=>setConfirm(null)}>Cancel</Button></div></div>}
      </div>
    </div>
    {rows.length>0 && <div className="mt-6 border-t border-border/25 pt-4"><h3 className="mb-2 text-sm font-bold">Saved edits</h3><div className="flex flex-wrap gap-2">{rows.map(r=><Button key={r.id} size="sm" variant={chosen?.id===r.id ? "secondary" : "outline"} disabled={busy} onClick={()=>{setVariant(r.variant);setSelected(r.id);setConfirm(null);if(r.error)setError(r.error);}}>{labels[r.variant]} · {r.status}</Button>)}</div></div>}
  </section>;
}
