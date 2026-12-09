import { MosqueDetailsLink } from '@/components/mosque-details-link';
import { Header } from '@/components/layouts';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { useMosqueDetails } from '@/hooks/use-mosque-details';
import { useMosqueSchedule } from '@/hooks/use-mosque-schedule';
import { usePrayerDetails } from '@/hooks/use-prayer-details';
import { prayerKeyLabel, useI18n } from '@/i18n';
import dayjs from '@/lib/dayjs';
import { canvasToBlob, renderQrCard, slugify, type QrCardData } from '@/lib/qr-card';
import { useSettingsStore } from '@/store/settings-store';
import type { PrayerKey } from '@/types';
import { Download, Link2, Printer, Share2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { toast } from 'sonner';

const KEYS: PrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha', 'jummah'];

export default function MosqueQrPage() {
  const { placeId = '' } = useParams<{ placeId: string }>();
  const routeState = useLocation().state as { name?: string; address?: string } | null;
  const { t, date: localDate, formatTimeString } = useI18n();
  const bookmark = useSettingsStore((s) => s.bookmarks.find((b) => b.placeId === placeId));
  const { data: details, isLoading: detailsLoading } = usePrayerDetails(placeId);
  const { data: place } = useMosqueDetails(detailsLoading || details ? null : placeId);

  const name = details?.name || place?.displayName || routeState?.name || bookmark?.name || '';
  const address = details?.address || place?.formattedAddress || routeState?.address || '';
  const schedule = useMosqueSchedule(placeId, {
    latitude: place?.location?.lat() ?? bookmark?.latitude,
    longitude: place?.location?.lng() ?? bookmark?.longitude,
  });

  const [includeTimes, setIncludeTimes] = useState(false);
  const [image, setImage] = useState<{ blob: Blob; url: string } | null>(null);

  const url = `${window.location.origin}/mosque/${placeId}`;
  const fileName = `${slugify(name)}-qr.png`;
  const { prayerTimes, adhanTimes, source } = schedule;
  const hasTimes = !!prayerTimes;
  const lastUpdatedAt = details?.lastUpdated;

  const cardData = useMemo<QrCardData | null>(() => {
    if (!name) return null;
    const times = includeTimes && prayerTimes ? prayerTimes : null;
    const updated = lastUpdatedAt
      ? dayjs(lastUpdatedAt.seconds * 1000)
      : times?.lastUpdated
        ? dayjs(times.lastUpdated)
        : null;
    return {
      url,
      appName: t('app.name'),
      name,
      address,
      scanLabel: t('qr.scanLabel'),
      times: times
        ? {
            heading: t('details.prayerTimes'),
            primaryLabel: source === 'aladhan' ? t('prayer.adhan') : t('prayer.iqamah'),
            secondaryLabel: t('prayer.adhan'),
            rows: KEYS.filter((k) => times[k] || adhanTimes?.[k]).map((k) => ({
              label: t(prayerKeyLabel(k)),
              time: formatTimeString(times[k]),
              secondary:
                source === 'aladhan' ? undefined : formatTimeString(adhanTimes?.[k]) || undefined,
            })),
            footnote:
              source === 'aladhan'
                ? t('qr.calculatedNote')
                : updated
                  ? t('details.lastUpdated', {
                      date: localDate(updated).format('D MMM YYYY'),
                    })
                  : undefined,
          }
        : undefined,
    };
  }, [
    name,
    address,
    url,
    includeTimes,
    prayerTimes,
    adhanTimes,
    source,
    lastUpdatedAt,
    t,
    localDate,
    formatTimeString,
  ]);

  useEffect(() => {
    if (!cardData) return;
    let cancelled = false;
    let objectUrl: string | undefined;
    renderQrCard(cardData)
      .then(canvasToBlob)
      .then((blob) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setImage({ blob, url: objectUrl });
      })
      .catch(() => !cancelled && toast.error(t('qr.renderFailed')));
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [cardData, t]);

  useEffect(() => {
    document.title = name ? `${name} - ${t('qr.title')}` : t('qr.title');
  }, [name, t]);

  const download = () => {
    if (!image) return;
    const a = document.createElement('a');
    a.href = image.url;
    a.download = fileName;
    a.click();
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success(t('details.linkCopied'));
    } catch {
      toast.error(t('details.shareFailed'));
    }
  };

  const share = async () => {
    if (!image) return;
    const text = t('details.shareText', { name });
    const file = new File([image.blob], fileName, { type: 'image/png' });
    const payloads: ShareData[] = [
      { files: [file], title: name, text: `${text}\n${url}` },
      { title: name, text, url },
    ];
    for (const payload of payloads) {
      if (!navigator.share || (navigator.canShare && !navigator.canShare(payload))) continue;
      try {
        await navigator.share(payload);
        return;
      } catch (err) {
        if ((err as DOMException)?.name === 'AbortError') return;
      }
    }
    await copyLink();
  };

  return (
    <div className="flex min-h-dvh flex-col bg-background print:bg-white">
      <div className="print:hidden">
        <Header title={t('qr.title')} />
      </div>

      <main className="mx-auto w-full max-w-md flex-1 p-4 print:max-w-none print:p-0">
        <div className="mb-4 print:hidden">
          {name ? (
            <h2 className="text-lg font-bold text-foreground">{name}</h2>
          ) : (
            <Skeleton className="h-6 w-48" />
          )}
          <p className="text-sm text-muted-foreground">{t('qr.subtitle')}</p>
          {placeId && <MosqueDetailsLink placeId={placeId} name={name} className="mt-1" />}
        </div>

        <div className="overflow-hidden rounded-xl border bg-white shadow-sm print:rounded-none print:border-0 print:shadow-none">
          {image ? (
            <img
              src={image.url}
              alt={t('qr.alt', { name })}
              className="block h-auto w-full print:mx-auto print:max-h-[100vh] print:w-auto"
            />
          ) : (
            <Skeleton className="aspect-[4/5] w-full rounded-none" />
          )}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3 print:hidden">
          <Label htmlFor="qr-include-times" className="flex flex-col items-start gap-0.5">
            <span className="text-sm font-medium">{t('qr.includeTimes')}</span>
            <span className="text-xs font-normal text-muted-foreground">
              {hasTimes ? t('qr.includeTimesHint') : t('details.noTimes')}
            </span>
          </Label>
          <Switch
            id="qr-include-times"
            checked={includeTimes && hasTimes}
            onCheckedChange={setIncludeTimes}
            disabled={!hasTimes}
          />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 print:hidden">
          <Button onClick={download} disabled={!image} className="gap-1.5">
            <Download className="h-4 w-4" />
            {t('qr.download')}
          </Button>
          <Button onClick={share} disabled={!image} variant="secondary" className="gap-1.5">
            <Share2 className="h-4 w-4" />
            {t('details.share')}
          </Button>
          <Button
            onClick={() => window.print()}
            disabled={!image}
            variant="outline"
            className="gap-1.5"
          >
            <Printer className="h-4 w-4" />
            {t('timetable.print')}
          </Button>
          <Button onClick={copyLink} variant="outline" className="gap-1.5">
            <Link2 className="h-4 w-4" />
            {t('qr.copyLink')}
          </Button>
        </div>
      </main>
    </div>
  );
}
