import { useContext } from "react";
import styled from "@emotion/styled";
import { ChasersContext } from "../../ctx/ChasersContext";

export const LiveCount: React.FC = () => {
  const { streams } = useContext(ChasersContext);
  if (streams.length === 0) return null;

  return (
    <Badge>
      <Dot />
      {streams.length} live
    </Badge>
  );
};

const Badge = styled.div`
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  color: #666;
  font-weight: 500;
`;

const Dot = styled.span`
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #22c55e;
  box-shadow: 0 0 6px rgba(34, 197, 94, 0.6);
  flex-shrink: 0;
`;
