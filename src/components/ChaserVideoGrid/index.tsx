import { useContext } from "react";
import styled from "@emotion/styled";
import { ChasersContext } from "../../ctx/ChasersContext";
import { VideoTile } from "../VideoContainer";

type Props = {
  audioId: string | null;
  onAudioToggle: (id: string) => void;
};

function gridCols(n: number): number {
  if (n <= 1) return 1;
  if (n === 2) return 2;
  if (n === 3) return 3;
  if (n === 4) return 2;  // 2×2
  if (n === 5) return 3;  // 3+2
  if (n === 6) return 3;  // 3×2
  if (n === 7) return 4;  // 4+3
  if (n === 8) return 4;  // 4×2
  if (n === 9) return 3;  // 3×3
  if (n <= 12) return 4;  // 4×3
  return 5;
}

export const ChaserVideoGrid: React.FC<Props> = ({ audioId, onAudioToggle }) => {
  const { streams } = useContext(ChasersContext);

  if (streams.length === 0) {
    return (
      <Empty>
        <EmptyText>No live streams</EmptyText>
      </Empty>
    );
  }

  const cols = gridCols(streams.length);
  const rows = Math.ceil(streams.length / cols);

  return (
    <Grid $cols={cols} $rows={rows}>
      {streams.map((stream) => (
        <VideoTile
          key={stream.id}
          stream={stream}
          muted={audioId !== stream.id}
          active={audioId === stream.id}
          onClick={() => onAudioToggle(stream.id)}
        />
      ))}
    </Grid>
  );
};

const Grid = styled.div<{ $cols: number; $rows: number }>`
  display: grid;
  grid-template-columns: repeat(${(p) => p.$cols}, 1fr);
  grid-template-rows: repeat(${(p) => p.$rows}, 1fr);
  width: 100%;
  height: 100%;
  background: #000;
  gap: 1px;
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
