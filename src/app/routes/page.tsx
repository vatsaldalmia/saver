'use client';
import { useTRPC } from '@/trpc/client';
import { useQuery, useMutation } from '@tanstack/react-query';
import { MapComponent } from '@/components/MapComponent';
import { RouteCard } from '@/components/RouteCard';
import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MapIcon, ListIcon, Navigation } from 'lucide-react';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';

export default function RoutesPage() {
  const [view, setView] = useState<string>('list');
  const trpc = useTRPC();
  
  const { data: routes, isLoading } = useQuery(trpc.route.suggestAlternatives.queryOptions({
    originLat: 12.9692, originLng: 79.1559,
    destLat: 12.9165, destLng: 79.1325
  }));

  const saveMutation = useMutation(trpc.route.saveRoute.mutationOptions({
    onSuccess: () => toast.success('Route saved! 🗺️'),
    onError: (e: any) => toast.error(e.message)
  }));

  const routeList = (routes as unknown as any[]) || [];

  return (
    <div className="h-[calc(100vh-3.5rem)] flex">
      {/* Sidebar */}
      <div className="w-[380px] shrink-0 border-r border-border/30 bg-card/30 flex flex-col">
        <div className="p-4 border-b border-border/30">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-8 h-8 rounded-lg bg-violet-500/10 flex items-center justify-center">
              <Navigation size={16} className="text-violet-400" />
            </div>
            <div>
              <h2 className="font-bold text-sm">Route Planner</h2>
              <p className="text-[11px] text-muted-foreground">{routeList.length} alternatives found</p>
            </div>
          </div>

          {/* Origin/Destination */}
          <Card className="bg-card/30 border-border/20 mb-3">
            <CardContent className="p-3">
              <div className="flex items-start gap-2.5">
                <div className="flex flex-col items-center gap-0.5 mt-0.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-blue-500 ring-2 ring-blue-500/20" />
                  <div className="w-px h-5 bg-border/40" />
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-emerald-500/20" />
                </div>
                <div className="flex-1 space-y-2">
                  <div>
                    <p className="text-[9px] text-muted-foreground font-semibold uppercase tracking-wider">From</p>
                    <p className="font-semibold text-xs">VIT Campus, Vellore</p>
                  </div>
                  <div>
                    <p className="text-[9px] text-muted-foreground font-semibold uppercase tracking-wider">To</p>
                    <p className="font-semibold text-xs">Katpadi Junction</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Tabs value={view} onValueChange={setView}>
            <TabsList className="w-full h-8 bg-muted/30 rounded-lg p-0.5">
              <TabsTrigger value="list" className="flex-1 rounded-md text-xs font-semibold data-[state=active]:bg-violet-500 data-[state=active]:text-white">
                <ListIcon size={12} className="mr-1" /> Routes
              </TabsTrigger>
              <TabsTrigger value="map" className="flex-1 rounded-md text-xs font-semibold data-[state=active]:bg-violet-500 data-[state=active]:text-white">
                <MapIcon size={12} className="mr-1" /> Map
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-3">
          {isLoading ? (
            [1,2,3].map(i => <Skeleton key={i} className="h-40 w-full rounded-xl" />)
          ) : routeList.length === 0 ? (
            <div className="text-center py-12">
              <Navigation size={32} className="mx-auto text-muted-foreground/15 mb-2" />
              <p className="text-xs text-muted-foreground">No routes available</p>
            </div>
          ) : (
            routeList.map((route: any) => (
              <RouteCard key={route.id} route={route} onSave={() => saveMutation.mutate({
                name: `Campus → Katpadi (${route.distanceKm}km)`,
                originLat: 12.9692, originLng: 79.1559,
                destLat: 12.9165, destLng: 79.1325,
                distanceKm: route.distanceKm, estimatedMinutes: route.estimatedMinutes
              })} />
            ))
          )}
        </div>
      </div>

      {/* Map */}
      <div className="flex-1">
        <MapComponent center={[12.9400, 79.1450]} zoom={12} />
      </div>
    </div>
  );
}
