import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useI18n, type TranslationKey } from '@/i18n';
import { cn } from '@/lib/utils';
import {
  hasReportedToday,
  REPORT_NOTE_MAX,
  REPORT_TYPES,
  submitReport,
  type ReportType,
} from '@/services/reports';
import { Flag, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

const TYPE_LABEL: Record<ReportType, TranslationKey> = {
  wrong_pin: 'report.wrongPin',
  wrong_times: 'report.wrongTimes',
  closed: 'report.closed',
  other: 'report.other',
};

export function ReportProblemDialog({ placeId, name }: { placeId: string; name: string }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<ReportType>('wrong_pin');
  const [note, setNote] = useState('');
  const [sending, setSending] = useState(false);
  const already = hasReportedToday(placeId, type);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSending(true);
    try {
      await submitReport({ placeId, name, type, note });
      toast.success(t('report.sent'));
      setOpen(false);
      setNote('');
    } catch (err) {
      console.error('Report failed:', err);
      toast.error(t('report.failed'));
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="h-7 gap-1 px-2 text-xs text-muted-foreground">
          <Flag className="h-3.5 w-3.5" />
          {t('report.trigger')}
        </Button>
      </DialogTrigger>
      <DialogContent className="w-[calc(100vw-2rem)] max-w-md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <Flag className="h-4 w-4" />
              {t('report.title')}
            </DialogTitle>
            <DialogDescription>{name}</DialogDescription>
          </DialogHeader>

          <fieldset className="space-y-2">
            <legend className="mb-2 text-sm font-medium">{t('report.whatsWrong')}</legend>
            {REPORT_TYPES.map((value) => (
              <label
                key={value}
                className={cn(
                  'flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-3 text-sm transition-colors',
                  type === value ? 'border-primary bg-accent' : 'hover:bg-muted'
                )}
              >
                <input
                  type="radio"
                  name="report-type"
                  value={value}
                  checked={type === value}
                  onChange={() => setType(value)}
                  className="accent-primary"
                />
                {t(TYPE_LABEL[value])}
              </label>
            ))}
          </fieldset>

          <div className="space-y-1.5">
            <Label htmlFor="report-note">{t('report.note')}</Label>
            <textarea
              id="report-note"
              value={note}
              maxLength={REPORT_NOTE_MAX}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              placeholder={t('report.notePlaceholder')}
              className="w-full resize-none rounded-md border bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          {already && <p className="text-xs text-muted-foreground">{t('report.already')}</p>}

          <DialogFooter>
            <Button type="submit" disabled={sending || already} className="w-full sm:w-auto">
              {sending && <Loader2 className="animate-spin" aria-hidden />}
              {t('report.submit')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
