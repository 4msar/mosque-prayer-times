import { useEffect, useState } from 'react';

export function useGeoPermission() {
  const [state, setState] = useState<PermissionState | 'unsupported'>(() =>
    'permissions' in navigator ? 'prompt' : 'unsupported'
  );

  useEffect(() => {
    if (!('permissions' in navigator)) return;
    let status: PermissionStatus | undefined;
    const onChange = () => status && setState(status.state);
    navigator.permissions
      .query({ name: 'geolocation' })
      .then((s) => {
        status = s;
        setState(s.state);
        s.addEventListener('change', onChange);
      })
      .catch(() => setState('unsupported'));
    return () => status?.removeEventListener('change', onChange);
  }, []);

  return state;
}
