import song from "@/assets/khaid-for-you.mp3.asset.json";

export type MusicTrack = { title: string; artist: string; url: string };
export const ROOM_PLAYLIST: readonly MusicTrack[] = [
  { title: "For You", artist: "Khaid", url: song.url },
];

export function nextTrackIndex(current: number, count: number) {
  return count > 0 ? (current + 1) % count : 0;
}