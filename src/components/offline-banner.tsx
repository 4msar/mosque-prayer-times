import { useOnlineStatus } from '@/hooks/use-online-status';
import { useT } from '@/i18n';
import { WifiOff } from 'lucide-react';

export function OfflineBanner() {
  const t = useT();
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed inset-x-0 bottom-0 z-50 flex items-center justify-center gap-2 bg-foreground px-4 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] text-xs font-medium text-background print:hidden"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden />
      {t('offline.banner')}
    </div>
  );
}
