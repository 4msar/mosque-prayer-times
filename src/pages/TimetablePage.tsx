import { Header } from '@/components/layouts';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useMosqueDetails } from '@/hooks/use-mosque-details';
import { usePrayerDetails } from '@/hooks/use-prayer-details';
import { prayerKeyLabel, useI18n } from '@/i18n';
import dayjs from '@/lib/dayjs';
import { cn } from '@/lib/utils';
import { fetchAladhanCalendar, type CalendarDay } from '@/services/aladhan';
import { useSettingsStore } from '@/store/settings-store';
import type { DailyPrayerKey } from '@/types';
import { ChevronLeft, ChevronRight, Printer } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import useSWR from 'swr';

type View = 'week' | 'month';

const COLUMNS: DailyPrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

async function loadMonths([, lat, lng, method, school, ...months]: (string | number)[]) {
  const results = await Promise.all(
    (months as string[]).map((m) => {
      const [y, mo] = m.split('-').map(Number);
      return fetchAladhanCalendar(lat as number, lng as number, method as number, school as number, y, mo);
    })
  );
  if (results.some((r) => r === null)) throw new Error('calendar unavailable');
  return (results as CalendarDay[][]).flat();
}

export default function TimetablePage() {
  const { placeId = '' } = useParams<{ placeId: string }>();
  const { t, language } = useI18n();
  const { method, school } = useSettingsStore((s) => s.aladhan);
  const bookmark = useSettingsStore((s) => s.bookmarks.find((b) => b.placeId === placeId));
  const { data: details, isLoading: detailsLoading } = usePrayerDetails(placeId);
  const { data: place } = useMosqueDetails(detailsLoading || details ? null : placeId);

  const [view, setView] = useState<View>('week');
  const [anchor, setAnchor] = useState(() => dayjs().startOf('day'));

  const name = details?.name || place?.displayName || bookmark?.name || '';
  const latitude = details?.latitude || place?.location?.lat() || bookmark?.latitude;
  const longitude = details?.longitude || place?.location?.lng() || bookmark?.longitude;

  const start = view === 'week' ? anchor : anchor.startOf('month');
  const end = view === 'week' ? anchor.add(6, 'day') : anchor.endOf('month').startOf('day');
  const months = Array.from(new Set([start.format('YYYY-MM'), end.format('YYYY-MM')]));

  const hasCoords = latitude !== undefined && longitude !== undefined;
  const { data: calendar, error, isLoading } = useSWR(
    hasCoords ? ['aladhan-calendar', latitude, longitude, method, school, ...months] : null,
    loadMonths,
    { revalidateOnFocus: false }
  );

  useEffect(() => {
    document.title = `${name || t('timetable.title')} - ${t('timetable.title')}`;
  }, [name, t]);

  const rows = useMemo(() => {
    const byDate = new Map((calendar ?? []).map((d) => [d.date, d.times]));
    const out = [];
    for (let d = start; !d.isAfter(end, 'day'); d = d.add(1, 'day')) {
      out.push({ date: d, calc: byDate.get(d.format('YYYY-MM-DD')) });
    }
    return out;
  }, [calendar, start, end]);

  const mosqueTime = (key: DailyPrayerKey, friday: boolean) => {
    const iq = details?.iqamahTimes;
    if (friday && key === 'dhuhr') return iq?.jummah ?? details?.prayerTimes.jummah;
    return iq?.[key] ?? details?.prayerTimes[key];
  };

  const shift = (dir: 1 | -1) =>
    setAnchor((a) => (view === 'week' ? a.add(dir * 7, 'day') : a.add(dir, 'month').startOf('month')));

  const today = dayjs();
  const rangeLabel =
    view === 'week'
      ? `${start.locale(language).format('D MMM')} – ${end.locale(language).format('D MMM YYYY')}`
      : start.locale(language).format('MMMM YYYY');

  return (
    <div className="flex min-h-dvh flex-col bg-slate-50 dark:bg-gray-950 print:bg-white">
      <div className="print:hidden">
        <Header mosqueDetailsPage={true} />
      </div>

      <main className="mx-auto w-full max-w-3xl flex-1 p-4 print:max-w-none print:p-0">
        <div className="mb-4">
          {name ? (
            <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 print:text-black">{name}</h2>
          ) : (
            <Skeleton className="h-6 w-48" />
          )}
          <p className="text-sm text-muted-foreground">
            {t('timetable.title')} · {rangeLabel}
          </p>
        </div>

        <div className="mb-3 flex flex-wrap items-center gap-2 print:hidden">
          <div className="inline-flex rounded-lg border bg-white p-0.5 dark:bg-gray-900">
            {(['week', 'month'] as View[]).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => {
                  setView(v);
                  setAnchor(v === 'week' ? dayjs().startOf('day') : dayjs().startOf('month'));
                }}
                className={cn(
                  'rounded-md px-3 py-1 text-sm font-medium transition-colors',
                  view === v ? 'bg-green-600 text-white' : 'text-muted-foreground hover:text-foreground'
                )}
                aria-pressed={view === v}
              >
                {t(v === 'week' ? 'timetable.week' : 'timetable.month')}
              </button>
            ))}
          </div>
          <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => shift(-1)} aria-label={t('timetable.previous')}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => shift(1)} aria-label={t('timetable.following')}>
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" className="ml-auto gap-1.5" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            {t('timetable.print')}
          </Button>
        </div>

        {!detailsLoading && !hasCoords && !place && (
          <p className="rounded-lg border p-4 text-center text-sm text-muted-foreground">{t('timetable.noCoords')}</p>
        )}
        {error && (
          <p className="mb-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-center text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300 print:hidden">
            {t('timetable.loadFailed')}
          </p>
        )}

        <div className="overflow-x-auto rounded-xl border bg-white dark:bg-gray-900 print:overflow-visible print:rounded-none print:border-black print:bg-white">
          <table className="w-full border-collapse text-sm print:text-[11px] print:text-black">
            <thead>
              <tr className="border-b bg-green-50 text-left text-xs uppercase tracking-wide text-green-800 dark:bg-green-950/40 dark:text-green-300 print:bg-white print:text-black">
                <th className="px-3 py-2 font-semibold">{t('timetable.date')}</th>
                {COLUMNS.map((key) => (
                  <th key={key} className="px-2 py-2 text-center font-semibold">
                    {t(prayerKeyLabel(key))}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(({ date, calc }) => {
                const isToday = date.isSame(today, 'day');
                const friday = date.day() === 5;
                return (
                  <tr
                    key={date.format('YYYY-MM-DD')}
                    className={cn(
                      'border-b last:border-0 print:break-inside-avoid',
                      isToday && 'bg-green-50/70 font-medium dark:bg-green-950/30 print:bg-white',
                      friday && !isToday && 'bg-slate-50 dark:bg-gray-800/40 print:bg-white'
                    )}
                  >
                    <td className="whitespace-nowrap px-3 py-1.5">
                      <span className="tabular-nums">{date.locale(language).format('ddd D MMM')}</span>
                    </td>
                    {COLUMNS.map((key) => {
                      const own = mosqueTime(key, friday);
                      return (
                        <td key={key} className="px-2 py-1.5 text-center tabular-nums">
                          {isLoading ? (
                            <Skeleton className="mx-auto h-4 w-14" />
                          ) : (
                            <span className="block leading-tight">{calc?.[key] ?? '—'}</span>
                          )}
                          {own && (
                            <span className="block text-[11px] font-semibold leading-tight text-green-700 dark:text-green-400 print:text-black">
                              {friday && key === 'dhuhr' ? `${t('prayer.jummah')} ` : ''}
                              {own}
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="mt-3 text-center text-xs text-muted-foreground print:text-black">
          {t('timetable.legend')} · mpt.life
        </p>
      </main>
    </div>
  );
}
