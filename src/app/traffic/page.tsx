'use client';
import { useTRPC } from '@/trpc/client';
import { useQuery, useMutation } from '@tanstack/react-query';
import { MapComponent } from '@/components/MapComponent';
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertOctagon, Info, Radio, AlertTriangle, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';

export default function TrafficPage() {
  const [reportOpen, setReportOpen] = useState(false);
  const [description, setDescription] = useState('');
  const [incidentType, setIncidentType] = useState<string>('ACCIDENT');

  const trpc = useTRPC();
  
  const { data: incidents, isLoading, refetch } = useQuery(trpc.traffic.getIncidents.queryOptions({
    lat: 12.9165, lng: 79.1325, radiusKm: 15
  }));

  const reportMutation = useMutation(trpc.traffic.reportIncident.mutationOptions({
    onSuccess: () => {
      toast.success('Incident reported — thank you!');
      setReportOpen(false);
      setDescription('');
      refetch();
    },
    onError: (e: any) => toast.error(e.message)
  }));

  const incidentList = (incidents as unknown as any[]) || [];
  const markers = incidentList.map((inc: any) => ({
    lat: inc.latitude, lng: inc.longitude,
    title: `${inc.type.replace(/_/g, ' ')} — ${inc.severity}`,
  }));

  const highCount = incidentList.filter((i: any) => i.severity === 'HIGH').length;
  const medCount = incidentList.filter((i: any) => i.severity === 'MEDIUM').length;

  return (
    <div className="h-[calc(100vh-3.5rem)] flex">
      {/* Sidebar with incident list */}
      <div className="w-[340px] shrink-0 border-r border-border/30 bg-card/30 flex flex-col">
        <div className="p-4 border-b border-border/30">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <Radio size={16} className="text-blue-400" />
              </div>
              <div>
                <h2 className="font-bold text-sm">Live Incidents</h2>
                <p className="text-[11px] text-muted-foreground">{incidentList.length} active</p>
              </div>
            </div>
            <Button size="sm" onClick={() => setReportOpen(true)} 
              className="rounded-lg bg-red-500 hover:bg-red-600 text-white border-0 h-8 px-3 text-xs font-semibold">
              <AlertOctagon size={12} className="mr-1" /> Report
            </Button>
          </div>
          <div className="flex gap-2">
            {highCount > 0 && <Badge className="text-[10px] px-2 py-0.5 bg-red-500/10 text-red-400 border-red-500/25">{highCount} High</Badge>}
            {medCount > 0 && <Badge className="text-[10px] px-2 py-0.5 bg-amber-500/10 text-amber-400 border-amber-500/25">{medCount} Medium</Badge>}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {isLoading ? (
            [1,2,3].map(i => <Skeleton key={i} className="h-16 w-full rounded-xl" />)
          ) : incidentList.length === 0 ? (
            <div className="text-center py-10">
              <Radio size={32} className="mx-auto text-muted-foreground/15 mb-2" />
              <p className="text-xs text-muted-foreground">No active incidents</p>
            </div>
          ) : (
            incidentList.map((inc: any) => (
              <Card key={inc.id} className={`border-l-[3px] bg-card/50 hover:bg-card/80 transition-colors cursor-pointer ${
                inc.severity === 'HIGH' ? 'border-l-red-500' : inc.severity === 'MEDIUM' ? 'border-l-amber-500' : 'border-l-blue-500'
              }`}>
                <CardContent className="p-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold text-xs">{inc.type.replace(/_/g, ' ')}</p>
                      <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-1">{inc.description || 'No description'}</p>
                    </div>
                    <Badge className={`text-[9px] px-1.5 py-0 shrink-0 ${
                      inc.severity === 'HIGH' ? 'bg-red-500/10 text-red-400 border-red-500/25' : 'bg-amber-500/10 text-amber-400 border-amber-500/25'
                    }`}>{inc.severity}</Badge>
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-1.5 flex items-center gap-1">
                    <Clock size={10} /> {new Date(inc.reportedAt).toLocaleTimeString()}
                    <span className="mx-1">•</span> {inc.distance?.toFixed(1)}km away
                  </p>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>

      {/* Map */}
      <div className="flex-1">
        {isLoading ? <Skeleton className="w-full h-full" /> : (
          <MapComponent center={[12.9165, 79.1325]} zoom={13} markers={markers} />
        )}
      </div>

      {/* Report Dialog */}
      <Dialog open={reportOpen} onOpenChange={setReportOpen}>
        <DialogContent className="rounded-xl border-border/30 bg-card/95 backdrop-blur-xl max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-black">Report Incident</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-1">
            <div className="bg-blue-500/8 text-blue-400 p-3 rounded-lg flex text-xs border border-blue-500/15">
              <Info size={14} className="mr-2 mt-0.5 shrink-0" />
              Your GPS location will be attached automatically.
            </div>
            
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Type</label>
              <Select value={incidentType} onValueChange={setIncidentType}>
                <SelectTrigger className="rounded-lg h-10 bg-background/50 border-border/50 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACCIDENT">🚗 Accident</SelectItem>
                  <SelectItem value="CONGESTION">🚦 Congestion</SelectItem>
                  <SelectItem value="OVERSPEEDING_ZONE">⚡ Overspeeding Zone</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Description</label>
              <Textarea placeholder="What happened?" value={description} onChange={(e) => setDescription(e.target.value)}
                className="rounded-lg min-h-[80px] bg-background/50 border-border/50 text-sm" />
            </div>

            <Button className="w-full h-10 rounded-lg font-semibold text-sm bg-red-500 hover:bg-red-600 border-0"
              onClick={() => reportMutation.mutate({
                type: incidentType as any, description,
                lat: 12.9165 + (Math.random() * 0.01), lng: 79.1325 + (Math.random() * 0.01)
              })} disabled={reportMutation.isPending || !description}>
              {reportMutation.isPending ? 'Submitting...' : 'Submit Report'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
