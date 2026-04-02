'use client';
import { useTRPC } from '@/trpc/client';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/components/AuthProvider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Car, Shield, Navigation, FileText, Zap, ChevronRight, AlertTriangle, Activity, BarChart3 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

export default function Dashboard() {
  const { user } = useAuth();
  const trpc = useTRPC();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Fetch all dashboard data in parallel
  const { data: stats } = useQuery({
    ...trpc.alert.getAlertStats.queryOptions(),
    retry: false,
  });

  const { data: incidents } = useQuery({
    ...trpc.traffic.getIncidents.queryOptions({ lat: 12.9165, lng: 79.1325, radiusKm: 15 }),
    retry: false,
  });

  const { data: parkingLots } = useQuery({
    ...trpc.parking.findNearby.queryOptions({ lat: 12.9165, lng: 79.1325, radiusKm: 20 }),
    retry: false,
  });

  const { data: challans } = useQuery({
    ...trpc.challan.getUserChallans.queryOptions(),
    retry: false,
  });

  const { data: savedRoutes } = useQuery({
    ...trpc.route.getSavedRoutes.queryOptions(),
    retry: false,
  });

  // Compute real stats
  const highCount = stats?.HIGH || 0;
  const medCount = stats?.MEDIUM || 0;
  const lowCount = stats?.LOW || 0;
  const safetyScore = Math.max(0, 100 - highCount * 10 - medCount * 5);
  const scoreColor = safetyScore >= 80 ? '#34d399' : safetyScore >= 50 ? '#fbbf24' : '#f87171';
  const scoreLabel = safetyScore >= 80 ? 'Excellent' : safetyScore >= 50 ? 'Moderate' : 'Critical';

  const incidentList = (incidents as unknown as any[]) || [];
  const lotList = (parkingLots as unknown as any[]) || [];
  const challanList = (challans as unknown as any[]) || [];
  const routeList = (savedRoutes as unknown as any[]) || [];

  const totalFreeSlots = lotList.reduce((sum: number, l: any) => sum + (l.availableSlots || 0), 0);
  const pendingChallans = challanList.filter((c: any) => c.status === 'PENDING');
  const totalDue = pendingChallans.reduce((sum: number, c: any) => sum + c.amount, 0);

  const quickLinks = [
    { name: 'Live Traffic', desc: 'Monitor real-time incidents and road conditions in your area', icon: MapPin, href: '/traffic', iconBg: 'bg-blue-500/10', iconColor: 'text-blue-400', stat: `${incidentList.length} active` },
    { name: 'Smart Parking', desc: 'Find and reserve available parking slots near you', icon: Car, href: '/parking', iconBg: 'bg-emerald-500/10', iconColor: 'text-emerald-400', stat: `${totalFreeSlots} slots free` },
    { name: 'E-Challan', desc: 'View pending fines and make instant online payments', icon: FileText, href: '/challan', iconBg: 'bg-amber-500/10', iconColor: 'text-amber-400', stat: totalDue > 0 ? `₹${totalDue.toLocaleString()} due` : 'All clear' },
    { name: 'Route Planner', desc: 'Get safe alternative routes with real-time hazard data', icon: Navigation, href: '/routes', iconBg: 'bg-violet-500/10', iconColor: 'text-violet-400', stat: `${routeList.length} saved` },
  ];

  return (
    <div className="min-h-[calc(100vh-3.5rem)]">
      {/* Hero */}
      <div className="relative overflow-hidden border-b border-border/30">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-violet-500/5" />
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/3 rounded-full blur-[120px]" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 py-10">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {/* Welcome */}
            <div className="lg:col-span-2">
              <Badge variant="outline" className="rounded-full px-3 py-1 text-[11px] font-semibold bg-primary/5 border-primary/20 text-primary mb-4">
                <Zap size={11} className="mr-1" /> SAVER Dashboard
              </Badge>
              <h1 className="text-3xl font-black tracking-tight mb-2">
                Welcome back, <span className="text-primary">{user?.name?.split(' ')[0] || 'Driver'}</span>
              </h1>
              <p className="text-muted-foreground text-sm max-w-xl leading-relaxed">
                Monitor your driving safety score, track nearby incidents, manage challans, and find safe routes — all powered by IoT proximity sensors.
              </p>
            </div>

            {/* Safety Score Card */}
            <Card className="bg-card/50 backdrop-blur-sm border-border/30">
              <CardContent className="p-5">
                <div className="flex items-center gap-4">
                  <div className="relative w-[80px] h-[80px] shrink-0">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="8" className="text-muted/15" />
                      <circle cx="50" cy="50" r="40" fill="none" stroke={scoreColor} strokeWidth="8" strokeLinecap="round"
                        strokeDasharray={`${(mounted ? safetyScore : 0) * 2.51} 251`}
                        className="transition-all duration-1000 ease-out"
                        style={{ filter: `drop-shadow(0 0 4px ${scoreColor}40)` }}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-xl font-black" style={{ color: scoreColor }}>{mounted ? safetyScore : '--'}</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground font-medium mb-1">Safety Score</p>
                    <p className="font-bold text-sm" style={{ color: scoreColor }}>{scoreLabel}</p>
                    <div className="flex gap-3 mt-2 text-[11px] text-muted-foreground">
                      <span><b className="text-red-400">{highCount}</b> high</span>
                      <span><b className="text-amber-400">{medCount}</b> med</span>
                      <span><b className="text-emerald-400">{lowCount}</b> low</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Quick Access Grid */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg font-bold">Quick Access</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Navigate to any feature</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickLinks.map(item => (
            <button
              key={item.href}
              onClick={() => router.push(item.href)}
              className="group relative overflow-hidden rounded-xl bg-card/40 border border-border/30 p-5 text-left transition-all duration-300 hover:border-primary/25 hover:bg-card/60 hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-0.5 active:scale-[0.98]"
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`w-10 h-10 rounded-xl ${item.iconBg} flex items-center justify-center transition-transform duration-300 group-hover:scale-110`}>
                  <item.icon size={20} className={item.iconColor} />
                </div>
                <ChevronRight size={14} className="text-muted-foreground/20 group-hover:text-primary/50 transition-all duration-300 group-hover:translate-x-0.5 mt-1" />
              </div>
              <h3 className="font-bold text-sm mb-1">{item.name}</h3>
              <p className="text-[11px] text-muted-foreground leading-relaxed">{item.desc}</p>
              <div className="mt-3 pt-3 border-t border-border/20">
                <span className="text-[11px] font-semibold text-primary/70">{item.stat}</span>
              </div>
            </button>
          ))}
        </div>

        {/* Activity warning */}
        {highCount > 0 && (
          <Card className="mt-6 bg-red-500/5 border-red-500/15">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center shrink-0">
                <AlertTriangle size={18} className="text-red-400" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-sm text-red-400">{highCount} high-risk proximity alerts detected</p>
                <p className="text-xs text-muted-foreground">Please drive carefully. Your safety score is affected by recent incidents.</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
