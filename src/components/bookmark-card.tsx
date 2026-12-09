import { Button } from '@/components/ui/button';
import { useMosqueSchedule } from '@/hooks/use-mosque-schedule';
import { prayerKeyLabel, useI18n } from '@/i18n';
import { directionsUrl } from '@/lib/directions';
import { cn } from '@/lib/utils';
import { getNextPrayer } from '@/services/helpers';
import { useSettingsStore, type BookmarkedMosque } from '@/store/settings-store';
import { BookmarkX, Clock, Home, MapPin, MoveRight, Navigation } from 'lucide-react';
import { Link } from 'react-router-dom';

function NextPrayerLine({ mosque }: { mosque: BookmarkedMosque }) {
  const { t } = useI18n();
  const { prayerTimes, iqamahTimes, isLoading } = useMosqueSchedule(mosque.placeId, mosque);

  if (isLoading) return <span className="text-xs text-muted-foreground">{t('common.loading')}</span>;
  if (!prayerTimes) return <span className="text-xs text-muted-foreground">{t('bookmarks.noTimes')}</span>;

  const upcoming = getNextPrayer(prayerTimes);
  const next = upcoming ?? 'fajr';
  const iqamah = iqamahTimes?.[next];
  const vars = { prayer: t(prayerKeyLabel(next)), time: prayerTimes[next] };
  return (
    <span className="inline-flex flex-wrap items-center gap-1 text-xs font-medium text-green-700 dark:text-green-400">
      <Clock className="h-3 w-3" />
      {upcoming ? t('bookmarks.nextPrayer', vars) : t('bookmarks.nextTomorrow', vars)}
      {iqamah && (
        <span className="font-normal text-muted-foreground">
          · {t('prayer.iqamah')} {iqamah}
        </span>
      )}
    </span>
  );
}

export function BookmarkCard({ mosque }: { mosque: BookmarkedMosque }) {
  const { t } = useI18n();
  const removeBookmark = useSettingsStore((s) => s.removeBookmark);
  const myMosqueId = useSettingsStore((s) => s.myMosqueId);
  const setMyMosque = useSettingsStore((s) => s.setMyMosque);
  const isMine = myMosqueId === mosque.placeId;

  return (
    <li
      className={cn(
        'group flex flex-col gap-3 rounded-xl border bg-white px-4 py-4 shadow-sm transition-shadow hover:shadow-md dark:bg-gray-800',
        isMine
          ? 'border-green-300 ring-1 ring-green-300 dark:border-green-700 dark:ring-green-700'
          : 'border-gray-200 dark:border-gray-700'
      )}
    >
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-50 text-xl dark:bg-green-900/30">
          🕌
        </div>

        <div className="min-w-0 flex-1">
          {isMine && (
            <span className="mb-0.5 inline-flex items-center gap-1 rounded-full bg-green-600 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
              <Home className="h-2.5 w-2.5" />
              {t('bookmarks.myMosque')}
            </span>
          )}
          <Link
            to={`/mosque/${mosque.placeId}`}
            className="block truncate text-sm font-semibold text-gray-900 hover:text-green-700 dark:text-gray-100 dark:hover:text-green-400"
          >
            {mosque.name}
          </Link>
          {mosque.address && (
            <p className="mt-0.5 flex items-start gap-1 truncate text-xs text-gray-500 dark:text-gray-400">
              <MapPin className="mt-0.5 h-3 w-3 shrink-0" />
              <span className="truncate">{mosque.address}</span>
            </p>
          )}
          <div className="mt-1">
            <NextPrayerLine mosque={mosque} />
          </div>
        </div>

        <button
          type="button"
          onClick={() => removeBookmark(mosque.placeId)}
          aria-label={t('bookmarks.remove')}
          className="shrink-0 self-start rounded-full p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/30 dark:hover:text-red-400"
        >
          <BookmarkX className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-1 pl-13">
        <Button
          size="sm"
          variant="ghost"
          className={cn(
            'h-8 gap-1 px-2 text-xs',
            isMine ? 'text-green-700 dark:text-green-400' : 'text-gray-600 dark:text-gray-300'
          )}
          aria-pressed={isMine}
          onClick={() => setMyMosque(isMine ? null : mosque.placeId)}
        >
          <Home className={cn('h-3.5 w-3.5', isMine && 'fill-current')} />
          {isMine ? t('bookmarks.unsetMyMosque') : t('bookmarks.setMyMosque')}
        </Button>
        <Button asChild size="sm" variant="ghost" className="h-8 gap-1 px-2 text-xs text-gray-600 dark:text-gray-300">
          <a href={directionsUrl(mosque)} target="_blank" rel="noopener noreferrer">
            <Navigation className="h-3.5 w-3.5" />
            {t('bookmarks.directions')}
          </a>
        </Button>
        <Button
          asChild
          size="sm"
          variant="ghost"
          className="ml-auto h-8 px-3 text-xs text-green-700 hover:bg-green-50 hover:text-green-800 dark:text-green-400 dark:hover:bg-green-900/30"
        >
          <Link to={`/?placeId=${mosque.placeId}`}>
            {t('bookmarks.view')}
            <MoveRight className="ml-1 h-3.5 w-3.5" />
          </Link>
        </Button>
      </div>
    </li>
  );
}
