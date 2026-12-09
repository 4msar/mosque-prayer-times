import { Home, MapPin } from 'lucide-react';
import { Button } from '../ui/button';
import { Link } from 'react-router-dom';
import { useI18n } from '@/i18n';

export const Footer = ({ placeId }: { placeId: string }) => {
  const { t } = useI18n();
  return (
    <footer className="sticky bottom-0 flex items-center justify-center gap-2 border-t bg-card/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur">
      <Button asChild>
        <Link to="/">
          <Home aria-hidden />
          {t('footer.home')}
        </Link>
      </Button>
      <Button variant="secondary" asChild>
        <Link to={`/?placeId=${placeId}`}>
          <MapPin aria-hidden />
          {t('footer.viewOnMap')}
        </Link>
      </Button>
    </footer>
  );
};
