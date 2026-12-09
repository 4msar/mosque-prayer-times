import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useI18n } from '@/i18n';
import {
  notificationsSupported,
  REMINDER_OFFSETS,
  requestNotificationPermission,
  showNotification,
} from '@/services/reminders';
import { useMyMosque, useSettingsStore } from '@/store/settings-store';
import { BellRing, Info } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

export function ReminderSettings() {
  const { t } = useI18n();
  const reminders = useSettingsStore((s) => s.reminders);
  const setReminders = useSettingsStore((s) => s.setReminders);
  const myMosque = useMyMosque();
  const supported = notificationsSupported();
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>(
    supported ? Notification.permission : 'unsupported'
  );

  const handleToggle = async (checked: boolean) => {
    if (!checked) {
      setReminders({ enabled: false });
      return;
    }
    const result = await requestNotificationPermission();
    setPermission(result);
    if (result === 'granted') setReminders({ enabled: true });
    else toast.error(t('reminders.denied'));
  };

  const handleTest = () =>
    showNotification(t('app.name'), { body: t('reminders.testBody'), tag: 'mpt-test' }).catch(() =>
      toast.error(t('reminders.unsupported'))
    );

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <Label htmlFor="reminders-enabled" className="text-sm font-medium">
            {t('reminders.enable')}
          </Label>
          <p className="text-xs text-muted-foreground">{t('reminders.enableHint')}</p>
        </div>
        <Switch
          id="reminders-enabled"
          checked={reminders.enabled && permission === 'granted'}
          onCheckedChange={handleToggle}
          disabled={!supported || !myMosque}
          className="shrink-0"
        />
      </div>

      {!supported && <p className="text-xs text-amber-700 dark:text-amber-400">{t('reminders.unsupported')}</p>}
      {supported && permission === 'denied' && (
        <p className="text-xs text-amber-700 dark:text-amber-400">{t('reminders.denied')}</p>
      )}
      {!myMosque ? (
        <p className="rounded-lg border border-dashed p-3 text-xs text-muted-foreground">
          {t('reminders.noMyMosque')}
        </p>
      ) : (
        <p className="text-xs text-muted-foreground">{t('reminders.myMosque', { name: myMosque.name })}</p>
      )}

      {reminders.enabled && permission === 'granted' && myMosque && (
        <>
          <div className="border-t" />
          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="reminders-offset" className="text-sm font-medium">
              {t('reminders.minutesBefore')}
            </Label>
            <Select
              value={String(reminders.minutesBefore)}
              onValueChange={(v) => setReminders({ minutesBefore: Number(v) })}
            >
              <SelectTrigger id="reminders-offset" className="w-40 shrink-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {REMINDER_OFFSETS.map((m) => (
                  <SelectItem key={m} value={String(m)}>
                    {m === 0 ? t('reminders.atTime') : t('reminders.minutes', { n: m })}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button variant="outline" size="sm" className="gap-2" onClick={handleTest}>
            <BellRing className="h-3.5 w-3.5" />
            {t('reminders.test')}
          </Button>
        </>
      )}

      <div className="flex gap-2 rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <p>{t('reminders.iosNote')}</p>
      </div>
    </div>
  );
}
