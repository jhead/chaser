import { useEffect, useState } from "react";
import { Warning, getActiveWarnings } from "../services/warnings";

const REFRESH_INTERVAL_MS = 60_000;

export function useWarnings(): { warnings: Warning[] } {
  const [warnings, setWarnings] = useState<Warning[]>([]);

  useEffect(() => {
    let cancelled = false;

    const fetch = async () => {
      try {
        const data = await getActiveWarnings();
        if (!cancelled) setWarnings(data);
      } catch {
        // keep previous list on transient error
      }
    };

    fetch();
    const id = setInterval(fetch, REFRESH_INTERVAL_MS);

    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  return { warnings };
}
