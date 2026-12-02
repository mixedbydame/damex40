import { useCallback, useEffect, useRef, useState } from "react";
import { Music2, Pause, SkipForward } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ROOM_PLAYLIST, nextTrackIndex, type MusicTrack } from "@/lib/playlist";

export function BeachMusic({ tracks = ROOM_PLAYLIST }: { tracks?: readonly MusicTrack[] }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const waitingForGesture = useRef(false);
  const pending = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const resumeAfterChange = useRef(false);
  const track = tracks[trackIndex] ?? tracks[0];

  const start = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || pending.current) return;
    pending.current = true;
    waitingForGesture.current = false;
    try {
      await audio.play();
    } catch {
      // Audible autoplay is often blocked until a visitor interacts.
      waitingForGesture.current = true;
    } finally {
      pending.current = false;
    }
  }, []);

  useEffect(() => {
    void start();
    const unlock = () => {
      if (waitingForGesture.current) void start();
    };
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, [start]);

  useEffect(() => {
    if (resumeAfterChange.current) {
      resumeAfterChange.current = false;
      void start();
    }
  }, [trackIndex, start]);

  const next = (continuePlaying: boolean) => {
    if (tracks.length < 2) return;
    resumeAfterChange.current = continuePlaying;
    waitingForGesture.current = false;
    setFailed(false);
    setTrackIndex((current) => nextTrackIndex(current, tracks.length));
  };

  const label = failed ? "Music unavailable" : playing ? "Pause music" : `Play ${track?.title ?? "music"}${track ? ` by ${track.artist}` : ""}`;

  return (
    <>
      <audio
        ref={audioRef}
        src={track?.url}
        loop={tracks.length === 1}
        preload="auto"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => next(true)}
        onError={() => { waitingForGesture.current = false; setFailed(true); }}
      />
      <div className="absolute bottom-3 right-3 z-20 flex items-center gap-2" role="group" aria-label="Music controls">
      <Button
        type="button"
        variant="secondary"
        size="icon"
        className="h-11 w-11 rounded-full bg-note-off/90 text-ink shadow-md hover:bg-note-on"
        aria-label={label}
        title={label}
        disabled={failed}
        onPointerDown={(event) => event.stopPropagation()}
        onKeyDown={(event) => event.stopPropagation()}
        onClick={() => {
          if (playing) {
            waitingForGesture.current = false;
            audioRef.current?.pause();
          } else {
            void start();
          }
        }}
      >
        {playing ? <Pause aria-hidden="true" /> : <Music2 aria-hidden="true" />}
      </Button>
      <Button
        type="button" variant="secondary" size="icon"
        className="h-11 w-11 rounded-full bg-note-off/90 text-ink shadow-md hover:bg-note-on"
        aria-label="Next song" title={tracks.length > 1 ? "Next song" : "Next song — awaiting more songs"}
        disabled={tracks.length < 2}
        onPointerDown={(event) => event.stopPropagation()}
        onKeyDown={(event) => event.stopPropagation()}
        onClick={() => next(playing)}
      ><SkipForward aria-hidden="true" /></Button>
      </div>
    </>
  );
}