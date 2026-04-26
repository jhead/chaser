import { LiveStream } from "../types";

export type Cluster = {
  id: string;
  label: string;
  streamIds: string[];
};

export function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function clusterStreams(
  streams: LiveStream[],
  radiusKm = 80
): Cluster[] {
  // Clusters are built as arrays of streams with coords; their label comes
  // from the most-viewed stream's location string.
  const clusterData: { streams: LiveStream[] }[] = [];

  for (const stream of streams) {
    if (stream.lat == null || stream.lng == null) continue;

    let placed = false;
    for (const cluster of clusterData) {
      for (const member of cluster.streams) {
        if (
          member.lat != null &&
          member.lng != null &&
          haversineKm(stream.lat, stream.lng, member.lat, member.lng) <=
            radiusKm
        ) {
          cluster.streams.push(stream);
          placed = true;
          break;
        }
      }
      if (placed) break;
    }

    if (!placed) {
      clusterData.push({ streams: [stream] });
    }
  }

  return clusterData.map((cluster, index) => {
    // Pick the label from the most-viewed stream in the cluster (streams are
    // already sorted by viewers descending from ChasersContext).
    const anchor = cluster.streams.reduce((best, s) =>
      s.viewers > best.viewers ? s : best
    );
    return {
      id: `cluster-${index}`,
      label: anchor.location || anchor.name,
      streamIds: cluster.streams.map((s) => s.id),
    };
  });
}
