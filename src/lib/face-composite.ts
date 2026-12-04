import { decode, encode } from "fast-png";
import { FACE_REGIONS, facePolygon, insidePolygon, type RoomVariant } from "./face-region";
export type Pixels = { width: number; height: number; data: Uint8Array };
export function readPng(bytes: Uint8Array): Pixels {
  const im=decode(bytes);
  if (im.depth!==8 || (im.channels!==3 && im.channels!==4)) throw new Error("Unsupported PNG format");
  const data=new Uint8Array(im.width*im.height*4);
  for(let i=0;i<im.width*im.height;i++) {
    data[i*4]=im.data[i*im.channels] ?? 0;
    data[i*4+1]=im.data[i*im.channels+1] ?? 0;
    data[i*4+2]=im.data[i*im.channels+2] ?? 0;
    data[i*4+3]=im.channels===4 ? (im.data[i*4+3] ?? 255) : 255;
  }
  return {width:im.width,height:im.height,data};
}
export function writePng(im: Pixels) { return encode({...im,channels:4,depth:8}); }
// The model receives a square context image, not the whole room. The head stays in place.
export function contextBox(variant: RoomVariant) {
  const [x,y,w,h]=FACE_REGIONS[variant].box;
  const size=Math.max(w,h)*1.6;
  return {x:x+w/2-size/2,y:y+h/2-size/2,size};
}
function sample(im: Pixels,x: number,y: number,c: number) {
  const sx=Math.max(0,Math.min(im.width-1,Math.round(x)));
  const sy=Math.max(0,Math.min(im.height-1,Math.round(y)));
  return im.data[(sy*im.width+sx)*4+c] ?? 0;
}
export function editInputs(original: Pixels,variant: RoomVariant) {
  const region=FACE_REGIONS[variant];
  if(original.width!==region.width || original.height!==region.height) throw new Error("Invitation dimensions do not match");
  const crop=contextBox(variant), polygon=facePolygon(variant);
  const context: Pixels={width:1024,height:1024,data:new Uint8Array(1024*1024*4)};
  const mask: Pixels={width:1024,height:1024,data:new Uint8Array(1024*1024*4)};
  for(let y=0;y<1024;y++) for(let x=0;x<1024;x++) {
    const ox=crop.x+(x+0.5)*crop.size/1024,oy=crop.y+(y+0.5)*crop.size/1024,i=(y*1024+x)*4;
    for(let c=0;c<4;c++) context.data[i+c]=sample(original,ox,oy,c);
    mask.data[i+3]=insidePolygon(ox,oy,polygon) ? 0 : 255;
  }
  return {context:writePng(context),mask:writePng(mask)};
}
export function compositeFace(original: Pixels,edited: Pixels,variant: RoomVariant): Pixels {
  const region=FACE_REGIONS[variant];
  if(original.width!==region.width || original.height!==region.height || edited.width!==1024 || edited.height!==1024) throw new Error("Image dimensions changed; edit was not applied");
  const result={...original,data:new Uint8Array(original.data)},polygon=facePolygon(variant),crop=contextBox(variant);
  const [bx,by,bw,bh]=region.box;
  for(let y=by;y<by+bh;y++) for(let x=bx;x<bx+bw;x++) {
    if(!insidePolygon(x+0.5,y+0.5,polygon)) continue;
    // Feather inward only: nothing outside the approved polygon can change.
    let distance=Infinity;
    for(let j=0;j<polygon.length;j++) {
      const a=polygon[j],b=polygon[(j+1)%polygon.length]; if(!a||!b) continue;
      const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x+0.5-a[0])*dx+(y+0.5-a[1])*dy)/(dx*dx+dy*dy)));
      distance=Math.min(distance,Math.hypot(x+0.5-a[0]-t*dx,y+0.5-a[1]-t*dy));
    }
    const alpha=Math.min(1,distance/1.5),i=(y*original.width+x)*4;
    for(let c=0;c<3;c++) result.data[i+c]=Math.round((original.data[i+c] ?? 0)*(1-alpha)+sample(edited,(x+0.5-crop.x)*1024/crop.size,(y+0.5-crop.y)*1024/crop.size,c)*alpha);
  }
  return result;
}
