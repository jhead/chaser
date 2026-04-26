import styled from "@emotion/styled";
import "leaflet/dist/leaflet.css";
import { useContext } from "react";
import { CircleMarker, MapContainer, Popup, TileLayer } from "react-leaflet";
import { ChasersContext } from "../../ctx/ChasersContext";

type Props = {
  onClose: () => void;
};

export const MapPanel: React.FC<Props> = ({ onClose }) => {
  const { streams } = useContext(ChasersContext);
  const mapped = streams.filter((s) => s.lat != null && s.lng != null);

  return (
    <Panel>
      <PanelHeader>
        <HeaderTitle>Chasers</HeaderTitle>
        <CloseBtn onClick={onClose} aria-label="Close map">✕</CloseBtn>
      </PanelHeader>
      <MapWrap>
        <MapContainer
          center={[39, -98]}
          zoom={4}
          style={{ height: "100%", width: "100%" }}
          zoomControl={true}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution="&copy; OpenStreetMap &copy; CARTO"
          />
          {mapped.map((stream) => (
            <CircleMarker
              key={stream.id}
              center={[stream.lat!, stream.lng!]}
              radius={5}
              pathOptions={{
                fillColor: "#3b82f6",
                color: "#1d4ed8",
                fillOpacity: 0.9,
                weight: 1.5,
              }}
            >
              <Popup>
                <strong>{stream.name}</strong>
                {stream.location && <><br />{stream.location}</>}
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </MapWrap>
    </Panel>
  );
};

const Panel = styled.div`
  position: absolute;
  bottom: 16px;
  right: 16px;
  width: 320px;
  height: 300px;
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid #222;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.7);
  z-index: 100;
  display: flex;
  flex-direction: column;
`;

const PanelHeader = styled.div`
  background: #0d0d0d;
  padding: 8px 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #1a1a1a;
  flex-shrink: 0;
`;

const HeaderTitle = styled.span`
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.1em;
  color: #555;
  text-transform: uppercase;
`;

const MapWrap = styled.div`
  flex: 1;
  overflow: hidden;
`;

const CloseBtn = styled.button`
  background: none;
  border: none;
  color: #444;
  cursor: pointer;
  font-size: 14px;
  padding: 2px 5px;
  line-height: 1;
  border-radius: 4px;
  transition: all 100ms ease;

  &:hover {
    color: #fff;
    background: #1e1e1e;
  }
`;
