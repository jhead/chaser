const STATE_ABBR: Record<string, string> = {
  Alabama: "AL", Alaska: "AK", Arizona: "AZ", Arkansas: "AR",
  California: "CA", Colorado: "CO", Connecticut: "CT", Delaware: "DE",
  Florida: "FL", Georgia: "GA", Hawaii: "HI", Idaho: "ID",
  Illinois: "IL", Indiana: "IN", Iowa: "IA", Kansas: "KS",
  Kentucky: "KY", Louisiana: "LA", Maine: "ME", Maryland: "MD",
  Massachusetts: "MA", Michigan: "MI", Minnesota: "MN", Mississippi: "MS",
  Missouri: "MO", Montana: "MT", Nebraska: "NE", Nevada: "NV",
  "New Hampshire": "NH", "New Jersey": "NJ", "New Mexico": "NM",
  "New York": "NY", "North Carolina": "NC", "North Dakota": "ND",
  Ohio: "OH", Oklahoma: "OK", Oregon: "OR", Pennsylvania: "PA",
  "Rhode Island": "RI", "South Carolina": "SC", "South Dakota": "SD",
  Tennessee: "TN", Texas: "TX", Utah: "UT", Vermont: "VT",
  Virginia: "VA", Washington: "WA", "West Virginia": "WV",
  Wisconsin: "WI", Wyoming: "WY",
};

function normalizeLocality(locality: string): string {
  const sep = locality.lastIndexOf(", ");
  if (sep === -1) return locality;
  const suffix = locality.slice(sep + 2).trim();
  const abbr = STATE_ABBR[suffix];
  return abbr ? locality.slice(0, sep + 2) + abbr : locality;
}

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
  location: normalizeLocality(s.Locality ?? ""),
  viewers: s.Viewers ?? 0,
  streamUrl: s.HLS,
  source: "ss" as const,
  lat: s.Latitude,
  lng: s.Longitude,
});
