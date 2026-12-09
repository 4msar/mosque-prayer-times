import { useI18n } from '@/i18n';
import { cn } from '@/lib/utils';
import { ChevronRight, Info } from 'lucide-react';
import { Link } from 'react-router-dom';

export function MosqueDetailsLink({
  placeId,
  name,
  className,
}: {
  placeId: string;
  name?: string;
  className?: string;
}) {
  const { t } = useI18n();
  return (
    <Link
      to={`/mosque/${placeId}`}
      state={name ? { name } : undefined}
      className={cn(
        'inline-flex min-h-9 items-center gap-1.5 text-sm font-medium text-primary underline-offset-2 hover:underline print:hidden',
        className
      )}
    >
      <Info className="h-4 w-4" aria-hidden />
      {t('details.viewDetails')}
      <ChevronRight className="h-4 w-4" aria-hidden />
    </Link>
  );
}
