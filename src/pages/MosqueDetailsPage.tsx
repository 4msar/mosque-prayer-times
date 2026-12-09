import { Footer, Header } from '@/components/layouts';
import { MosqueDetailsContent } from '@/components/mosque-details-content';
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import { useEffect } from 'react';
import { useLocation, useParams } from 'react-router-dom';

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

  useEffect(() => {
    document.title = `${routeState?.name ?? 'Mosque Details'} - Prayer Times`;
  }, [routeState?.name]);

  if (!placeId) return null;

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <Header mosqueDetailsPage={true} />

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
