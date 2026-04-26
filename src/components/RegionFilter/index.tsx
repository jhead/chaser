import styled from "@emotion/styled";
import { LiveStream } from "../../types";

type Props = {
  streams: LiveStream[];
  value: string | null;
  onChange: (region: string | null) => void;
};

function extractState(location: string): string | null {
  const lastComma = location.lastIndexOf(", ");
  if (lastComma === -1) return null;
  const abbr = location.slice(lastComma + 2).trim();
  // Only accept exactly 2 uppercase letters (US state abbreviation)
  return /^[A-Z]{2}$/.test(abbr) ? abbr : null;
}

export const RegionFilter: React.FC<Props> = ({ streams, value, onChange }) => {
  const states = Array.from(
    new Set(
      streams
        .map((s) => extractState(s.location))
        .filter((s): s is string => s !== null)
    )
  ).sort();

  // No point rendering a filter when there's only one (or zero) unique states
  if (states.length <= 1) return null;

  return (
    <Row>
      <Pill $active={value === null} onClick={() => onChange(null)}>
        All
      </Pill>
      {states.map((state) => (
        <Pill
          key={state}
          $active={value === state}
          onClick={() => onChange(value === state ? null : state)}
        >
          {state}
        </Pill>
      ))}
    </Row>
  );
};

const Row = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
`;

const Pill = styled.button<{ $active: boolean }>`
  height: 22px;
  padding: 0 8px;
  font-size: 10px;
  font-weight: 500;
  border-radius: 4px;
  cursor: pointer;
  letter-spacing: 0.04em;
  border: 1px solid ${(p) => (p.$active ? "#3b82f6" : "#252525")};
  background: ${(p) => (p.$active ? "rgba(59,130,246,0.15)" : "transparent")};
  color: ${(p) => (p.$active ? "#60a5fa" : "#555")};
  transition: all 120ms ease;
  white-space: nowrap;

  &:hover {
    border-color: #3b82f6;
    color: #93c5fd;
  }
`;
