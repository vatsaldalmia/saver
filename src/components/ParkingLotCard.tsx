import { MapPin, Car, ChevronRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

interface ParkingLot {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  totalSlots: number;
  availableSlots: number;
  pricePerHour: number;
  distance: number;
}

interface Props {
  lot: ParkingLot;
  onClick: () => void;
}

export function ParkingLotCard({ lot, onClick }: Props) {
  const occupancy = ((lot.totalSlots - lot.availableSlots) / lot.totalSlots) * 100;
  const isAlmostFull = lot.availableSlots <= 3;
  const isFull = lot.availableSlots === 0;
  
  return (
    <Card 
      className="cursor-pointer transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 hover:border-primary/30 active:scale-[0.99] group overflow-hidden" 
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-bold text-base">{lot.name}</h3>
              {isAlmostFull && !isFull && (
                <Badge className="text-[10px] px-1.5 py-0 bg-amber-500/15 text-amber-400 border border-amber-500/30 hover:bg-amber-500/20">
                  Filling up
                </Badge>
              )}
              {isFull && (
                <Badge variant="destructive" className="text-[10px] px-1.5 py-0">
                  Full
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin size={12} /> {lot.distance.toFixed(1)} km away
            </div>
          </div>
          <div className="text-right flex-shrink-0 ml-3 flex items-center gap-2">
            <div>
              <span className="font-black text-lg">₹{lot.pricePerHour}</span>
              <span className="text-xs text-muted-foreground">/hr</span>
            </div>
            <ChevronRight size={16} className="text-muted-foreground/40 group-hover:text-primary transition-colors" />
          </div>
        </div>
        
        {/* Occupancy bar */}
        <div className="mt-3">
          <div className="flex justify-between items-center mb-1.5">
            <div className="flex items-center gap-1.5 text-xs font-medium">
              <Car size={14} className="text-primary" />
              <span className={lot.availableSlots > 0 ? 'text-emerald-400' : 'text-red-400'}>
                {lot.availableSlots} slots free
              </span>
              <span className="text-muted-foreground">/ {lot.totalSlots} total</span>
            </div>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-500 ${
                occupancy > 80 ? 'bg-gradient-to-r from-red-500 to-orange-500' 
                : occupancy > 50 ? 'bg-gradient-to-r from-amber-500 to-yellow-400' 
                : 'bg-gradient-to-r from-emerald-500 to-teal-400'
              }`}
              style={{ width: `${occupancy}%` }}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
