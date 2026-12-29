import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';

// Loads data while a screen is visible and refreshes it every few seconds,
// so both phones see status changes without pulling to refresh.
export function useLive<T>(fetcher: () => Promise<T>, everyMs = 8000) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const latest = useRef(0);

  const reload = useCallback(async () => {
    const request = ++latest.current;
    try {
      const result = await fetcher();
      if (request === latest.current) {
        setData(result);
        setError(null);
      }
    } catch (err) {
      if (request === latest.current) {
        setError(err instanceof Error ? err.message : 'Could not load.');
      }
    }
  }, [fetcher]);

  useFocusEffect(
    useCallback(() => {
      reload();
      const timer = setInterval(reload, everyMs);
      return () => clearInterval(timer);
    }, [reload, everyMs]),
  );

  const pull = async () => {
    setRefreshing(true);
    await reload();
    setRefreshing(false);
  };

  return { data, error, reload, refreshing, pull, loading: !data && !error };
}
