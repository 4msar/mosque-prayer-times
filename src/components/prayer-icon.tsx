import type { PrayerKey } from '@/types';
import { Moon, Sun, SunMedium, Sunrise, Sunset, Users, type LucideProps } from 'lucide-react';

const ICONS: Record<PrayerKey, typeof Sun> = {
  fajr: Sunrise,
  dhuhr: Sun,
  asr: SunMedium,
  maghrib: Sunset,
  isha: Moon,
  jummah: Users,
};

export const PrayerIcon = ({ prayer, ...props }: { prayer: PrayerKey } & LucideProps) => {
  const Icon = ICONS[prayer];
  return <Icon aria-hidden {...props} />;
};
