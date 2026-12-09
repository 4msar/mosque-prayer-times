import { Footer, Header } from '@/components/layouts';
import { MosqueDetailsContent } from '@/components/mosque-details-content';
import { useMosqueDetails } from '@/hooks/use-mosque-details';
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import { useEffect } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { useI18n } from '@/i18n';

export default function MosqueDetailsPage() {
  useMapsLibrary('maps');
  const { placeId } = useParams<{ placeId: string }>();
  const location = useLocation();
  const routeState = location.state as {
    name?: string;
    address?: string;
    latitude?: number;
    longitude?: number;
  } | null;

  const { t } = useI18n();
  const { data: place } = useMosqueDetails(placeId ?? null);
  const title = routeState?.name ?? place?.displayName ?? undefined;

  useEffect(() => {
    document.title = `${title ?? t('header.mosqueDetails')} - ${t('app.name')}`;
  }, [title, t]);

  if (!placeId) return null;

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <Header mosqueDetailsPage={true} title={title} />

      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-4 sm:px-6">
        <MosqueDetailsContent
          placeId={placeId}
          initialName={routeState?.name}
          initialAddress={routeState?.address}
          initialLatitude={routeState?.latitude}
          initialLongitude={routeState?.longitude}
        />
      </main>

      <Footer placeId={placeId} />
    </div>
  );
}
