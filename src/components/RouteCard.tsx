import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { Route, Clock, ShieldAlert, Bookmark, AlertTriangle } from 'lucide-react';

interface RouteData {
  id: string;
  distanceKm: number;
  estimatedMinutes: number;
  incidents: number;
  safetyScore: 'HIGH' | 'MEDIUM' | 'LOW';
  geometry?: any;
}

interface Props {
  route: RouteData;
  onSave?: (route: RouteData) => void;
}

export function RouteCard({ route, onSave }: Props) {
  const isSafe = route.safetyScore === 'HIGH';
  const isWarning = route.safetyScore === 'MEDIUM';
  
  const safetyColor = isSafe ? 'emerald' : isWarning ? 'amber' : 'red';
  const safetyProgress = isSafe ? 90 : isWarning ? 60 : 30;

  return (
    <Card className={`overflow-hidden border-l-4 transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 active:scale-[0.99] ${
      isSafe ? 'border-l-emerald-500 hover:shadow-emerald-500/10' 
      : isWarning ? 'border-l-amber-500 hover:shadow-amber-500/10' 
      : 'border-l-red-500 hover:shadow-red-500/10'
    }`}>
      <CardContent className="p-4">
        {/* Stats Row */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex gap-5">
            <div>
              <div className="text-xs text-muted-foreground flex items-center gap-1 mb-1 font-medium">
                <Route size={12} /> Distance
              </div>
              <div className="font-black text-lg">{route.distanceKm} <span className="text-xs font-medium text-muted-foreground">km</span></div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground flex items-center gap-1 mb-1 font-medium">
                <Clock size={12} /> Duration
              </div>
              <div className="font-black text-lg">{route.estimatedMinutes} <span className="text-xs font-medium text-muted-foreground">min</span></div>
            </div>
          </div>
          <Badge 
            variant={isSafe ? 'default' : isWarning ? 'secondary' : 'destructive'}
            className={`px-2.5 py-1 font-bold text-xs ${
              isSafe ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20'
              : isWarning ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30 hover:bg-amber-500/20'
              : 'bg-red-500/15 text-red-400 border border-red-500/30'
            }`}
          >
            <ShieldAlert size={12} className="mr-1" />
            {route.safetyScore}
          </Badge>
        </div>

        {/* Safety Progress Bar */}
        <div className="mb-4">
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-xs text-muted-foreground font-medium">Safety Index</span>
            <span className={`text-xs font-bold text-${safetyColor}-400`}>{safetyProgress}%</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-700 ease-out ${
                isSafe ? 'bg-gradient-to-r from-emerald-500 to-teal-400' 
                : isWarning ? 'bg-gradient-to-r from-amber-500 to-orange-400' 
                : 'bg-gradient-to-r from-red-500 to-orange-500'
              }`}
              style={{ width: `${safetyProgress}%` }}
            />
          </div>
        </div>
        
        {/* Incidents row */}
        <div className="flex justify-between items-center bg-muted/50 p-3 rounded-xl text-sm mb-4">
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <AlertTriangle size={14} /> Active Incidents
          </span>
          <span className={`font-bold ${route.incidents > 0 ? `text-${safetyColor}-400` : 'text-emerald-400'}`}>
            {route.incidents}
          </span>
        </div>

        <Separator className="mb-4 bg-border/50" />
        
        <Button 
          variant="outline" 
          className="w-full h-11 rounded-xl font-semibold hover:bg-primary/10 hover:text-primary hover:border-primary/30 transition-all" 
          onClick={() => onSave?.(route)}
        >
          <Bookmark size={16} className="mr-2" /> Save Route
        </Button>
      </CardContent>
    </Card>
  );
}
