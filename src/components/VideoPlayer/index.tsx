import Hls from "hls.js";
import { useEffect, useRef } from "react";

export type StreamHealth = "loading" | "playing" | "buffering" | "error";

type Props = {
  src: string;
  muted: boolean;
  onHealthChange: (status: StreamHealth) => void;
};

export const VideoPlayer: React.FC<Props> = ({ src, muted, onHealthChange }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    onHealthChange("loading");

    if (!Hls.isSupported()) {
      if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = src;

        const onLoadedMetadata = () => { onHealthChange("playing"); video.play().catch(() => {}); };
        const onWaiting = () => onHealthChange("buffering");
        const onPlaying = () => onHealthChange("playing");

        video.addEventListener("loadedmetadata", onLoadedMetadata);
        video.addEventListener("waiting", onWaiting);
        video.addEventListener("playing", onPlaying);

        return () => {
          video.removeEventListener("loadedmetadata", onLoadedMetadata);
          video.removeEventListener("waiting", onWaiting);
          video.removeEventListener("playing", onPlaying);
        };
      }
      return;
    }

    const hls = new Hls({ maxBufferLength: 10, maxMaxBufferLength: 15 });
    hls.loadSource(src);
    hls.attachMedia(video);

    hls.on(Hls.Events.MANIFEST_PARSED, () => {
      onHealthChange("playing");
      video.play().catch(() => {});
    });

    hls.on(Hls.Events.ERROR, (_, data) => {
      if (data.fatal) {
        onHealthChange("error");
        hls.destroy();
      } else if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
        onHealthChange("buffering");
      }
    });

    const onWaiting = () => onHealthChange("buffering");
    const onPlaying = () => onHealthChange("playing");
    video.addEventListener("waiting", onWaiting);
    video.addEventListener("playing", onPlaying);

    return () => {
      video.removeEventListener("waiting", onWaiting);
      video.removeEventListener("playing", onPlaying);
      hls.destroy();
    };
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
