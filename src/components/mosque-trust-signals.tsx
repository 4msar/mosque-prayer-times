import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { prayerKeyLabel, useI18n } from '@/i18n';
import dayjs from '@/lib/dayjs';
import { cn } from '@/lib/utils';
import { PRAYER_LABELS } from '@/services/helpers';
import {
  confirmPrayerTimes,
  fetchRevisions,
  hasConfirmedToday,
  STALE_AFTER_DAYS,
  toDate,
} from '@/services/mosque-trust';
import type { MosqueRevision, PrayerDetails } from '@/types';
import { Timestamp } from 'firebase/firestore';
import { AlertTriangle, CheckCircle2, History, Loader2, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import useSWR from 'swr';

export function FreshnessBadge({ lastUpdated }: { lastUpdated: unknown }) {
  const { t, fromNow } = useI18n();
  const date = toDate(lastUpdated);
  const stale = !date || dayjs().diff(date, 'day') >= STALE_AFTER_DAYS;

  return (
    <span
      title={date ? dayjs(date).format('D MMM YYYY, hh:mm A') : undefined}
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium',
        stale
          ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
          : 'border-green-200 bg-green-50 text-green-700 dark:border-green-800 dark:bg-green-950/40 dark:text-green-400'
      )}
    >
      {stale ? <AlertTriangle className="h-3 w-3" /> : <CheckCircle2 className="h-3 w-3" />}
      {date ? t('trust.updatedAgo', { ago: fromNow(date) }) : t('trust.neverUpdated')}
      {stale && date && <span className="sr-only">{t('trust.stale')}</span>}
    </span>
  );
}

export function ConfirmTimes({
  placeId,
  details,
  onConfirmed,
}: {
  placeId: string;
  details: PrayerDetails;
  onConfirmed: (patch: Pick<PrayerDetails, 'lastConfirmedAt' | 'confirmCount'>) => void;
}) {
  const { t, fromNow } = useI18n();
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(() => hasConfirmedToday(placeId));
  const count = details.confirmCount ?? 0;
  const lastConfirmed = toDate(details.lastConfirmedAt);

  const handleConfirm = async () => {
    setSaving(true);
    try {
      await confirmPrayerTimes(placeId);
      setDone(true);
      onConfirmed({ confirmCount: count + 1, lastConfirmedAt: Timestamp.now() });
      toast.success(t('trust.confirmed'));
    } catch (err) {
      console.error('Error confirming:', err);
      toast.error(t('trust.confirmFailed'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-muted-foreground">
      {count > 0 && (
        <span className="inline-flex items-center gap-1">
          <ShieldCheck className="h-3.5 w-3.5 text-green-600" />
          {t('trust.confirmedBy', { count, ago: fromNow(lastConfirmed ?? new Date()) })}
        </span>
      )}
      {!done && (
        <>
          <span>{t('trust.stillCorrect')}</span>
          <Button
            size="sm"
            variant="outline"
            className="h-7 gap-1 px-2 text-xs"
            onClick={handleConfirm}
            disabled={saving}
          >
            {saving ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <CheckCircle2 className="h-3 w-3" />
            )}
            {t('trust.confirm')}
          </Button>
        </>
      )}
    </div>
  );
}

function RevisionItem({ revision }: { revision: MosqueRevision }) {
  const { t, fromNow } = useI18n();
  return (
    <li className="rounded-lg border p-3">
      <div className="mb-2 flex items-center justify-between gap-2 text-xs">
        <span className="font-medium">
          {revision.createdAt ? dayjs(revision.createdAt).format('D MMM YYYY, hh:mm A') : '—'}
        </span>
        <span className="text-muted-foreground">
          {revision.createdAt && fromNow(revision.createdAt)}
          {revision.author && ` · ${t('trust.by', { who: revision.author.slice(0, 8) })}`}
        </span>
      </div>
      {revision.prayerTimes && (
        <dl className="grid grid-cols-3 gap-x-3 gap-y-1 text-[11px]">
          {PRAYER_LABELS.map(({ key }) =>
            revision.prayerTimes?.[key] ? (
              <div key={key} className="flex justify-between gap-1">
                <dt className="text-muted-foreground">{t(prayerKeyLabel(key))}</dt>
                <dd className="tabular-nums">
                  {revision.prayerTimes[key]}
                  {revision.iqamahTimes?.[key] && (
                    <span className="text-muted-foreground"> / {revision.iqamahTimes[key]}</span>
                  )}
                </dd>
              </div>
            ) : null
          )}
        </dl>
      )}
    </li>
  );
}

export function EditHistoryDialog({ placeId }: { placeId: string }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const { data, error, isLoading } = useSWR(
    open ? ['mosque-revisions', placeId] : null,
    ([, id]) => fetchRevisions(id),
    { revalidateOnFocus: false }
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="h-7 gap-1 px-2 text-xs text-muted-foreground">
          <History className="h-3.5 w-3.5" />
          {t('trust.history')}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] w-[calc(100vw-2rem)] max-w-md overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <History className="h-4 w-4" />
            {t('trust.history')}
          </DialogTitle>
        </DialogHeader>
        {isLoading && (
          <div className="flex justify-center py-6">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        )}
        {error && <p className="py-4 text-center text-sm text-muted-foreground">{t('trust.historyFailed')}</p>}
        {data && data.length === 0 && (
          <p className="py-4 text-center text-sm text-muted-foreground">{t('trust.historyEmpty')}</p>
        )}
        {data && data.length > 0 && (
          <ul className="space-y-2">
            {data.map((r) => (
              <RevisionItem key={r.id} revision={r} />
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}
