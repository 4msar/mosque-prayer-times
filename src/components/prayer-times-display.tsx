import { PrayerIcon } from '@/components/prayer-icon';
import { useNow } from '@/hooks/use-now';
import { prayerKeyLabel, useI18n } from '@/i18n';
import { buildSchedule, PRAYER_NAMES } from '@/lib/prayer-schedule';
import { cn } from '@/lib/utils';
import type { AdhanTimes, PrayerTimes } from '@/types';

export const PrayerTimesDisplay = ({
  prayerTimes,
  adhanTimes,
  calculatedAdhan,
  kind = 'iqamah',
}: {
  prayerTimes: PrayerTimes;
  adhanTimes?: AdhanTimes;
  calculatedAdhan?: PrayerTimes | null;
  kind?: 'iqamah' | 'adhan';
}) => {
  const { t, formatCountdown, formatTimeString } = useI18n();
  const now = useNow(1000);
  const { entries, next, friday } = buildSchedule(prayerTimes, now);

  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      {next?.tomorrow && (
        <p className="border-b bg-muted/60 px-4 py-2 text-xs text-muted-foreground">
          {t('prayer.nextTomorrow', { prayer: t(prayerKeyLabel('fajr')) })}{' '}
          <span className="font-semibold tabular-nums text-foreground">
            {formatCountdown(next.at.diff(now))}
          </span>
        </p>
      )}
      <div className="flex justify-between border-b px-4 py-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
        <span>{t('prayer.column')}</span>
        <span>{kind === 'iqamah' ? t('prayer.iqamah') : t('prayer.adhan')}</span>
      </div>
      <ol aria-label={t('prayer.todayTimes')} className="divide-y">
        {entries.map(({ key, time, status }) => {
          const isNext = status === 'next';
          const isPast = status === 'past';
          const isJummah = key === 'jummah';
          const mosqueAdhan = kind === 'iqamah' ? adhanTimes?.[key] : undefined;
          const calcAdhan =
            kind === 'iqamah' && !mosqueAdhan && !isJummah ? calculatedAdhan?.[key] : undefined;
          const adhan = mosqueAdhan ?? calcAdhan;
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
                  {t(prayerKeyLabel(key))}
                  {isJummah && (
                    <span
                      className={cn(
                        'rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide',
                        isNext ? 'bg-primary-foreground/20' : 'bg-primary text-primary-foreground'
                      )}
                    >
                      {t('prayer.friday')}
                    </span>
                  )}
                </p>
                {isNext ? (
                  <p className="text-xs tabular-nums text-primary-foreground/85">
                    {t('prayer.startsIn', { time: formatCountdown(next!.at.diff(now)) })}
                  </p>
                ) : (
                  <p lang="ar" className="text-xs text-muted-foreground">
                    {PRAYER_NAMES[key].arabic}
                  </p>
                )}
              </div>
              <div className="flex flex-col items-end text-right">
                <span
                  className={cn(
                    'text-base font-semibold tabular-nums',
                    isNext ? 'text-lg' : !isPast && 'text-foreground'
                  )}
                >
                  {formatTimeString(time) || '—'}
                </span>
                {adhan && (
                  <p
                    className={cn(
                      'text-[11px] leading-tight tabular-nums',
                      isNext ? 'text-primary-foreground/85' : 'text-muted-foreground'
                    )}
                  >
                    {mosqueAdhan ? t('prayer.adhan') : t('prayer.calculatedAdhan')} {formatTimeString(adhan)}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      {!friday && prayerTimes.jummah && (
        <p className="flex items-center gap-2 border-t bg-muted/40 px-4 py-2.5 text-xs text-muted-foreground">
          <PrayerIcon prayer="jummah" className="h-3.5 w-3.5" />
          {t('prayer.fridaysOnly', { prayer: t(prayerKeyLabel('jummah')) })}
          <span className="ml-auto font-medium tabular-nums text-foreground">
            {formatTimeString(prayerTimes.jummah)}
            {kind === 'iqamah' && adhanTimes?.jummah && ` · ${t('prayer.adhan')} ${formatTimeString(adhanTimes.jummah)}`}
          </span>
        </p>
      )}
    </div>
  );
};
