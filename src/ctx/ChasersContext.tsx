import React, { PropsWithChildren, useEffect, useState } from "react";
import { LiveStream } from "../types";
import { getChasers } from "../services/chasers";
import { getSevereStudiosStreams, toStream } from "../services/severestudios";

type StreamsCtx = { streams: LiveStream[] };

export const ChasersContext = React.createContext<StreamsCtx>({ streams: [] });

export const WithChasers: React.FC<PropsWithChildren> = ({ children }) => {
  const [streams, setStreams] = useState<LiveStream[]>([]);

  const refresh = async () => {
    try {
      const [lscResult, ssResult] = await Promise.allSettled([
        getChasers(),
        getSevereStudiosStreams(),
      ]);

      const all: LiveStream[] = [];

      if (lscResult.status === "fulfilled") {
        lscResult.value.features
          .filter((c) => c.properties.stream_status)
          .forEach((c) =>
            all.push({
              id: c.properties.id,
              name: c.properties.name,
              location: c.properties.location,
              viewers: c.properties.viewers,
              streamUrl: `https://edge.livestormchasing.com/hls/${c.properties.stream_id}/index.m3u8`,
              source: "lsc" as const,
              lat: c.geometry.coordinates[1],
              lng: c.geometry.coordinates[0],
            })
          );
      }

      if (ssResult.status === "fulfilled") {
        ssResult.value
          .filter((s) => s.IsStreaming)
          .forEach((s) => all.push(toStream(s)));
      }

      all.sort((a, b) => b.viewers - a.viewers);
      setStreams(all);
    } catch {
      // keep previous list on transient error
    }
  };

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, 5000);
    return () => clearInterval(id);
  }, []);

  return (
    <ChasersContext.Provider value={{ streams }}>{children}</ChasersContext.Provider>
  );
};
