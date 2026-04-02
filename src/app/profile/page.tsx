'use client';
import { useTRPC } from '@/trpc/client';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useAuth } from '@/components/AuthProvider';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Navigation, ShieldAlert, Award, Route, Clock, ChevronRight, Mail, Car, Bell, Siren, ParkingCircle, MapPin } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';

export default function ProfilePage() {
  const trpc = useTRPC();
  const { user } = useAuth();

  const { data: savedRoutes, isLoading } = useQuery({
    ...trpc.route.getSavedRoutes.queryOptions(),
    retry: false,
  });

  const settingsMutation = useMutation(trpc.auth.updateSettings.mutationOptions({
    onSuccess: () => toast.success('Setting updated'),
    onError: () => toast.error('Update failed'),
  }));

  const routeList = (savedRoutes as unknown as any[]) || [];
  const initials = user?.name?.split(' ').map((w: string) => w[0]).join('').toUpperCase() || '?';

  const settings = [
    { key: 'notificationsEnabled', label: 'Push Notifications', desc: 'Alert sounds & banners', icon: Bell, value: user?.notificationsEnabled },
    { key: 'accidentAlertsEnabled', label: 'Accident Alerts', desc: 'Nearby crash warnings', icon: Siren, value: user?.accidentAlertsEnabled },
    { key: 'parkingAlertsEnabled', label: 'Parking Updates', desc: 'Slot availability changes', icon: ParkingCircle, value: user?.parkingAlertsEnabled },
    { key: 'routeAlertsEnabled', label: 'Route Warnings', desc: 'Congestion & hazards', icon: MapPin, value: user?.routeAlertsEnabled },
  ];

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-10 space-y-4">
        <Skeleton className="h-6 w-24" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6"><Skeleton className="h-40 rounded-xl" /><Skeleton className="h-40 rounded-xl md:col-span-2" /></div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <ShieldAlert size={18} className="text-primary" />
        <h1 className="text-xl font-black">Account & Settings</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column - User card */}
        <div className="space-y-5">
          <Card className="bg-card/40 border-border/30 overflow-hidden">
            <div className="h-16 bg-gradient-to-r from-primary/10 to-violet-500/10" />
            <CardContent className="p-5 -mt-8 text-center">
              <Avatar className="w-16 h-16 mx-auto mb-3 ring-4 ring-background shadow-lg">
                <AvatarFallback className="bg-gradient-to-br from-primary to-violet-500 text-white text-lg font-black">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <h2 className="text-base font-black">{user?.name}</h2>
              <p className="text-xs text-muted-foreground flex items-center justify-center gap-1 mt-0.5">
                <Mail size={11} /> {user?.email}
              </p>
              <div className="flex items-center justify-center gap-2 mt-3">
                <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-[10px] px-2 py-0.5 font-bold">
                  <Award size={10} className="mr-1" /> Premium
                </Badge>
                {user?.vehicleType && (
                  <Badge variant="outline" className="text-[10px] px-2 py-0.5 font-semibold">
                    <Car size={10} className="mr-1" /> {user.vehicleType}
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right column - Settings + Routes */}
        <div className="lg:col-span-2 space-y-5">
          {/* Alert Settings */}
          <Card className="bg-card/40 border-border/30 overflow-hidden">
            <CardContent className="p-0">
              <div className="px-5 py-3.5 border-b border-border/20">
                <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldAlert size={12} /> Alert Preferences
                </h3>
              </div>
              <div className="divide-y divide-border/15">
                {settings.map(pref => (
                  <div key={pref.key} className="flex items-center justify-between px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-muted/40 flex items-center justify-center">
                        <pref.icon size={14} className="text-muted-foreground" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold">{pref.label}</p>
                        <p className="text-[11px] text-muted-foreground">{pref.desc}</p>
                      </div>
                    </div>
                    <Switch defaultChecked={pref.value ?? true}
                      onCheckedChange={(checked: boolean) => settingsMutation.mutate({ [pref.key]: checked } as any)} />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Saved Routes */}
          <Card className="bg-card/40 border-border/30 overflow-hidden">
            <CardContent className="p-0">
              <div className="px-5 py-3.5 border-b border-border/20">
                <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                  <Navigation size={12} /> Saved Routes ({routeList.length})
                </h3>
              </div>
              {routeList.length === 0 ? (
                <div className="p-8 text-center">
                  <Route size={28} className="mx-auto text-muted-foreground/15 mb-2" />
                  <p className="text-xs text-muted-foreground">No saved routes</p>
                </div>
              ) : (
                <div className="divide-y divide-border/15">
                  {routeList.map((route: any) => (
                    <div key={route.id} className="flex items-center justify-between px-5 py-3 hover:bg-muted/20 transition-colors group">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-violet-500/10 flex items-center justify-center">
                          <Route size={14} className="text-violet-400" />
                        </div>
                        <div>
                          <p className="font-semibold text-sm">{route.name}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[11px] text-muted-foreground flex items-center gap-0.5"><Navigation size={9} /> {route.distanceKm}km</span>
                            <span className="text-[11px] text-muted-foreground flex items-center gap-0.5"><Clock size={9} /> {route.estimatedMinutes}min</span>
                          </div>
                        </div>
                      </div>
                      <ChevronRight size={14} className="text-muted-foreground/20 group-hover:text-primary/50 transition-colors" />
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
