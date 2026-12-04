import {describe,it,expect} from "vitest";
import {FACE_REGIONS,ROOM_VARIANTS,facePixel} from "./face-region";
import {compositeFace,readPng,writePng,editInputs} from "./face-composite";
import {hostPasscodeMatches} from "./host-access.server";
describe("Face-only edits",()=>{
  for(const variant of ROOM_VARIANTS) it(`preserves every pixel outside the ${variant} face and all original dimensions`,()=>{
    const r=FACE_REGIONS[variant],data=new Uint8Array(r.width*r.height*4).fill(72);
    const original={width:r.width,height:r.height,data};
    const edited={width:1024,height:1024,data:new Uint8Array(1024*1024*4).fill(190)};
    const result=readPng(writePng(compositeFace(original,edited,variant)));
    expect([result.width,result.height]).toEqual([r.width,r.height]);
    let changed=0,outsideChanged=0;
    for(let y=0;y<r.height;y++) for(let x=0;x<r.width;x++) {
      const i=(y*r.width+x)*4;
      if(result.data[i]!==72) {changed++;if(!facePixel(variant,x,y))outsideChanged++;}
      if(result.data[i+3]!==72) outsideChanged++;
    }
    expect(changed).toBeGreaterThan(2000);
    expect(outsideChanged).toBe(0);
    expect(original.data.every(v=>v===72)).toBe(true);
  });
  it("rejects reframed model output rather than changing the invitation",()=>{
    const r=FACE_REGIONS.phone;
    expect(()=>compositeFace({width:r.width,height:r.height,data:new Uint8Array(r.width*r.height*4)},{width:1536,height:1024,data:new Uint8Array(1536*1024*4)},"phone")).toThrow("Image dimensions changed");
  });
  it("gives the model a transparent face mask with protected surroundings",()=>{
    const r=FACE_REGIONS.desktop;
    const inputs=editInputs({width:r.width,height:r.height,data:new Uint8Array(r.width*r.height*4).fill(90)},"desktop");
    const mask=readPng(inputs.mask);
    expect(mask.data[3]).toBe(255);
    expect(mask.data.filter((_,i)=>i%4===3 && mask.data[i]===0).length).toBeGreaterThan(1000);
  });
  it("rejects incorrect or missing host passcodes before privileged edits",()=>{
    expect(hostPasscodeMatches("wrong","host-test-secret")).toBe(false);
    expect(hostPasscodeMatches("host-test-secret",undefined)).toBe(false);
    expect(hostPasscodeMatches("host-test-secret","host-test-secret")).toBe(true);
  });
});
