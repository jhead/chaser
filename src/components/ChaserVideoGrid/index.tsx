import { useContext, useEffect } from "react";
import styled from "@emotion/styled";
import { ChasersContext } from "../../ctx/ChasersContext";
import { VideoTile } from "../VideoContainer";
import { Cluster } from "../../utils/clustering";
import { useWarnings } from "../../hooks/useWarnings";
import { isInAnyWarning } from "../../utils/geoUtils";

type Props = {
  audioId: string | null;
  onAudioToggle: (id: string) => void;
  spotlightId: string | null;
  onSpotlightChange: (id: string | null) => void;
  clusters: Cluster[];
  activeCluster: string | null;
  regionFilter?: string | null;
};

function gridCols(n: number): number {
  if (n <= 1) return 1;
  if (n === 2) return 2;
  if (n === 3) return 3;
  if (n === 4) return 2;
  if (n === 5) return 3;
  if (n === 6) return 3;
  if (n === 7) return 4;
  if (n === 8) return 4;
  if (n === 9) return 3;
  if (n <= 12) return 4;
  return 5;
}

const THUMB_W = 210;
const THUMB_H = 140;
const GAP = 1;

export const ChaserVideoGrid: React.FC<Props> = ({
  audioId,
  onAudioToggle,
  spotlightId,
  onSpotlightChange,
  clusters,
  activeCluster,
  regionFilter,
}) => {
  const { streams } = useContext(ChasersContext);
  const { warnings } = useWarnings();

  const activeStreamIds: Set<string> | null = activeCluster
    ? new Set(clusters.find((c) => c.id === activeCluster)?.streamIds ?? [])
    : null;

  const visibleStreams = streams
    .filter((s) => (activeStreamIds ? activeStreamIds.has(s.id) : true))
    .filter((s) =>
      regionFilter ? s.location.endsWith(`, ${regionFilter}`) : true
    );

  // Clear stale spotlight when the spotlit stream leaves the visible set
  const spotlitExists = spotlightId !== null && visibleStreams.some((s) => s.id === spotlightId);
  useEffect(() => {
    if (spotlightId !== null && !spotlitExists) {
      onSpotlightChange(null);
    }
  }, [spotlightId, spotlitExists, onSpotlightChange]);

  if (visibleStreams.length === 0) {
    return (
      <Empty>
        <EmptyText>No live streams</EmptyText>
      </Empty>
    );
  }

  const mode: "grid" | "spotlight" = spotlightId !== null && spotlitExists
    ? "spotlight"
    : "grid";

  const cols = gridCols(visibleStreams.length);
  const rows = Math.ceil(visibleStreams.length / cols);

  const thumbnailStreams = visibleStreams.filter((s) => s.id !== spotlightId);

  return (
    <Container $mode={mode} $cols={cols} $rows={rows}>
      {visibleStreams.map((stream) => {
        const isSpotlit = mode === "spotlight" && stream.id === spotlightId;
        const thumbIndex =
          mode === "spotlight" && !isSpotlit
            ? thumbnailStreams.findIndex((s) => s.id === stream.id)
            : 0;

        const warningType =
          stream.lat != null && stream.lng != null
            ? isInAnyWarning(stream.lat, stream.lng, warnings)
            : null;

        return (
          <TileSlot
            key={stream.id}
            $mode={mode}
            $spotlit={isSpotlit}
            $thumbIndex={thumbIndex}
          >
            <VideoTile
              stream={stream}
              muted={audioId !== stream.id}
              active={audioId === stream.id}
              onClick={() =>
                onSpotlightChange(stream.id === spotlightId ? null : stream.id)
              }
              onAudioToggle={() => onAudioToggle(stream.id)}
              thumbnail={mode === "spotlight" && !isSpotlit}
              warningType={warningType}
            />
          </TileSlot>
        );
      })}
    </Container>
  );
};

const Container = styled.div<{
  $mode: "grid" | "spotlight";
  $cols: number;
  $rows: number;
}>`
  width: 100%;
  height: 100%;
  background: #000;
  position: relative;

  ${(p) =>
    p.$mode === "grid" &&
    `
    display: grid;
    grid-template-columns: repeat(${p.$cols}, 1fr);
    grid-template-rows: repeat(${p.$rows}, 1fr);
    gap: 1px;
  `}
`;

const TileSlot = styled.div<{
  $mode: "grid" | "spotlight";
  $spotlit: boolean;
  $thumbIndex: number;
}>`
  ${(p) =>
    p.$mode === "grid"
      ? `display: contents;`
      : `
    position: absolute;
    overflow: hidden;
    ${
      p.$spotlit
        ? `top: 0; left: 0; right: 0; bottom: ${THUMB_H + GAP}px;`
        : `bottom: 0; left: ${p.$thumbIndex * (THUMB_W + GAP)}px; width: ${THUMB_W}px; height: ${THUMB_H}px;`
    }
    > * { width: 100%; height: 100%; }
  `}
`;

const Empty = styled.div`
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const EmptyText = styled.p`
  color: #2a2a2a;
  font-size: 13px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
`;
