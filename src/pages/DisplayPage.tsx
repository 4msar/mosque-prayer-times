import { MosqueDetailsLink } from '@/components/mosque-details-link';
import { PrayerIcon } from '@/components/prayer-icon';
import { useMosqueDetails } from '@/hooks/use-mosque-details';
import { useMosqueSchedule } from '@/hooks/use-mosque-schedule';
import { useNow } from '@/hooks/use-now';
import { usePrayerDetails } from '@/hooks/use-prayer-details';
import { prayerKeyLabel, useI18n } from '@/i18n';
import { buildSchedule } from '@/lib/prayer-schedule';
import { cn } from '@/lib/utils';
import { useSettingsStore } from '@/store/settings-store';
import { ArrowLeft, Maximize, Minimize } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

function useWakeLock() {
  useEffect(() => {
    let lock: WakeLockSentinel | null = null;
    let released = false;
    const request = async () => {
      try {
        lock = (await navigator.wakeLock?.request('screen')) ?? null;
      } catch {
        lock = null;
      }
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible' && !released) request();
    };
    request();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      released = true;
      document.removeEventListener('visibilitychange', onVisible);
      lock?.release().catch(() => undefined);
    };
  }, []);
}

function useFullscreen() {
  const [active, setActive] = useState(() => !!document.fullscreenElement);
  useEffect(() => {
    const onChange = () => setActive(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);
  const toggle = () =>
    (document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen()
    ).catch(() => undefined);
  return { active, toggle, supported: !!document.fullscreenEnabled };
}

export default function DisplayPage() {
  const { placeId = '' } = useParams<{ placeId: string }>();
  const { t, date, formatTime, formatTimeString, formatCountdown } = useI18n();
  const now = useNow(1000);
  const bookmark = useSettingsStore((s) => s.bookmarks.find((b) => b.placeId === placeId));
  const { data: details, isLoading: detailsLoading } = usePrayerDetails(placeId);
  const { data: place } = useMosqueDetails(detailsLoading || details ? null : placeId);
  const schedule = useMosqueSchedule(placeId, {
    latitude: place?.location?.lat() ?? bookmark?.latitude,
    longitude: place?.location?.lng() ?? bookmark?.longitude,
  });
  const fullscreen = useFullscreen();
  useWakeLock();

  const name = details?.name || place?.displayName || bookmark?.name || '';
  const times = schedule.prayerTimes;
  const { entries, next } = times ? buildSchedule(times, now) : { entries: [], next: null };
  const isAdhan = schedule.source === 'aladhan';

  useEffect(() => {
    document.title = `${name || t('display.title')} - ${t('app.name')}`;
  }, [name, t]);

  return (
    <div className="dark flex min-h-dvh flex-col bg-background p-6 text-foreground sm:p-10">
      <div className="flex items-center gap-3">
        <Link
          to={`/mosque/${placeId}`}
          aria-label={t('common.back')}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-xl font-semibold sm:text-3xl">{name}</h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            {date(now).format('dddd, D MMMM YYYY')}
          </p>
          <MosqueDetailsLink placeId={placeId} name={name} />
        </div>
        <p className="text-3xl font-semibold tabular-nums sm:text-5xl">{formatTime(now)}</p>
        {fullscreen.supported && (
          <button
            type="button"
            onClick={fullscreen.toggle}
            aria-label={fullscreen.active ? t('display.exitFullscreen') : t('display.fullscreen')}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            {fullscreen.active ? (
              <Minimize className="h-5 w-5" />
            ) : (
              <Maximize className="h-5 w-5" />
            )}
          </button>
        )}
      </div>

      <section className="flex flex-1 flex-col items-center justify-center py-8 text-center">
        {next ? (
          <>
            <p className="text-lg uppercase tracking-widest text-muted-foreground sm:text-2xl">
              {t(isAdhan ? 'display.nextAdhan' : 'display.nextJamaah', {
                prayer: t(prayerKeyLabel(next.key)),
              })}
            </p>
            <p className="mt-2 text-7xl font-bold tabular-nums text-primary sm:text-[10rem] sm:leading-none">
              {formatTime(next.at)}
            </p>
            <p className="mt-4 text-2xl tabular-nums sm:text-4xl">
              {t('display.in', { time: formatCountdown(next.at.diff(now)) })}
            </p>
          </>
        ) : (
          <p className="text-xl text-muted-foreground">
            {schedule.isLoading ? t('common.loading') : t('details.noTimes')}
          </p>
        )}
      </section>

      {entries.length > 0 && (
        <ol className="grid grid-cols-5 gap-2 sm:gap-4">
          {entries.map(({ key, time, status }) => (
            <li
              key={key}
              className={cn(
                'flex flex-col items-center gap-1 rounded-2xl border p-3 sm:p-5',
                status === 'next' && 'border-primary bg-primary text-primary-foreground',
                status === 'past' && 'opacity-50'
              )}
            >
              <PrayerIcon prayer={key} className="h-5 w-5 sm:h-7 sm:w-7" />
              <span className="text-sm font-medium sm:text-xl">{t(prayerKeyLabel(key))}</span>
              <span className="text-base font-semibold tabular-nums sm:text-3xl">
                {formatTimeString(time) || '—'}
              </span>
            </li>
          ))}
        </ol>
      )}

      <p className="mt-4 text-center text-xs text-muted-foreground">
        {isAdhan ? t('display.calculatedNote') : t('display.iqamahNote')} · mpt.life
      </p>
    </div>
  );
}
