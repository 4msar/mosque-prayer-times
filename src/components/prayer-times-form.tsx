import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { emptyPrayerTimes, PRAYER_LABELS, REQUIRED_PRAYERS, timeRegex } from '@/services/helpers';
import { savePrayerTimes } from '@/services/prayer-times';
import type { PrayerKey, PrayerTimes } from '@/types';
import dayjs from '@/lib/dayjs';
import { Loader2, Save, X } from 'lucide-react';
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
  existsPrayerTimes,
  onCancel,
  onSaved,
}: {
  mosqueDetails: google.maps.places.Place;
  placeId: string;
  prayerTimes?: PrayerTimes;
  existsPrayerTimes: boolean;
  onCancel: () => void;
  onSaved?: (updated: { prayerTimes: PrayerTimes; lastUpdated: Date }) => void;
}) => {
  const initialData = prayerTimes ?? emptyPrayerTimes;
  const [formData, setFormData] = useState<PrayerTimes>(initialData);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  const invalidFields = PRAYER_LABELS.filter(({ key }) => isFieldInvalid(key, formData[key]));
  const validationError =
    submitted && invalidFields.length > 0
      ? `Please enter a valid time for ${invalidFields.map(({ label }) => label).join(', ')}`
      : null;

  const handleFieldChange = (field: PrayerKey, value: string) => {
    const finalValue = value ? dayjs(value, 'HH:mm', true).format('hh:mm A') : '';
    setFormData((prev) => ({ ...prev, [field]: timeRegex.test(finalValue) ? finalValue : '' }));
  };

  const handleSave = async () => {
    setSubmitted(true);
    if (invalidFields.length > 0) return;

    try {
      setSaving(true);
      const lastUpdated = new Date();
      const updated = { ...formData, lastUpdated: lastUpdated.toISOString() };
      await savePrayerTimes({
        placeId,
        place: mosqueDetails,
        previous: prayerTimes ?? null,
        prayerTimes: updated,
      });
      toast.success('Prayer times saved successfully.');
      onSaved?.({ prayerTimes: updated, lastUpdated });
    } catch (err) {
      console.error('Error saving:', err);
      toast.error('Failed to save prayer times.');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData(initialData);
    setSubmitted(false);
    onCancel();
  };

  return (
    <div className="rounded-xl border border-dashed border-green-200 bg-green-50/40 p-4 dark:border-green-800 dark:bg-green-950/20">
      <p className="mb-3 text-xs font-medium text-gray-600 dark:text-gray-400">
        {existsPrayerTimes
          ? 'Update prayer times'
          : 'No prayer times yet — add them for this mosque'}
      </p>
      <div className="space-y-2.5">
        {PRAYER_LABELS.map(({ key, label, emoji }) => (
          <div key={key} className="flex items-center justify-between gap-3">
            <Label
              htmlFor={`panel-${key}`}
              className="w-28 shrink-0 text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              {emoji} {label}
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
                'h-8 text-sm w-1/2',
                submitted && isFieldInvalid(key, formData[key])
                  ? 'border-red-400 focus-visible:ring-red-400'
                  : ''
              )}
            />
          </div>
        ))}
      </div>

      {validationError && <p className="mt-2 text-xs text-red-500">{validationError}</p>}

      <div className="mt-4 flex gap-2">
        <Button
          onClick={handleSave}
          disabled={saving}
          className="flex-1 gap-2 bg-green-600 hover:bg-green-700"
          size="sm"
        >
          {saving ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Save className="h-3.5 w-3.5" />
          )}
          Save Times
        </Button>
        {existsPrayerTimes && (
          <Button variant="outline" size="sm" onClick={handleCancel} className="gap-2">
            <X className="h-3.5 w-3.5" />
            Cancel
          </Button>
        )}
      </div>
    </div>
  );
};
