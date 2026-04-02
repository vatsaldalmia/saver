'use client';
import { useTRPC } from '@/trpc/client';
import { useQuery, useMutation } from '@tanstack/react-query';
import { MapComponent } from '@/components/MapComponent';
import { ParkingLotCard } from '@/components/ParkingLotCard';
import { useState } from 'react';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription } from '@/components/ui/drawer';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MapPin, LayoutGrid, Car, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';

export default function ParkingPage() {
  const [view, setView] = useState<string>('map');
  const [selectedLot, setSelectedLot] = useState<string | null>(null);

  const trpc = useTRPC();

  const { data: lots, isLoading } = useQuery(trpc.parking.findNearby.queryOptions({
    lat: 12.9165, lng: 79.1325, radiusKm: 20
  }));

  const { data: lotDetails } = useQuery({
    ...trpc.parking.getLotDetails.queryOptions({ lotId: selectedLot || '' }),
    enabled: !!selectedLot
  });

  const reserveMutation = useMutation(trpc.parking.reserveSlot.mutationOptions({
    onSuccess: () => {
      toast.success('Slot reserved successfully! 🎉');
      setSelectedLot(null);
    },
    onError: (e: any) => toast.error(e.message)
  }));

  const lotList = (lots as unknown as any[]) || [];
  const markers = lotList.map((lot: any) => ({
    lat: lot.latitude, lng: lot.longitude,
    title: `${lot.name} — ${lot.availableSlots} free`
  }));
  const totalAvailable = lotList.reduce((sum: number, l: any) => sum + l.availableSlots, 0);

  return (
    <div className="h-[calc(100vh-3.5rem)] flex">
      {/* Sidebar */}
      <div className="w-[340px] shrink-0 border-r border-border/30 bg-card/30 flex flex-col">
        <div className="p-4 border-b border-border/30">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
              <Car size={16} className="text-emerald-400" />
            </div>
            <div>
              <h2 className="font-bold text-sm">Smart Parking</h2>
              <p className="text-[11px] text-muted-foreground">{totalAvailable} slots available</p>
            </div>
          </div>
          <Tabs value={view} onValueChange={setView}>
            <TabsList className="w-full h-8 bg-muted/30 rounded-lg p-0.5">
              <TabsTrigger value="map" className="flex-1 rounded-md text-xs font-semibold data-[state=active]:bg-emerald-500 data-[state=active]:text-white">
                <MapPin size={12} className="mr-1" /> Map
              </TabsTrigger>
              <TabsTrigger value="list" className="flex-1 rounded-md text-xs font-semibold data-[state=active]:bg-emerald-500 data-[state=active]:text-white">
                <LayoutGrid size={12} className="mr-1" /> List
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
          {isLoading ? (
            [1,2,3].map(i => <Skeleton key={i} className="h-24 w-full rounded-xl" />)
          ) : lotList.length === 0 ? (
            <div className="text-center py-12">
              <Car size={32} className="mx-auto text-muted-foreground/15 mb-2" />
              <p className="text-xs text-muted-foreground">No parking lots found</p>
            </div>
          ) : (
            lotList.map((lot: any) => (
              <ParkingLotCard key={lot.id} lot={lot} onClick={() => setSelectedLot(lot.id)} />
            ))
          )}
        </div>
      </div>

      {/* Map or list full view */}
      <div className="flex-1">
        {isLoading ? <Skeleton className="w-full h-full" /> : (
          <MapComponent center={[12.9165, 79.1325]} zoom={13} markers={markers} />
        )}
      </div>

      {/* Slot reservation dialog (desktop-friendly instead of drawer) */}
      <Dialog open={!!selectedLot} onOpenChange={(open) => !open && setSelectedLot(null)}>
        <DialogContent className="rounded-xl border-border/30 bg-card/95 backdrop-blur-xl max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-black">{(lotDetails as any)?.name}</DialogTitle>
            <DialogDescription className="text-sm">
              ₹{(lotDetails as any)?.pricePerHour}/hr · Tap a green slot to reserve
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-5 gap-2 mt-2">
            {(lotDetails as any)?.parkingSlots?.map((slot: any) => (
              <button key={slot.id} disabled={!slot.isAvailable || reserveMutation.isPending}
                onClick={() => reserveMutation.mutate({ slotId: slot.id })}
                className={`h-11 rounded-lg font-bold text-xs transition-all duration-200 ${
                  slot.isAvailable 
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500 hover:text-white hover:scale-105 active:scale-95' 
                    : 'bg-muted/20 text-muted-foreground/25 cursor-not-allowed'
                }`}>
                {slot.isAvailable ? slot.slotNumber : '✕'}
              </button>
            ))}
          </div>
          <div className="flex items-center justify-center gap-5 mt-3 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-emerald-500/15 border border-emerald-500/25" /> Available</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-muted/20" /> Occupied</span>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
