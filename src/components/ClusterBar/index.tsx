import styled from "@emotion/styled";
import { Cluster } from "../../utils/clustering";

type Props = {
  clusters: Cluster[];
  activeCluster: string | null;
  onSelect: (clusterId: string | null) => void;
};

export const ClusterBar: React.FC<Props> = ({
  clusters,
  activeCluster,
  onSelect,
}) => {
  if (clusters.length < 2) return null;

  return (
    <Bar>
      <Pill $active={activeCluster === null} onClick={() => onSelect(null)}>
        All
      </Pill>
      {clusters.map((cluster) => (
        <Pill
          key={cluster.id}
          $active={activeCluster === cluster.id}
          onClick={() =>
            onSelect(activeCluster === cluster.id ? null : cluster.id)
          }
        >
          {cluster.label} · {cluster.streamIds.length}
        </Pill>
      ))}
    </Bar>
  );
};

const Bar = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 0 14px;
  height: 32px;
  background: #0a0a0a;
  border-bottom: 1px solid #181818;
  flex-shrink: 0;
  overflow-x: auto;
  scrollbar-width: none;
  &::-webkit-scrollbar {
    display: none;
  }
`;

const Pill = styled.button<{ $active: boolean }>`
  display: inline-flex;
  align-items: center;
  padding: 2px 9px;
  border-radius: 20px;
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.03em;
  white-space: nowrap;
  cursor: pointer;
  flex-shrink: 0;
  border: 1px solid ${(p) => (p.$active ? "#3b82f6" : "#282828")};
  background: ${(p) => (p.$active ? "rgba(59,130,246,0.18)" : "transparent")};
  color: ${(p) => (p.$active ? "#60a5fa" : "#666")};
  transition: border-color 120ms ease, color 120ms ease, background 120ms ease;

  &:hover {
    border-color: #3b82f6;
    color: #93c5fd;
  }
`;
