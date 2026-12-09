import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { prayerKeyLabel, useI18n } from '@/i18n';
import { cn } from '@/lib/utils';
import { emptyPrayerTimes, PRAYER_LABELS, REQUIRED_PRAYERS, timeRegex } from '@/services/helpers';
import { savePrayerTimes } from '@/services/prayer-times';
import type { AdhanTimes, PrayerKey, PrayerTimes } from '@/types';
import { PrayerIcon } from './prayer-icon';
import dayjs from '@/lib/dayjs';
import { ChevronDown, Loader2, Save, X } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

const isFieldInvalid = (key: PrayerKey, value: string) =>
  value ? !timeRegex.test(value) : REQUIRED_PRAYERS.includes(key);

const toInputValue = (value: string) =>
  value ? dayjs(value, ['hh:mm A', 'h:mm A'], true).format('HH:mm') : '';

export const PrayerTimesForm = ({
  mosqueDetails,
  placeId,
  prayerTimes,
  adhanTimes,
  existsPrayerTimes,
  canCancel = existsPrayerTimes,
  onCancel,
  onSaved,
}: {
  mosqueDetails: google.maps.places.Place;
  placeId: string;
  prayerTimes?: PrayerTimes;
  adhanTimes?: AdhanTimes;
  existsPrayerTimes: boolean;
  canCancel?: boolean;
  onCancel: () => void;
  onSaved?: (updated: {
    prayerTimes: PrayerTimes;
    adhanTimes?: AdhanTimes;
    lastUpdated: Date;
  }) => void;
}) => {
  const { t } = useI18n();
  const initialData = prayerTimes ?? emptyPrayerTimes;
  const [formData, setFormData] = useState<PrayerTimes>(initialData);
  const [submitted, setSubmitted] = useState(false);
  const [adhanData, setAdhanData] = useState<AdhanTimes>(adhanTimes ?? {});
  const [showAdhan, setShowAdhan] = useState(
    Object.values(adhanTimes ?? {}).some(Boolean)
  );
  const [saving, setSaving] = useState(false);

  const invalidFields = PRAYER_LABELS.filter(({ key }) => isFieldInvalid(key, formData[key]));
  const validationError =
    submitted && invalidFields.length > 0
      ? t('form.invalidFields', { prayers: invalidFields.map(({ key }) => t(prayerKeyLabel(key))).join(', ') })
      : null;

  const handleFieldChange = (field: PrayerKey, value: string) => {
    const finalValue = value ? dayjs(value, 'HH:mm', true).format('hh:mm A') : '';
    setFormData((prev) => ({ ...prev, [field]: timeRegex.test(finalValue) ? finalValue : '' }));
  };

  const handleAdhanChange = (field: PrayerKey, value: string) => {
    setAdhanData((prev) => {
      const next = { ...prev };
      const formatted = value ? dayjs(value, 'HH:mm', true).format('hh:mm A') : '';
      if (timeRegex.test(formatted)) next[field] = formatted;
      else delete next[field];
      return next;
    });
  };

  const cleanAdhan = (): AdhanTimes | undefined => {
    const entries = Object.entries(adhanData).filter(([, v]) => v && timeRegex.test(v));
    return entries.length ? (Object.fromEntries(entries) as AdhanTimes) : undefined;
  };

  const handleSave = async () => {
    setSubmitted(true);
    if (invalidFields.length > 0) return;

    try {
      setSaving(true);
      const lastUpdated = new Date();
      const updated = { ...formData, lastUpdated: lastUpdated.toISOString() };
      const adhan = cleanAdhan();
      await savePrayerTimes({
        placeId,
        place: mosqueDetails,
        previous: prayerTimes ?? null,
        prayerTimes: updated,
        adhanTimes: adhan,
      });
      toast.success(t('form.saved'));
      onSaved?.({ prayerTimes: updated, adhanTimes: adhan, lastUpdated });
    } catch (err) {
      console.error('Error saving:', err);
      toast.error(t('form.saveFailed'));
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData(initialData);
    setAdhanData(adhanTimes ?? {});
    setSubmitted(false);
    onCancel();
  };

  return (
    <div className="rounded-xl border border-dashed border-primary/30 bg-accent/40 p-4">
      <p className="text-sm font-medium">
        {existsPrayerTimes ? t('form.update') : t('form.addNew')}
      </p>
      <p className="mb-4 mt-1 text-xs text-muted-foreground">{t('form.iqamahHint')}</p>
      <div className="mb-2 flex justify-between text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
        <span>{t('prayer.column')}</span>
        <span className="w-1/2">{t('prayer.iqamah')}</span>
      </div>
      <div className="space-y-2.5">
        {PRAYER_LABELS.map(({ key }) => (
          <div key={key} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
            <Label
              htmlFor={`panel-${key}`}
              className="flex w-28 shrink-0 items-center gap-2 text-sm font-medium"
            >
              <PrayerIcon prayer={key} className="h-4 w-4 text-muted-foreground" />
              {t(prayerKeyLabel(key))}
            </Label>
            <Input
              id={`panel-${key}`}
              value={toInputValue(formData[key])}
              onChange={(e) => handleFieldChange(key, e.target.value)}
              placeholder="05:00 AM"
              type="time"
              required={REQUIRED_PRAYERS.includes(key)}
              min="00:00"
              max="23:59"
              className={cn(
                'h-10 text-sm w-1/2',
                submitted && isFieldInvalid(key, formData[key])
                  ? 'border-destructive focus-visible:ring-destructive'
                  : ''
              )}
            />
            {showAdhan && (
              <div className="flex w-full items-center justify-between gap-3 pl-6">
                <Label
                  htmlFor={`panel-adhan-${key}`}
                  className="w-22 shrink-0 text-xs font-normal text-muted-foreground"
                >
                  {t('prayer.adhan')}
                </Label>
                <div className="flex w-1/2 items-center gap-1">
                  <Input
                    id={`panel-adhan-${key}`}
                    value={adhanData[key] ? dayjs(adhanData[key], 'hh:mm A').format('HH:mm') : ''}
                    onChange={(e) => handleAdhanChange(key, e.target.value)}
                    type="time"
                    className="h-8 text-sm"
                  />
                  {adhanData[key] && (
                    <button
                      type="button"
                      onClick={() => handleAdhanChange(key, '')}
                      aria-label={t('form.clear')}
                      className="rounded p-1 text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setShowAdhan((v) => !v)}
        className="mt-3 inline-flex min-h-11 items-center gap-1 text-xs font-medium text-primary hover:underline"
        aria-expanded={showAdhan}
      >
        <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', showAdhan && 'rotate-180')} />
        {showAdhan ? t('form.hideAdhan') : t('form.showAdhan')}
      </button>

      {validationError && <p role="alert" className="mt-2 text-xs text-destructive">{validationError}</p>}

      <div className="mt-4 flex gap-2">
        <Button
          onClick={handleSave}
          disabled={saving}
          className="flex-1 gap-2"
          size="sm"
        >
          {saving ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Save className="h-3.5 w-3.5" />
          )}
          {t('form.save')}
        </Button>
        {canCancel && (
          <Button variant="outline" size="sm" onClick={handleCancel} className="gap-2">
            <X className="h-3.5 w-3.5" />
            {t('common.cancel')}
          </Button>
        )}
      </div>
    </div>
  );
};
