import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useT, type TranslationKey } from '@/i18n';
import { ALADHAN_METHODS, ALADHAN_SCHOOLS } from '@/services/aladhan';
import { useSettingsStore, type ThemePreference } from '@/store/settings-store';
import { useUiStore } from '@/store/ui-store';
import { Close as DialogClose } from '@radix-ui/react-dialog';
import { ArrowUpDown, Bell, Clock, MapPin, Moon, Settings2, Star, Sun, SunMoon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LanguageSwitcher } from './language-switcher';
import { ReminderSettings } from './reminder-settings';

const RADIUS_OPTIONS = [100, 500, 1000, 2000];

const THEME_OPTIONS: { value: ThemePreference; label: TranslationKey; icon: typeof Sun }[] = [
  { value: 'light', label: 'settings.themeLight', icon: Sun },
  { value: 'dark', label: 'settings.themeDark', icon: Moon },
  { value: 'system', label: 'settings.themeSystem', icon: SunMoon },
];

const optionClass = (active: boolean) =>
  cn(
    'flex min-h-11 items-center justify-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors',
    active ? 'border-primary bg-accent text-accent-foreground' : 'border-border hover:bg-muted'
  );

export function SettingsDialog() {
  const {
    radius,
    setRadius,
    rankPreference,
    setRankPreference,
    theme,
    setTheme,
    setLocationFromMap,
    aladhan,
    setAladhan,
  } = useSettingsStore();
  const { settingsOpen, setSettingsOpen } = useUiStore();
  const t = useT();

  return (
    <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full text-muted-foreground hover:text-foreground"
          aria-label={t('settings.title')}
        >
          <Settings2 className="h-5 w-5" />
        </Button>
      </DialogTrigger>

      <DialogContent className="w-[calc(100vw-2rem)] max-w-md sm:max-w-lg max-h-[90vh] overflow-y-auto overflow-x-hidden no-scrollbar">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <Settings2 className="h-4 w-4" />
            {t('settings.title')}
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="general" className="mt-1">
          <TabsList className="grid h-auto w-full grid-cols-2">
            <TabsTrigger value="general" className="min-h-10 gap-1.5 text-sm">
              <Settings2 className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{t('settings.tab.general')}</span>
            </TabsTrigger>
            <TabsTrigger value="prayer-times" className="min-h-10 gap-1.5 text-sm">
              <Clock className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{t('settings.tab.prayerTimes')}</span>
            </TabsTrigger>
            <TabsTrigger value="reminders" className="flex-1 gap-1 text-xs sm:gap-1.5 sm:text-sm w-full sm:w-auto">
              <Bell className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{t('settings.tab.reminders')}</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="space-y-6 pt-4">
            <fieldset className="space-y-3">
              <legend className="text-sm font-medium">{t('settings.appearance')}</legend>
              <div className="grid grid-cols-3 gap-2">
                {THEME_OPTIONS.map(({ value, label, icon: Icon }) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={theme === value}
                    onClick={() => setTheme(value)}
                    className={optionClass(theme === value)}
                  >
                    <Icon className="h-4 w-4" aria-hidden />
                    {t(label)}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="border-t" />

            <LanguageSwitcher />

            <div className="border-t" />

            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <Label htmlFor="set-location-from-map" className="text-sm font-medium">
                  {t('settings.locationFromMap')}
                </Label>
                <p className="text-xs text-muted-foreground">{t('settings.locationFromMapHint')}</p>
              </div>
              <DialogClose asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setLocationFromMap(true)}
                  className="shrink-0 border"
                  aria-label="Choose location on map"
                >
                  <MapPin className="h-4 w-4 text-primary" />
                </Button>
              </DialogClose>
            </div>

            <div className="border-t" />

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <Label className="text-sm font-medium">{t('settings.radius')}</Label>
                  <p className="text-xs text-muted-foreground">
                    {t('settings.radiusHint')}
                  </p>
                </div>
                <span className="shrink-0 rounded-md bg-accent px-2 py-0.5 text-sm font-semibold text-accent-foreground">
                  {radius >= 1000 ? `${radius / 1000} km` : `${radius} m`}
                </span>
              </div>

              <Slider
                aria-label="Search radius in metres"
                min={100}
                max={2000}
                step={100}
                value={[radius]}
                onValueChange={([v]) => setRadius(v)}
                className="w-full"
              />

              <div className="flex justify-between text-xs text-muted-foreground">
                {RADIUS_OPTIONS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRadius(r)}
                    className={cn(
                      'min-h-11 min-w-11 rounded-md px-1 transition-colors hover:text-foreground',
                      radius === r && 'font-semibold text-primary'
                    )}
                  >
                    {r >= 1000 ? `${r / 1000}km` : `${r}m`}
                  </button>
                ))}
              </div>

              <p className="wrap-break-word text-xs italic text-muted-foreground">
                {t('settings.radiusNote')}
              </p>
            </div>

            <div className="border-t" />

            <div className="space-y-3">
              <div>
                <Label className="text-sm font-medium">{t('settings.sortBy')}</Label>
                <p className="text-xs text-muted-foreground">{t('settings.sortByHint')}</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRankPreference('DISTANCE')}
                  aria-pressed={rankPreference === 'DISTANCE'}
                  className={optionClass(rankPreference === 'DISTANCE')}
                >
                  <ArrowUpDown className="h-3.5 w-3.5" />
                  {t('settings.sort.distance')}
                </button>
                <button
                  type="button"
                  onClick={() => setRankPreference('POPULARITY')}
                  aria-pressed={rankPreference === 'POPULARITY'}
                  className={optionClass(rankPreference === 'POPULARITY')}
                >
                  <Star className="h-3.5 w-3.5" />
                  {t('settings.sort.popularity')}
                </button>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="prayer-times" className="space-y-5 pt-4">
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <Label htmlFor="aladhan-enabled" className="text-sm font-medium">
                  {t('settings.aladhan')}
                </Label>
                <p className="text-xs text-muted-foreground">{t('settings.aladhanHint')}</p>
              </div>
              <Switch
                id="aladhan-enabled"
                checked={aladhan.enabled}
                onCheckedChange={(checked) => setAladhan({ enabled: checked })}
                className="shrink-0"
              />
            </div>

            {aladhan.enabled && (
              <>
                <div className="border-t" />

                <div className="rounded-lg border bg-accent/60 p-3">
                  <p className="text-xs text-accent-foreground">
                    {t('settings.aladhanInfoBefore')}{' '}
                    <a
                      href="https://aladhan.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-2"
                    >
                      AlAdhan.com
                    </a>{' '}
                    {t('settings.aladhanInfoAfter')}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="aladhan-method" className="text-sm font-medium">
                    {t('settings.method')}
                  </Label>
                  <p className="text-xs text-muted-foreground">{t('settings.methodHint')}</p>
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
                </div>

                <div className="space-y-2">
                  <Label htmlFor="aladhan-school" className="text-sm font-medium">
                    {t('settings.school')}
                  </Label>
                  <p className="text-xs text-muted-foreground">{t('settings.schoolHint')}</p>
                  <Select
                    value={String(aladhan.school)}
                    onValueChange={(val) => setAladhan({ school: Number(val) })}
                  >
                    <SelectTrigger id="aladhan-school" className="w-full">
                      <SelectValue placeholder={t('settings.schoolPlaceholder')} />
                    </SelectTrigger>
                    <SelectContent>
                      {ALADHAN_SCHOOLS.map((s) => (
                        <SelectItem key={s.value} value={String(s.value)}>
                          {s.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}
          </TabsContent>

          <TabsContent value="reminders" className="pt-4">
            <ReminderSettings />
          </TabsContent>
        </Tabs>

        <div className="border-t pt-3 flex items-center justify-center gap-3 text-xs text-muted-foreground">
          <DialogClose asChild>
            <Link
              to="/about"
              className="inline-flex min-h-11 items-center px-1 transition-colors hover:text-foreground"
            >
              {t('settings.about')}
            </Link>
          </DialogClose>
          <span aria-hidden="true">&middot;</span>
          <DialogClose asChild>
            <Link
              to="/privacy"
              className="inline-flex min-h-11 items-center px-1 transition-colors hover:text-foreground"
            >
              {t('settings.privacy')}
            </Link>
          </DialogClose>
          <span aria-hidden="true">&middot;</span>
          <DialogClose asChild>
            <Link
              to="/terms"
              className="inline-flex min-h-11 items-center px-1 transition-colors hover:text-foreground"
            >
              {t('settings.terms')}
            </Link>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
