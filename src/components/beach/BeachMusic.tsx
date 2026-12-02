import { useCallback, useEffect, useRef, useState } from "react";
import { Music2, Pause } from "lucide-react";
import { Button } from "@/components/ui/button";
import song from "@/assets/khaid-for-you.mp3.asset.json";

export function BeachMusic() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const waitingForGesture = useRef(false);
  const pending = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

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

  const label = failed ? "Music unavailable" : playing ? "Pause music" : "Play For You by Khaid";

  return (
    <>
      <audio
        ref={audioRef}
        src={song.url}
        loop
        preload="auto"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => { waitingForGesture.current = false; setFailed(true); }}
      />
      <Button
        type="button"
        variant="secondary"
        size="icon"
        className="absolute bottom-3 right-3 z-20 h-11 w-11 rounded-full bg-note-off/90 text-ink shadow-md hover:bg-note-on"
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
    </>
  );
}