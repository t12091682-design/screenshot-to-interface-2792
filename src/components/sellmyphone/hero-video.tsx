import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";

export function HeroVideo({ src, poster, reduced }: { src: string; poster: string; reduced: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video || reduced || failed) return;
    let visible = true;
    const sync = () => {
      if (paused || !visible || document.hidden) video.pause();
      else void video.play().catch(() => setPlaying(false));
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false;
      sync();
    }, { threshold: 0.05 });
    observer.observe(video);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      video.pause();
    };
  }, [paused, reduced, failed]);

  return (
    <>
      <div className="hero-device-background" aria-hidden="true">
        {reduced || failed ? (
          <img src={poster} alt="" />
        ) : (
          <video ref={ref} src={src} poster={poster} muted loop playsInline preload="metadata"
            onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setFailed(true)} />
        )}
      </div>
      {!reduced && !failed && (
        <Button className="hero-video-control" variant="outline" size="icon"
          aria-label={playing ? "Pause device animation" : "Play device animation"}
          title={playing ? "Pause device animation" : "Play device animation"}
          onClick={() => {
            setPaused(playing);
            if (!playing) void ref.current?.play().catch(() => setPlaying(false));
          }}>
          {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
        </Button>
      )}
    </>
  );
}