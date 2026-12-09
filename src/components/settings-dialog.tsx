import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from '@/components/ui/drawer';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useIsMobile } from '@/hooks/use-mobile';
import { useI18n, useT } from '@/i18n';
import { PREP_OPTIONS, type TravelMode } from '@/lib/journey';
import { ALADHAN_METHODS, ALADHAN_SCHOOLS } from '@/services/aladhan';
import { useSettingsStore, type RankPreference, type ThemePreference } from '@/store/settings-store';
import { useUiStore } from '@/store/ui-store';
import {
  ArrowUpDown,
  Bell,
  Car,
  Clock,
  Footprints,
  MapPin,
  Moon,
  Settings2,
  SlidersHorizontal,
  Star,
  Sun,
  SunMoon,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { LanguageSwitcher } from './language-switcher';
import { ReminderSettings } from './reminder-settings';
import { SegmentedControl, SettingsRow, SettingsSection } from './settings/settings-section';

const RADIUS_PRESETS = [100, 500, 1000, 2000];

const TAB_TRIGGER =
  'flex min-h-9 flex-1 gap-1.5 rounded-md px-2 text-xs sm:text-sm data-[state=active]:bg-background data-[state=active]:shadow-sm';

function GeneralTab({ onPickOnMap }: { onPickOnMap: () => void }) {
  const { t, formatRadius } = useI18n();
  const {
    radius,
    setRadius,
    rankPreference,
    setRankPreference,
    theme,
    setTheme,
    travelMode,
    setTravelMode,
    prepMinutes,
    setPrepMinutes,
  } = useSettingsStore();

  return (
    <div className="space-y-6">
      <SettingsSection title={t('settings.appearance')}>
        <div className="px-4 py-3">
          <SegmentedControl<ThemePreference>
            label={t('settings.appearance')}
            value={theme}
            onChange={setTheme}
            options={[
              { value: 'light', label: t('settings.themeLight'), icon: Sun },
              { value: 'dark', label: t('settings.themeDark'), icon: Moon },
              { value: 'system', label: t('settings.themeSystem'), icon: SunMoon },
            ]}
          />
        </div>
        <SettingsRow label={t('settings.language')} hint={t('settings.languageHint')} htmlFor="language">
          <LanguageSwitcher />
        </SettingsRow>
      </SettingsSection>

      <SettingsSection title={t('settings.searchSection')} footer={t('settings.radiusNote')}>
        <SettingsRow label={t('settings.locationFromMap')} hint={t('settings.locationFromMapHint')}>
          <Button variant="outline" size="sm" className="shrink-0 gap-1.5" onClick={onPickOnMap}>
            <MapPin className="h-3.5 w-3.5 text-primary" aria-hidden />
            {t('settings.pickOnMap')}
          </Button>
        </SettingsRow>

        <SettingsRow label={t('settings.radius')} hint={t('settings.radiusHint')} stacked>
          <div className="flex items-center gap-3">
            <Slider
              aria-label={t('settings.radius')}
              min={100}
              max={2000}
              step={100}
              value={[radius]}
              onValueChange={([v]) => setRadius(v)}
              className="flex-1"
            />
            <span className="w-16 shrink-0 rounded-md bg-accent py-1 text-center text-sm font-semibold tabular-nums text-accent-foreground">
              {formatRadius(radius)}
            </span>
          </div>
          <SegmentedControl<number>
            label={t('settings.radius')}
            value={radius}
            onChange={setRadius}
            options={RADIUS_PRESETS.map((r) => ({ value: r, label: formatRadius(r) }))}
          />
        </SettingsRow>

        <SettingsRow label={t('settings.sortBy')} hint={t('settings.sortByHint')} stacked>
          <SegmentedControl<RankPreference>
            label={t('settings.sortBy')}
            value={rankPreference}
            onChange={setRankPreference}
            options={[
              { value: 'DISTANCE', label: t('settings.sort.distance'), icon: ArrowUpDown },
              { value: 'POPULARITY', label: t('settings.sort.popularity'), icon: Star },
            ]}
          />
        </SettingsRow>
      </SettingsSection>

      <SettingsSection title={t('journey.section')} footer={t('journey.estimate')}>
        <SettingsRow label={t('journey.mode')} hint={t('journey.modeHint')} stacked>
          <SegmentedControl<TravelMode>
            label={t('journey.mode')}
            value={travelMode}
            onChange={setTravelMode}
            options={[
              { value: 'walk', label: t('journey.modeWalk'), icon: Footprints },
              { value: 'drive', label: t('journey.modeDrive'), icon: Car },
            ]}
          />
        </SettingsRow>
        <SettingsRow label={t('journey.prep')} hint={t('journey.prepHint')} stacked>
          <SegmentedControl<number>
            label={t('journey.prep')}
            value={prepMinutes}
            onChange={setPrepMinutes}
            options={PREP_OPTIONS.map((n) => ({ value: n, label: t('journey.prepOption', { n }) }))}
          />
        </SettingsRow>
      </SettingsSection>
    </div>
  );
}

function PrayerTimesTab() {
  const t = useT();
  const { aladhan, setAladhan } = useSettingsStore();

  return (
    <SettingsSection
      title={t('settings.calculationSection')}
      footer={
        aladhan.enabled && (
          <>
            {t('settings.aladhanInfoBefore')}{' '}
            <a
              href="https://aladhan.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary underline underline-offset-2"
            >
              AlAdhan.com
            </a>{' '}
            {t('settings.aladhanInfoAfter')}
          </>
        )
      }
    >
      <SettingsRow label={t('settings.aladhan')} hint={t('settings.aladhanHint')} htmlFor="aladhan-enabled">
        <Switch
          id="aladhan-enabled"
          checked={aladhan.enabled}
          onCheckedChange={(checked) => setAladhan({ enabled: checked })}
          className="shrink-0"
        />
      </SettingsRow>

      {aladhan.enabled && (
        <>
          <SettingsRow
            label={t('settings.method')}
            hint={t('settings.methodHint')}
            htmlFor="aladhan-method"
            stacked
          >
            <Select
              value={String(aladhan.method)}
              onValueChange={(val) => setAladhan({ method: Number(val) })}
            >
              <SelectTrigger id="aladhan-method" className="w-full">
                <SelectValue placeholder={t('settings.methodPlaceholder')} />
              </SelectTrigger>
              <SelectContent className="max-h-64">
                {ALADHAN_METHODS.map((m) => (
                  <SelectItem key={m.value} value={String(m.value)}>
                    {m.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </SettingsRow>

          <SettingsRow label={t('settings.school')} hint={t('settings.schoolHint')} stacked>
            <SegmentedControl<number>
              label={t('settings.school')}
              value={aladhan.school}
              onChange={(school) => setAladhan({ school })}
              options={ALADHAN_SCHOOLS.map((s) => ({ value: s.value, label: s.label }))}
            />
          </SettingsRow>
        </>
      )}
    </SettingsSection>
  );
}

function SettingsBody({ onClose }: { onClose: () => void }) {
  const t = useT();
  const setLocationFromMap = useSettingsStore((s) => s.setLocationFromMap);

  const pickOnMap = () => {
    setLocationFromMap(true);
    onClose();
  };

  return (
    <Tabs defaultValue="general" className="flex min-h-0 flex-1 flex-col">
      <div className="px-4 pb-3 sm:px-6">
        <TabsList className="flex h-auto w-full gap-1 rounded-lg p-1">
          <TabsTrigger value="general" className={TAB_TRIGGER}>
            <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <span className="truncate">{t('settings.tab.general')}</span>
          </TabsTrigger>
          <TabsTrigger value="prayer-times" className={TAB_TRIGGER}>
            <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <span className="truncate">{t('settings.tab.prayerTimes')}</span>
          </TabsTrigger>
          <TabsTrigger value="reminders" className={TAB_TRIGGER}>
            <Bell className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <span className="truncate">{t('settings.tab.reminders')}</span>
          </TabsTrigger>
        </TabsList>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto border-t bg-muted/30 px-4 py-5 sm:px-6">
        <TabsContent value="general" className="mt-0">
          <GeneralTab onPickOnMap={pickOnMap} />
        </TabsContent>
        <TabsContent value="prayer-times" className="mt-0">
          <PrayerTimesTab />
        </TabsContent>
        <TabsContent value="reminders" className="mt-0">
          <ReminderSettings />
        </TabsContent>

        <nav
          aria-label={t('settings.links')}
          className="mt-8 flex items-center justify-center gap-1 text-xs text-muted-foreground"
        >
          {(
            [
              ['/about', t('settings.about')],
              ['/privacy', t('settings.privacy')],
              ['/terms', t('settings.terms')],
            ] as const
          ).map(([to, label], i) => (
            <span key={to} className="flex items-center gap-1">
              {i > 0 && <span aria-hidden="true">&middot;</span>}
              <Link
                to={to}
                onClick={onClose}
                className="inline-flex min-h-11 items-center rounded px-2 transition-colors hover:text-foreground"
              >
                {label}
              </Link>
            </span>
          ))}
        </nav>
      </div>
    </Tabs>
  );
}

export function SettingsDialog() {
  const t = useT();
  const isMobile = useIsMobile();
  const { settingsOpen, setSettingsOpen } = useUiStore();
  const close = () => setSettingsOpen(false);

  const title = (
    <span className="flex items-center gap-2">
      <Settings2 className="h-4 w-4 text-primary" aria-hidden />
      {t('settings.title')}
    </span>
  );

  const trigger = (
    <Button
      variant="ghost"
      size="icon"
      className="rounded-full text-muted-foreground hover:text-foreground"
      aria-label={t('settings.title')}
      onClick={() => setSettingsOpen(true)}
    >
      <Settings2 className="h-5 w-5" />
    </Button>
  );

  if (isMobile) {
    return (
      <>
        {trigger}
        <Drawer open={settingsOpen} onOpenChange={setSettingsOpen}>
          <DrawerContent
            className="h-[88svh] max-h-[88svh]"
            onOpenAutoFocus={(e) => e.preventDefault()}
          >
            <div className="px-4 pb-3 pt-2">
              <DrawerTitle className="text-base font-semibold">{title}</DrawerTitle>
              <DrawerDescription className="sr-only">{t('settings.title')}</DrawerDescription>
            </div>
            <SettingsBody onClose={close} />
          </DrawerContent>
        </Drawer>
      </>
    );
  }

  return (
    <>
      {trigger}
      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent
          className="flex h-[min(680px,85vh)] w-[calc(100vw-2rem)] max-w-lg flex-col gap-0 overflow-hidden p-0"
          onOpenAutoFocus={(e) => e.preventDefault()}
        >
          <div className="px-6 pb-4 pt-5">
            <DialogTitle className="text-base font-semibold">{title}</DialogTitle>
            <DialogDescription className="sr-only">{t('settings.title')}</DialogDescription>
          </div>
          <SettingsBody onClose={close} />
        </DialogContent>
      </Dialog>
    </>
  );
}
