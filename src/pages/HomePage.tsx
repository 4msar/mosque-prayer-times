import { Header } from '@/components/layouts';
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import { useSettingsStore } from '@/store/settings-store';
import { GoogleMapsContainer } from '@/containers/google-maps';
import { OpenLayersContainer } from '@/containers/open-layers';

export default function HomePage() {
  useMapsLibrary('maps');
  const { mapProvider } = useSettingsStore();

  return (
    <div className="flex h-dvh min-h-dvh flex-col">
      <Header />
      {mapProvider === 'openlayers' ? <OpenLayersContainer /> : <GoogleMapsContainer />}
    </div>
  );
}
