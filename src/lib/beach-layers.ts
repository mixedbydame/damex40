import base from "@/assets/beach-corrected-motion-base.webp.asset.json";
import type { BeachKind } from "./beach-motion";
import asset0 from "@/assets/palm-left-tip.webp.asset.json";
import asset1 from "@/assets/palm-left-long.webp.asset.json";
import asset2 from "@/assets/palm-middle.webp.asset.json";
import asset3 from "@/assets/palm-right-inner.webp.asset.json";
import asset4 from "@/assets/palm-right-long.webp.asset.json";
import asset5 from "@/assets/palm-right-outer.webp.asset.json";
import asset6 from "@/assets/plant-left-upper.webp.asset.json";
import asset7 from "@/assets/plant-left-lower.webp.asset.json";
import asset8 from "@/assets/plant-right-lower.webp.asset.json";
import asset9 from "@/assets/balloon-gold.webp.asset.json";
import asset10 from "@/assets/balloon-blue.webp.asset.json";
import asset11 from "@/assets/balloon-red.webp.asset.json";
import asset12 from "@/assets/boat-left.webp.asset.json";
import asset13 from "@/assets/boat-right.webp.asset.json";

export const beachBaseUrl = base.url;
export const beachLayers = [
  { ...{"id": "palm-left-tip", "kind": "palm", "x": 111, "y": 0, "width": 116, "height": 115, "anchorX": 174.08, "anchorY": 0, "phase": 0.3}, url: asset0.url },
  { ...{"id": "palm-left-long", "kind": "palm", "x": 216, "y": 0, "width": 138, "height": 207, "anchorX": 256.0, "anchorY": 0, "phase": 2.7}, url: asset1.url },
  { ...{"id": "palm-middle", "kind": "palm", "x": 393, "y": 0, "width": 128, "height": 147, "anchorX": 419.84, "anchorY": 0, "phase": 4.9}, url: asset2.url },
  { ...{"id": "palm-right-inner", "kind": "palm", "x": 560, "y": 0, "width": 159, "height": 126, "anchorX": 665.6, "anchorY": 0, "phase": 1.6}, url: asset3.url },
  { ...{"id": "palm-right-long", "kind": "palm", "x": 685, "y": 0, "width": 111, "height": 199, "anchorX": 757.76, "anchorY": 0, "phase": 5.2}, url: asset4.url },
  { ...{"id": "palm-right-outer", "kind": "palm", "x": 882, "y": 0, "width": 142, "height": 160, "anchorX": 901.12, "anchorY": 0, "phase": 3.4}, url: asset5.url },
  { ...{"id": "plant-left-upper", "kind": "plant", "x": 0, "y": 469, "width": 165, "height": 168, "anchorX": 25.6, "anchorY": 645.12, "phase": 2.2}, url: asset6.url },
  { ...{"id": "plant-left-lower", "kind": "plant", "x": 0, "y": 687, "width": 348, "height": 337, "anchorX": 81.92, "anchorY": 1024, "phase": 5.7}, url: asset7.url },
  { ...{"id": "plant-right-lower", "kind": "plant", "x": 714, "y": 887, "width": 310, "height": 137, "anchorX": 1024, "anchorY": 1024, "phase": 0.8}, url: asset8.url },
  { ...{"id": "balloon-gold", "kind": "balloon", "x": 916, "y": 380, "width": 94, "height": 111, "anchorX": 950.272, "anchorY": 488.448, "phase": 0.9}, url: asset9.url },
  { ...{"id": "balloon-blue", "kind": "balloon", "x": 870, "y": 437, "width": 102, "height": 123, "anchorX": 934.912, "anchorY": 561.152, "phase": 3.5}, url: asset10.url },
  { ...{"id": "balloon-red", "kind": "balloon", "x": 939, "y": 483, "width": 85, "height": 111, "anchorX": 994.304, "anchorY": 592.896, "phase": 5.4}, url: asset11.url },
  { ...{"id": "boat-left", "kind": "boat", "x": 534, "y": 321, "width": 125, "height": 38, "anchorX": 587.776, "anchorY": 347.136, "phase": 1.1}, url: asset12.url },
  { ...{"id": "boat-right", "kind": "boat", "x": 702, "y": 341, "width": 98, "height": 38, "anchorX": 745.472, "anchorY": 365.568, "phase": 4.3}, url: asset13.url },
] as const satisfies readonly { id: string; kind: BeachKind; x: number; y: number; width: number; height: number; anchorX: number; anchorY: number; phase: number; url: string }[];
