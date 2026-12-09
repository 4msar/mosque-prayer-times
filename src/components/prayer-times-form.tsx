import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { prayerKeyLabel, useI18n } from '@/i18n';
import { cn } from '@/lib/utils';
import { db } from '@/services/firebaseConfig';
import { PRAYER_LABELS, timeRegex } from '@/services/helpers';
import type { IqamahTimes, PrayerKey, PrayerTimes } from '@/types';
import dayjs from '@/lib/dayjs';
import { doc, setDoc } from 'firebase/firestore';
import { ChevronDown, Loader2, Save, X } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

export const PrayerTimesForm = ({
  mosqueDetails,
  placeId,
  prayerTimes,
  iqamahTimes,
  existsPrayerTimes,
  onCancel,
  onSaved,
}: {
  mosqueDetails: google.maps.places.Place;
  placeId: string;
  prayerTimes: PrayerTimes;
  iqamahTimes?: IqamahTimes;
  existsPrayerTimes: boolean;
  onCancel: () => void;
  onSaved?: (updated: {
    prayerTimes: PrayerTimes;
    iqamahTimes?: IqamahTimes;
    lastUpdated: Date;
  }) => void;
}) => {
  const { t } = useI18n();
  const [formData, setFormData] = useState<PrayerTimes>(prayerTimes);
  const [iqamahData, setIqamahData] = useState<IqamahTimes>(iqamahTimes ?? {});
  const [showIqamah, setShowIqamah] = useState(
    Object.values(iqamahTimes ?? {}).some(Boolean)
  );
  const [validationError, setValidationError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleFieldChange = (field: PrayerKey, value: string) => {
    const finalValue = dayjs(value, 'HH:mm').format('hh:mm A');
    setFormData((prev) => ({ ...prev, [field]: finalValue }));
    setValidationError(timeRegex.test(finalValue) ? null : t('form.invalid'));
  };

  const handleIqamahChange = (field: PrayerKey, value: string) => {
    setIqamahData((prev) => {
      const next = { ...prev };
      if (value) next[field] = dayjs(value, 'HH:mm').format('hh:mm A');
      else delete next[field];
      return next;
    });
  };

  const cleanIqamah = (): IqamahTimes | undefined => {
    const entries = Object.entries(iqamahData).filter(([, v]) => v && timeRegex.test(v));
    return entries.length ? (Object.fromEntries(entries) as IqamahTimes) : undefined;
  };

  const handleSave = async () => {
    if (validationError) {
      toast.error(validationError);
      return;
    }
    try {
      setSaving(true);
      const lastUpdated = new Date();
      const docRef = doc(db, 'mosques', placeId);
      const iqamah = cleanIqamah();
      await setDoc(docRef, {
        name: mosqueDetails.displayName,
        address: mosqueDetails.formattedAddress,
        latitude: mosqueDetails.location?.lat() ?? 0,
        longitude: mosqueDetails.location?.lng() ?? 0,
        prayerTimes: formData,
        ...(iqamah ? { iqamahTimes: iqamah } : {}),
        lastUpdated,
      });
      toast.success(t('form.saved'));
      setValidationError(null);
      onSaved?.({ prayerTimes: formData, iqamahTimes: iqamah, lastUpdated });
    } catch (err) {
      console.error('Error saving:', err);
      toast.error(t('form.saveFailed'));
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData(prayerTimes);
    setIqamahData(iqamahTimes ?? {});
    setValidationError(null);
    onCancel();
  };

  return (
    <div className="rounded-xl border border-dashed border-green-200 bg-green-50/40 p-4 dark:border-green-800 dark:bg-green-950/20">
      <p className="mb-3 text-xs font-medium text-gray-600 dark:text-gray-400">
        {existsPrayerTimes ? t('form.update') : t('form.addNew')}
      </p>
      <div className="space-y-2.5">
        {PRAYER_LABELS.map(({ key, emoji }) => (
          <div key={key} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
            <Label
              htmlFor={`panel-${key}`}
              className="w-28 shrink-0 text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              {emoji} {t(prayerKeyLabel(key))}
            </Label>
            <Input
              id={`panel-${key}`}
              value={dayjs(formData[key], 'hh:mm A').format('HH:mm')}
              onChange={(e) => handleFieldChange(key, e.target.value)}
              placeholder="05:00 AM"
              type="time"
              step="1800"
              min="00:00"
              max="23:59"
              className={cn(
                'h-8 text-sm w-1/2',
                validationError && !timeRegex.test(prayerTimes[key])
                  ? 'border-red-400 focus-visible:ring-red-400'
                  : ''
              )}
            />
            {showIqamah && (
              <div className="flex w-full items-center justify-between gap-3 pl-6">
                <Label
                  htmlFor={`panel-iqamah-${key}`}
                  className="w-22 shrink-0 text-xs font-normal text-muted-foreground"
                >
                  {t('prayer.iqamah')}
                </Label>
                <div className="flex w-1/2 items-center gap-1">
                  <Input
                    id={`panel-iqamah-${key}`}
                    value={iqamahData[key] ? dayjs(iqamahData[key], 'hh:mm A').format('HH:mm') : ''}
                    onChange={(e) => handleIqamahChange(key, e.target.value)}
                    type="time"
                    className="h-8 text-sm"
                  />
                  {iqamahData[key] && (
                    <button
                      type="button"
                      onClick={() => handleIqamahChange(key, '')}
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
        onClick={() => setShowIqamah((v) => !v)}
        className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-green-700 hover:underline dark:text-green-400"
        aria-expanded={showIqamah}
      >
        <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', showIqamah && 'rotate-180')} />
        {showIqamah ? t('form.hideIqamah') : t('form.showIqamah')}
      </button>

      {validationError && <p className="mt-2 text-xs text-red-500">{validationError}</p>}

      <div className="mt-4 flex gap-2">
        <Button
          onClick={handleSave}
          disabled={saving || !!validationError}
          className="flex-1 gap-2 bg-green-600 hover:bg-green-700"
          size="sm"
        >
          {saving ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Save className="h-3.5 w-3.5" />
          )}
          {t('form.save')}
        </Button>
        {existsPrayerTimes && (
          <Button variant="outline" size="sm" onClick={handleCancel} className="gap-2">
            <X className="h-3.5 w-3.5" />
            {t('common.cancel')}
          </Button>
        )}
      </div>
    </div>
  );
};
