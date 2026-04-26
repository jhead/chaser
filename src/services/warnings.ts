export type WarningType = "tornado" | "svr";

export type Warning = {
  type: WarningType;
  geometry: GeoPolygon | GeoMultiPolygon;
};

type GeoPolygon = {
  type: "Polygon";
  coordinates: number[][][];
};

type GeoMultiPolygon = {
  type: "MultiPolygon";
  coordinates: number[][][][];
};

type NWSAlertFeature = {
  properties: {
    event: string;
  };
  geometry: GeoPolygon | GeoMultiPolygon | null;
};

type NWSAlertCollection = {
  features: NWSAlertFeature[];
};

const TORNADO_URL =
  "https://api.weather.gov/alerts/active?event=Tornado%20Warning&status=actual";
const SVR_URL =
  "https://api.weather.gov/alerts/active?event=Severe%20Thunderstorm%20Warning&status=actual";

async function fetchAlerts(url: string, type: WarningType): Promise<Warning[]> {
  const res = await fetch(url, {
    headers: { Accept: "application/geo+json" },
  });
  if (!res.ok) return [];
  const data: NWSAlertCollection = await res.json();
  const warnings: Warning[] = [];
  for (const feature of data.features) {
    if (!feature.geometry) continue;
    if (
      feature.geometry.type !== "Polygon" &&
      feature.geometry.type !== "MultiPolygon"
    )
      continue;
    warnings.push({ type, geometry: feature.geometry });
  }
  return warnings;
}

export async function getActiveWarnings(): Promise<Warning[]> {
  const [tornadoWarnings, svrWarnings] = await Promise.allSettled([
    fetchAlerts(TORNADO_URL, "tornado"),
    fetchAlerts(SVR_URL, "svr"),
  ]);

  const results: Warning[] = [];
  if (tornadoWarnings.status === "fulfilled") results.push(...tornadoWarnings.value);
  if (svrWarnings.status === "fulfilled") results.push(...svrWarnings.value);
  return results;
}
