import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { LANGUAGES, useI18n, type Language } from '@/i18n';
import { useSettingsStore } from '@/store/settings-store';

export function LanguageSwitcher({ id = 'language' }: { id?: string }) {
  const { language } = useI18n();
  const setLanguage = useSettingsStore((s) => s.setLanguage);

  return (
    <Select value={language} onValueChange={(v) => setLanguage(v as Language)}>
      <SelectTrigger id={id} className="w-32 shrink-0">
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
  );
}
