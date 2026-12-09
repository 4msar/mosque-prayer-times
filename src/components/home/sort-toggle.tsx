import { SegmentedControl } from '@/components/settings/settings-section';
import { useI18n } from '@/i18n';
import { useSettingsStore, type ListSort } from '@/store/settings-store';
import { ArrowUpDown, Clock } from 'lucide-react';

export function SortToggle({ className }: { className?: string }) {
  const { t } = useI18n();
  const listSort = useSettingsStore((s) => s.listSort);
  const setListSort = useSettingsStore((s) => s.setListSort);
  return (
    <div className={className}>
      <SegmentedControl<ListSort>
        label={t('nearby.sortLabel')}
        value={listSort}
        onChange={setListSort}
        options={[
          { value: 'jamaah', label: t('nearby.sortJamaah'), icon: Clock },
          { value: 'distance', label: t('nearby.sortDistance'), icon: ArrowUpDown },
        ]}
      />
    </div>
  );
}
