import { useI18n } from '@/i18n';
import type { JamaahInfo } from '@/lib/next-jamaah';
import { cn } from '@/lib/utils';
import { useSettingsStore } from '@/store/settings-store';

export function JourneyLine({ info, className }: { info: JamaahInfo; className?: string }) {
  const { t, formatTime } = useI18n();
  const mode = useSettingsStore((s) => s.travelMode);
  if (!info.leaveAt || info.travelMinutes === undefined) return null;

  const status =
    info.status === 'now'
      ? t('journey.leaveNow')
      : info.status === 'late'
        ? t('journey.late')
        : t('journey.leaveBy', { time: formatTime(info.leaveAt) });

  return (
    <span className={cn('flex flex-wrap items-center gap-x-1.5 text-xs', className)}>
      <span
        className={cn(
          'font-semibold',
          info.status === 'now' && 'text-warning-foreground',
          info.status === 'late' && 'text-destructive'
        )}
      >
        {status}
      </span>
      <span className="text-muted-foreground">
        · {t(mode === 'drive' ? 'journey.drive' : 'journey.walk', { n: info.travelMinutes })}
      </span>
    </span>
  );
}
