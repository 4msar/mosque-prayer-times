import dayjs from '@/lib/dayjs';
import { useEffect, useState } from 'react';

export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => dayjs());
  useEffect(() => {
    const id = window.setInterval(() => setNow(dayjs()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}
