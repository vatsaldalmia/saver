import dynamic from 'next/dynamic';
import { Skeleton } from './ui/skeleton';

// Use dynamic import so leaflet isn't requested in SSR
const MapComponentInternal = dynamic(() => import('./MapComponentInternal'), {
  ssr: false,
  loading: () => <Skeleton className="w-full h-full min-h-[300px] rounded-lg" />
});

export function MapComponent(props: any) {
  return <MapComponentInternal {...props} />;
}
