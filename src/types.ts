export type StreamSource = "lsc" | "ss";

export type LiveStream = {
  id: string;
  name: string;
  location: string;
  viewers: number;
  streamUrl: string;
  source: StreamSource;
  lat?: number;
  lng?: number;
};
