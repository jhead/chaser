import styled from "@emotion/styled";
import React from "react";
import { LiveStream, StreamSource } from "../../types";
import { VideoPlayer } from "../VideoPlayer/index.tsx";

type Props = {
  stream: LiveStream;
  muted: boolean;
  active: boolean;
  onClick: () => void;
};

export const VideoTile: React.FC<Props> = ({ stream, muted, active, onClick }) => {
  const { name, location, viewers, streamUrl } = stream;

  return (
    <Tile $active={active} onClick={onClick}>
      <VideoPlayer src={streamUrl} muted={muted} />
      <Overlay>
        <NameTag>{name}</NameTag>
        <RightMeta>
          {location && <LocationTag>{location}</LocationTag>}
          {viewers > 0 && <ViewersBadge>{viewers.toLocaleString()} viewers</ViewersBadge>}
        </RightMeta>
      </Overlay>
      <SourceBadge $source={stream.source}>
        {stream.source === "lsc" ? "LSC" : "SS"}
      </SourceBadge>
      <AudioHint $active={active}>{active ? "🔊" : "🔇"}</AudioHint>
    </Tile>
  );
};

const Tile = styled.div<{ $active: boolean }>`
  position: relative;
  overflow: hidden;
  background: #0d0d0d;
  cursor: pointer;
  outline: ${(p) => (p.$active ? "2px solid #3b82f6" : "1px solid #111")};
  outline-offset: -1px;
  transition: outline-color 150ms ease;

  &:hover::after {
    content: "";
    position: absolute;
    inset: 0;
    background: rgba(255, 255, 255, 0.03);
    pointer-events: none;
  }
`;

const Overlay = styled.div`
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20px 8px 7px;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.72));
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  pointer-events: none;
  gap: 6px;
`;

const NameTag = styled.span`
  font-size: 11px;
  font-weight: 600;
  color: #fff;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.9);
  line-height: 1.3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex-shrink: 1;
`;

const RightMeta = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
  flex-shrink: 0;
`;

const LocationTag = styled.span`
  font-size: 9px;
  color: #bbb;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.9);
  white-space: nowrap;
`;

const ViewersBadge = styled.span`
  font-size: 9px;
  color: #999;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.9);
`;

const SOURCE_COLORS: Record<StreamSource, string> = {
  lsc: "#0ea5e9",
  ss: "#f97316",
};

const SourceBadge = styled.div<{ $source: StreamSource }>`
  position: absolute;
  top: 7px;
  left: 7px;
  font-size: 8px;
  font-weight: 700;
  letter-spacing: 0.08em;
  padding: 2px 5px;
  border-radius: 3px;
  background: ${(p) => SOURCE_COLORS[p.$source]};
  color: #fff;
  pointer-events: none;
  opacity: 0.85;
`;

const AudioHint = styled.div<{ $active: boolean }>`
  position: absolute;
  top: 7px;
  right: 7px;
  font-size: 13px;
  filter: drop-shadow(0 1px 4px rgba(0, 0, 0, 0.9));
  pointer-events: none;
  opacity: ${(p) => (p.$active ? 1 : 0)};
  transition: opacity 150ms ease;

  ${Tile}:hover & {
    opacity: 1;
  }
`;
