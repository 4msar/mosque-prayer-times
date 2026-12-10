import { Button } from '@/components/ui/button';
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
import { BellRing, Info, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { SettingsRow, SettingsSection } from './settings/settings-section';

export function ReminderSettings() {
  const { t } = useI18n();
  const reminders = useSettingsStore((s) => s.reminders);
  const setReminders = useSettingsStore((s) => s.setReminders);
  const myMosque = useMyMosque();
  const supported = notificationsSupported();
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>(
    supported ? Notification.permission : 'unsupported'
  );
  const active = reminders.enabled && permission === 'granted' && !!myMosque;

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

  const handleTest = async () => {
    const current = supported ? Notification.permission : 'unsupported';
    setPermission(current);
    if (current !== 'granted') {
      toast.error(current === 'unsupported' ? t('reminders.unsupported') : t('reminders.denied'));
      return;
    }
    try {
      await showNotification(t('app.name'), {
        body: t('reminders.testBody'),
        tag: `mpt-test-${Date.now()}`,
      });
      toast.success(t('reminders.testSent'));
    } catch (err) {
      console.error('Test notification failed:', err);
      toast.error(t('reminders.testFailed'));
    }
  };

  const warning = !supported
    ? t('reminders.unsupported')
    : permission === 'denied'
      ? t('reminders.denied')
      : !myMosque
        ? t('reminders.noMyMosque')
        : null;

  return (
    <div className="space-y-6">
      {warning && (
        <p className="flex gap-2 rounded-xl bg-warning p-3 text-xs text-warning-foreground">
          <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
          {warning}
        </p>
      )}

      <SettingsSection
        title={t('settings.notificationsSection')}
        footer={
          <span className="flex gap-1.5">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
            {t('reminders.iosNote')}
          </span>
        }
      >
        <SettingsRow
          label={t('reminders.enable')}
          hint={
            myMosque ? t('reminders.myMosque', { name: myMosque.name }) : t('reminders.enableHint')
          }
          htmlFor="reminders-enabled"
        >
          <Switch
            id="reminders-enabled"
            checked={active}
            onCheckedChange={handleToggle}
            disabled={!supported || !myMosque}
            className="shrink-0"
          />
        </SettingsRow>

        {active && (
          <>
            <SettingsRow label={t('reminders.minutesBefore')} htmlFor="reminders-offset">
              <Select
                value={String(reminders.minutesBefore)}
                onValueChange={(v) => setReminders({ minutesBefore: Number(v) })}
              >
                <SelectTrigger id="reminders-offset" className="w-36 shrink-0">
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
            </SettingsRow>
            <div className="px-4 py-3">
              <Button variant="outline" size="sm" className="w-full gap-2" onClick={handleTest}>
                <BellRing className="h-3.5 w-3.5" aria-hidden />
                {t('reminders.test')}
              </Button>
            </div>
          </>
        )}
      </SettingsSection>
    </div>
  );
}
