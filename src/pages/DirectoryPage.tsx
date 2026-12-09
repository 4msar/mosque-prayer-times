import { Header } from '@/components/layouts';
import { FreshnessBadge } from '@/components/mosque-trust-signals';
import { PrayerIcon } from '@/components/prayer-icon';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useNow } from '@/hooks/use-now';
import { prayerKeyLabel, useI18n } from '@/i18n';
import { buildSchedule } from '@/lib/prayer-schedule';
import { cn } from '@/lib/utils';
import { fetchDirectory, type DirectoryEntry } from '@/services/directory';
import { ChevronRight, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import useSWR from 'swr';

const CHIP =
  'inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-sm transition-colors';

function MosqueRow({ mosque }: { mosque: DirectoryEntry }) {
  const { t, formatTime } = useI18n();
  const now = useNow(60_000);
  const next = mosque.prayerTimes ? buildSchedule(mosque.prayerTimes, now).next : null;

  return (
    <li>
      <Link
        to={`/mosque/${mosque.placeId}`}
        state={{
          name: mosque.name,
          address: mosque.address,
          latitude: mosque.latitude,
          longitude: mosque.longitude,
        }}
        className="flex min-h-16 items-center gap-3 px-4 py-3 transition-colors hover:bg-muted"
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{mosque.name}</span>
          <span className="block truncate text-xs text-muted-foreground">{mosque.address}</span>
          <span className="mt-1 block">
            <FreshnessBadge lastUpdated={mosque.lastUpdated} />
          </span>
        </span>
        {next && (
          <span className="flex shrink-0 items-center gap-1.5 text-right text-sm">
            <PrayerIcon prayer={next.key} className="h-4 w-4 text-primary" />
            <span>
              <span className="block text-xs text-muted-foreground">{t(prayerKeyLabel(next.key))}</span>
              <span className="block font-semibold tabular-nums">{formatTime(next.at)}</span>
            </span>
          </span>
        )}
        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
      </Link>
    </li>
  );
}

export default function DirectoryPage() {
  const { area: areaSlug } = useParams<{ area?: string }>();
  const { t, formatNumber } = useI18n();
  const [search, setSearch] = useState('');
  const { data, error, isLoading } = useSWR('mosque-directory', fetchDirectory, {
    revalidateOnFocus: false,
  });

  const areas = useMemo(() => {
    const counts = new Map<string, { name: string; count: number }>();
    data?.forEach((m) => {
      if (!m.areaSlug) return;
      const entry = counts.get(m.areaSlug) ?? { name: m.area, count: 0 };
      entry.count += 1;
      counts.set(m.areaSlug, entry);
    });
    return [...counts.entries()].sort((a, b) => b[1].count - a[1].count);
  }, [data]);

  const areaName = areas.find(([slug]) => slug === areaSlug)?.[1].name;

  const mosques = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (data ?? []).filter(
      (m) =>
        (!areaSlug || m.areaSlug === areaSlug) &&
        (!q || m.name.toLowerCase().includes(q) || m.address.toLowerCase().includes(q))
    );
  }, [data, areaSlug, search]);

  const title = areaName ? t('directory.areaTitle', { area: areaName }) : t('directory.title');

  useEffect(() => {
    document.title = `${title} - ${t('app.name')}`;
  }, [title, t]);

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <Header title={title} />

      <main className="mx-auto w-full max-w-2xl flex-1 space-y-4 px-4 py-4 sm:px-6">
        <p className="text-sm text-muted-foreground">
          {data
            ? t('directory.summary', {
                count: data.length,
                withTimes: data.filter((m) => m.prayerTimes).length,
              })
            : t('directory.intro')}
        </p>

        <label className="relative block">
          <span className="sr-only">{t('directory.search')}</span>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('directory.search')}
            className="pl-9"
          />
        </label>

        {areas.length > 1 && (
          <nav aria-label={t('directory.areas')} className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
            <Link
              to="/mosques"
              aria-current={!areaSlug ? 'page' : undefined}
              className={cn(CHIP, !areaSlug ? 'border-primary bg-primary text-primary-foreground' : 'hover:bg-muted')}
            >
              {t('directory.allAreas')}
            </Link>
            {areas.map(([slug, { name, count }]) => (
              <Link
                key={slug}
                to={`/mosques/${slug}`}
                aria-current={slug === areaSlug ? 'page' : undefined}
                className={cn(
                  CHIP,
                  slug === areaSlug ? 'border-primary bg-primary text-primary-foreground' : 'hover:bg-muted'
                )}
              >
                {name}
                <span className="text-xs opacity-70">{formatNumber(count)}</span>
              </Link>
            ))}
          </nav>
        )}

        <div className="overflow-hidden rounded-xl border bg-card">
          {isLoading && (
            <ul aria-hidden className="divide-y">
              {Array.from({ length: 6 }).map((_, i) => (
                <li key={i} className="space-y-2 px-4 py-3">
                  <Skeleton className="h-4 w-3/5" />
                  <Skeleton className="h-3 w-4/5" />
                </li>
              ))}
            </ul>
          )}
          {error && <p className="p-6 text-center text-sm text-muted-foreground">{t('directory.loadFailed')}</p>}
          {data && mosques.length === 0 && (
            <p className="p-6 text-center text-sm text-muted-foreground">{t('directory.empty')}</p>
          )}
          {mosques.length > 0 && (
            <ul className="divide-y">
              {mosques.map((m) => (
                <MosqueRow key={m.placeId} mosque={m} />
              ))}
            </ul>
          )}
        </div>

        <p className="pb-4 text-center text-xs text-muted-foreground">
          <Link to="/" className="text-primary underline underline-offset-2">
            {t('directory.missing')}
          </Link>
        </p>
      </main>
    </div>
  );
}
