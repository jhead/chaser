import Hls from "hls.js";
import { useEffect, useRef } from "react";

type Props = {
  src: string;
  muted: boolean;
};

export const VideoPlayer: React.FC<Props> = ({ src, muted }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (!Hls.isSupported()) {
      if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = src;
        video.addEventListener("loadedmetadata", () => video.play().catch(() => {}));
      }
      return;
    }

    const hls = new Hls({ maxBufferLength: 10, maxMaxBufferLength: 15 });
    hls.loadSource(src);
    hls.attachMedia(video);
    hls.on(Hls.Events.MANIFEST_PARSED, () => video.play().catch(() => {}));
    hls.on(Hls.Events.ERROR, (_, data) => {
      if (data.fatal) hls.destroy();
    });

    return () => hls.destroy();
  }, [src]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = muted;
    if (!muted) video.volume = 0.8;
  }, [muted]);

  return (
    <video
      ref={videoRef}
      muted
      playsInline
      style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
    />
  );
};
