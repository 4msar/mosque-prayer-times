import { PrayerIcon } from '@/components/prayer-icon';
import { useNow } from '@/hooks/use-now';
import { buildSchedule, formatCountdown, PRAYER_NAMES } from '@/lib/prayer-schedule';
import { cn } from '@/lib/utils';
import type { PrayerTimes } from '@/types';

export const PrayerTimesDisplay = ({ prayerTimes }: { prayerTimes: PrayerTimes }) => {
  const now = useNow(1000);
  const { entries, next, friday } = buildSchedule(prayerTimes, now);

  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      {next?.tomorrow && (
        <p className="border-b bg-muted/60 px-4 py-2 text-xs text-muted-foreground">
          Next: {PRAYER_NAMES.fajr.label} tomorrow · in{' '}
          <span className="font-semibold tabular-nums text-foreground">
            {formatCountdown(next.at.diff(now))}
          </span>
        </p>
      )}
      <ol aria-label="Today's prayer times" className="divide-y">
        {entries.map(({ key, time, status }) => {
          const isNext = status === 'next';
          const isPast = status === 'past';
          const isJummah = key === 'jummah';
          return (
            <li
              key={key}
              aria-current={isNext ? 'time' : undefined}
              className={cn(
                'relative flex min-h-14 items-center gap-3 px-4 py-2.5 transition-colors',
                isNext && 'bg-primary text-primary-foreground',
                isPast && 'text-muted-foreground opacity-60',
                isJummah && !isNext && 'bg-accent/60'
              )}
            >
              <span
                className={cn(
                  'flex h-9 w-9 shrink-0 items-center justify-center rounded-full',
                  isNext ? 'bg-primary-foreground/15' : 'bg-muted'
                )}
              >
                <PrayerIcon prayer={key} className="h-4.5 w-4.5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 font-medium">
                  {PRAYER_NAMES[key].label}
                  {isJummah && (
                    <span
                      className={cn(
                        'rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide',
                        isNext ? 'bg-primary-foreground/20' : 'bg-primary text-primary-foreground'
                      )}
                    >
                      Friday
                    </span>
                  )}
                </p>
                {isNext ? (
                  <p className="text-xs tabular-nums text-primary-foreground/85">
                    Starts in {formatCountdown(next!.at.diff(now))}
                  </p>
                ) : (
                  <p lang="ar" className="text-xs text-muted-foreground">
                    {PRAYER_NAMES[key].arabic}
                  </p>
                )}
              </div>
              <span
                className={cn(
                  'text-base font-semibold tabular-nums',
                  isNext ? 'text-lg' : !isPast && 'text-foreground'
                )}
              >
                {time || '—'}
              </span>
            </li>
          );
        })}
      </ol>
      {!friday && prayerTimes.jummah && (
        <p className="flex items-center gap-2 border-t bg-muted/40 px-4 py-2.5 text-xs text-muted-foreground">
          <PrayerIcon prayer="jummah" className="h-3.5 w-3.5" />
          {PRAYER_NAMES.jummah.label} (Fridays)
          <span className="ml-auto font-medium tabular-nums text-foreground">
            {prayerTimes.jummah}
          </span>
        </p>
      )}
    </div>
  );
};
