import { useContext, useMemo, useState } from "react";
import "./App.css";
import styled from "@emotion/styled";
import { ChaserVideoGrid } from "./components/ChaserVideoGrid";
import { MapPanel } from "./components/ChaserMap";
import { LiveCount } from "./components/LiveCount";
import { RegionFilter } from "./components/RegionFilter";
import { WithChasers, ChasersContext } from "./ctx/ChasersContext";
import { ClusterBar } from "./components/ClusterBar";
import { clusterStreams, Cluster } from "./utils/clustering";

function AppInner() {
  const [mapOpen, setMapOpen] = useState(false);
  const [audioId, setAudioId] = useState<string | null>(null);
  const [spotlightId, setSpotlightId] = useState<string | null>(null);
  const [activeCluster, setActiveCluster] = useState<string | null>(null);
  const [regionFilter, setRegionFilter] = useState<string | null>(null);

  const { streams } = useContext(ChasersContext);

  const clusters: Cluster[] = useMemo(
    () => clusterStreams(streams),
    [streams]
  );

  const toggleAudio = (id: string) =>
    setAudioId((prev) => (prev === id ? null : id));

  return (
    <Shell>
      <Bar>
        <Brand>CHASER</Brand>
        <LiveCount />
        <RegionFilter
          streams={streams}
          value={regionFilter}
          onChange={setRegionFilter}
        />
        <Spacer />
        <MapButton $active={mapOpen} onClick={() => setMapOpen((v) => !v)}>
          Map
        </MapButton>
      </Bar>
      <ClusterBar
        clusters={clusters}
        activeCluster={activeCluster}
        onSelect={setActiveCluster}
      />
      <Stage>
        <ChaserVideoGrid
          audioId={audioId}
          onAudioToggle={toggleAudio}
          spotlightId={spotlightId}
          onSpotlightChange={setSpotlightId}
          clusters={clusters}
          activeCluster={activeCluster}
          regionFilter={regionFilter}
        />
        {mapOpen && <MapPanel onClose={() => setMapOpen(false)} />}
      </Stage>
    </Shell>
  );
}

export default function App() {
  return (
    <WithChasers>
      <AppInner />
    </WithChasers>
  );
}

const Shell = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #000;
  color: #fff;
  font-family: system-ui, -apple-system, sans-serif;
`;

const Bar = styled.header`
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 0 14px;
  height: 42px;
  background: #080808;
  border-bottom: 1px solid #181818;
  flex-shrink: 0;
`;

const Brand = styled.span`
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.22em;
  color: #fff;
`;

const Spacer = styled.div`
  flex: 1;
`;

const MapButton = styled.button<{ $active: boolean }>`
  padding: 4px 11px;
  border-radius: 5px;
  font-size: 11px;
  font-weight: 500;
  cursor: pointer;
  border: 1px solid ${(p) => (p.$active ? "#3b82f6" : "#252525")};
  background: ${(p) => (p.$active ? "rgba(59,130,246,0.15)" : "transparent")};
  color: ${(p) => (p.$active ? "#60a5fa" : "#555")};
  transition: all 120ms ease;
  letter-spacing: 0.04em;

  &:hover {
    border-color: #3b82f6;
    color: #93c5fd;
  }
`;

const Stage = styled.main`
  flex: 1;
  position: relative;
  overflow: hidden;
  min-height: 0;
`;
