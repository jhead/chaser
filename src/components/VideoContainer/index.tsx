import styled from "@emotion/styled";
import { keyframes } from "@emotion/react";
import React, { useState } from "react";
import { LiveStream, StreamSource } from "../../types";
import { WarningType } from "../../services/warnings";
import { StreamHealth, VideoPlayer } from "../VideoPlayer/index.tsx";

type Props = {
  stream: LiveStream;
  muted: boolean;
  active: boolean;
  onClick: () => void;
  onAudioToggle: () => void;
  thumbnail?: boolean;
  warningType?: WarningType | null;
};

export const VideoTile: React.FC<Props> = ({
  stream,
  muted,
  active,
  onClick,
  onAudioToggle,
  thumbnail,
  warningType,
}) => {
  const { name, location, viewers, streamUrl } = stream;
  const [health, setHealth] = useState<StreamHealth>("loading");

  return (
    <Tile $active={active} $warningType={warningType ?? null} onClick={onClick}>
      <VideoPlayer src={streamUrl} muted={muted} onHealthChange={setHealth} />
      {health !== "playing" && <HealthDot $health={health} />}
      <Overlay $thumbnail={!!thumbnail}>
        <NameTag $thumbnail={!!thumbnail}>{name}</NameTag>
        <RightMeta>
          {location && <LocationTag>{location}</LocationTag>}
          {viewers > 0 && (
            <ViewersBadge>{viewers.toLocaleString()} viewers</ViewersBadge>
          )}
        </RightMeta>
      </Overlay>
      <SourceBadge $source={stream.source}>
        {stream.source === "lsc" ? "LSC" : "SS"}
      </SourceBadge>
      <AudioButton
        $active={active}
        onClick={(e) => { e.stopPropagation(); onAudioToggle(); }}
        title={active ? "Mute" : "Unmute"}
      >
        {active ? "🔊" : "🔇"}
      </AudioButton>
    </Tile>
  );
};

/* ─── animations ──────────────────────────────────────────── */

const healthPulse = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.3; }
`;

const tornadoPulse = keyframes`
  0%, 100% { box-shadow: 0 0 0 2px #ef4444, 0 0 16px rgba(239,68,68,0.4); }
  50%       { box-shadow: 0 0 0 3px #ef4444, 0 0 28px rgba(239,68,68,0.7); }
`;

const svrPulse = keyframes`
  0%, 100% { box-shadow: 0 0 0 2px #f97316, 0 0 16px rgba(249,115,22,0.4); }
  50%       { box-shadow: 0 0 0 3px #f97316, 0 0 28px rgba(249,115,22,0.7); }
`;

/* ─── styled components ───────────────────────────────────── */

const HEALTH_COLORS: Record<StreamHealth, string> = {
  loading: "#eab308",
  playing: "#22c55e",
  buffering: "#f97316",
  error: "#ef4444",
};

const WARNING_COLORS: Record<WarningType, string> = {
  tornado: "#ef4444",
  svr: "#f97316",
};

const SOURCE_COLORS: Record<StreamSource, string> = {
  lsc: "#0ea5e9",
  ss: "#f97316",
};

const HealthDot = styled.div<{ $health: StreamHealth }>`
  position: absolute;
  top: 7px;
  right: 7px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: ${(p) => HEALTH_COLORS[p.$health]};
  pointer-events: none;
  z-index: 2;
  filter: drop-shadow(0 1px 3px rgba(0, 0, 0, 0.7));
  animation: ${(p) =>
    p.$health === "loading" || p.$health === "buffering"
      ? `${healthPulse} 1.2s ease-in-out infinite`
      : "none"};
`;

const Tile = styled.div<{ $active: boolean; $warningType: WarningType | null }>`
  position: relative;
  overflow: hidden;
  background: #0d0d0d;
  cursor: pointer;
  outline: ${(p) =>
    p.$warningType
      ? `2px solid ${WARNING_COLORS[p.$warningType]}`
      : p.$active
        ? "2px solid #3b82f6"
        : "1px solid #111"};
  outline-offset: -1px;
  transition: outline-color 150ms ease;
  animation: ${(p) =>
    p.$warningType === "tornado"
      ? `${tornadoPulse} 1.4s ease-in-out infinite`
      : p.$warningType === "svr"
        ? `${svrPulse} 1.4s ease-in-out infinite`
        : "none"};

  &:hover::after {
    content: "";
    position: absolute;
    inset: 0;
    background: rgba(255, 255, 255, 0.03);
    pointer-events: none;
  }
`;

const Overlay = styled.div<{ $thumbnail: boolean }>`
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: ${(p) => (p.$thumbnail ? "12px 6px 5px" : "20px 8px 7px")};
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.72));
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  pointer-events: none;
  gap: 6px;
`;

const NameTag = styled.span<{ $thumbnail: boolean }>`
  font-size: ${(p) => (p.$thumbnail ? "9px" : "11px")};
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

const AudioButton = styled.button<{ $active: boolean }>`
  position: absolute;
  top: 7px;
  right: 7px;
  font-size: 13px;
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  filter: drop-shadow(0 1px 4px rgba(0, 0, 0, 0.9));
  opacity: ${(p) => (p.$active ? 1 : 0)};
  transition: opacity 150ms ease;

  ${Tile}:hover & {
    opacity: 0.7;
  }

  &:hover {
    opacity: 1 !important;
  }
`;
