'use client';

import { useState, useEffect, useCallback } from 'react';

interface HealthStatus {
  provider: string;
  ok: boolean;
  detail: string;
  ffmpeg: boolean;
}

export function useProviderHealth() {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const check = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/health');
      if (!res.ok) throw new Error(`Health check failed: ${res.status}`);
      const data = await res.json() as HealthStatus;
      setHealth(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    check();
  }, [check]);

  return { health, isLoading, error, refresh: check };
}
