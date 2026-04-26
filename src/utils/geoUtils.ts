import { Warning, WarningType } from "../services/warnings";

/**
 * Ray casting algorithm to determine if a point (lat, lng) is inside a polygon.
 * The polygon is an array of [lng, lat] coordinate pairs (GeoJSON order).
 */
export function pointInPolygon(lat: number, lng: number, polygon: number[][]): boolean {
  let inside = false;
  const n = polygon.length;

  for (let i = 0, j = n - 1; i < n; j = i++) {
    const xi = polygon[i][0]; // lng
    const yi = polygon[i][1]; // lat
    const xj = polygon[j][0];
    const yj = polygon[j][1];

    const intersects =
      yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi;

    if (intersects) inside = !inside;
  }

  return inside;
}

/**
 * Checks whether a point is inside any ring of a warning's geometry.
 * For MultiPolygon, tests all polygons. Only tests the outer ring (index 0)
 * of each polygon — NWS warning polygons do not have holes in practice.
 */
export function isInAnyWarning(
  lat: number,
  lng: number,
  warnings: Warning[]
): WarningType | null {
  // Check tornado first so that a tornado warning takes priority over SVR
  const tornadoFirst = [
    ...warnings.filter((w) => w.type === "tornado"),
    ...warnings.filter((w) => w.type === "svr"),
  ];

  for (const warning of tornadoFirst) {
    const { geometry } = warning;

    if (geometry.type === "Polygon") {
      const outerRing = geometry.coordinates[0];
      if (pointInPolygon(lat, lng, outerRing)) return warning.type;
    } else if (geometry.type === "MultiPolygon") {
      for (const polygon of geometry.coordinates) {
        const outerRing = polygon[0];
        if (pointInPolygon(lat, lng, outerRing)) return warning.type;
      }
    }
  }

  return null;
}
