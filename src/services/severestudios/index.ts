type SSStreamer = {
  HLS: string;
  User: { UserName: string; FirstName: string; LastName: string };
  IsStreaming: boolean;
  Latitude?: number;
  Longitude?: number;
  Locality?: string;
  Viewers?: number;
};

type SSResponse = { streamers: SSStreamer[] };

export const getSevereStudiosStreams = async (): Promise<SSStreamer[]> => {
  const res = await fetch("https://api.severestudios.com/v1/livechase.json");
  const data: SSResponse = await res.json();
  return data.streamers ?? [];
};

export const toStream = (s: SSStreamer) => ({
  id: `ss-${s.User.UserName}`,
  name: [s.User.FirstName, s.User.LastName]
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : w))
    .join(" "),
  location: s.Locality ?? "",
  viewers: s.Viewers ?? 0,
  streamUrl: s.HLS,
  source: "ss" as const,
  lat: s.Latitude,
  lng: s.Longitude,
});
