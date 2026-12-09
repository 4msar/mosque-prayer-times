import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { LANGUAGES, useI18n, type Language } from '@/i18n';
import { useSettingsStore } from '@/store/settings-store';

export function LanguageSwitcher() {
  const { t, language } = useI18n();
  const setLanguage = useSettingsStore((s) => s.setLanguage);

  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <Label htmlFor="language" className="text-sm font-medium">
          {t('settings.language')}
        </Label>
        <p className="text-xs text-muted-foreground">{t('settings.languageHint')}</p>
      </div>
      <Select value={language} onValueChange={(v) => setLanguage(v as Language)}>
        <SelectTrigger id="language" className="w-32 shrink-0">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {LANGUAGES.map((l) => (
            <SelectItem key={l.value} value={l.value} lang={l.value}>
              {l.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
