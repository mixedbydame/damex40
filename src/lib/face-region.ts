export type RoomVariant = "phone" | "tablet" | "desktop";
export const ROOM_VARIANTS: RoomVariant[] = ["phone", "tablet", "desktop"];
type Point = readonly [number, number];
export const FACE_REGIONS: Record<RoomVariant, { width: number; height: number; box: readonly [number, number, number, number]; polygon: readonly Point[] }> = {
  phone: { width: 864, height: 1824, box: [110,445,190,170], polygon: [[260,183],[365,163],[480,165],[514,217],[528,268],[538,370],[542,451],[528,513],[484,570],[412,590],[329,573],[263,535],[227,482],[221,432],[238,385],[239,317],[238,271]] },
  tablet: { width: 1104, height: 1472, box: [175,350,170,170], polygon: [[270,144],[365,126],[480,119],[541,115],[574,171],[601,242],[628,336],[632,441],[610,511],[557,567],[475,605],[374,599],[295,555],[253,509],[231,449],[236,398],[237,326],[250,249]] },
  desktop: { width: 1792, height: 1008, box: [570,275,140,135], polygon: [[238,141],[338,118],[446,111],[516,124],[556,170],[578,239],[602,338],[621,423],[600,495],[556,554],[482,590],[404,589],[319,563],[254,520],[224,468],[211,423],[218,361],[219,288],[229,220]] },
};
export function facePolygon(variant: RoomVariant): Point[] {
  const {box, polygon} = FACE_REGIONS[variant];
  return polygon.map(([x,y]) => [box[0]+x*box[2]/760,box[1]+y*box[3]/680]);
}
export function insidePolygon(x: number, y: number, polygon: readonly Point[]): boolean {
  let inside = false;
  for (let i=0,j=polygon.length-1;i<polygon.length;j=i++) {
    const a=polygon[i], b=polygon[j];
    if (!a || !b) continue;
    if ((a[1]>y)!==(b[1]>y) && x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]) inside=!inside;
  }
  return inside;
}
export function facePixel(variant: RoomVariant, x: number, y: number): boolean {
  return insidePolygon(x+0.5,y+0.5,facePolygon(variant));
}
