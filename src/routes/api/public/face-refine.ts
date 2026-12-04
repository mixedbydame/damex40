import {createFileRoute} from "@tanstack/react-router";
export const Route=createFileRoute("/api/public/face-refine")({server:{handlers:{POST:async({request})=>{
  const {refineResponse}=await import("@/lib/face-refinement.server");
  return refineResponse(request);
}}}});
