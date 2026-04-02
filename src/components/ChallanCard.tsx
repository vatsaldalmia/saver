import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { format } from 'date-fns';
import { CheckCircle2, AlertCircle, IndianRupee, Calendar, Car } from 'lucide-react';

interface Props {
  challan: {
    id: string;
    vehicleNumber: string;
    violationType: string;
    amount: number;
    status: 'PENDING' | 'PAID';
    issuedAt: string | Date;
    description?: string | null;
  };
  onPay?: (id: string) => void;
  isPaying?: boolean;
}

export function ChallanCard({ challan, onPay, isPaying }: Props) {
  const isPaid = challan.status === 'PAID';

  return (
    <Card className={`overflow-hidden border-l-4 transition-all duration-300 hover:shadow-lg ${
      isPaid ? 'border-l-emerald-500 hover:shadow-emerald-500/5' : 'border-l-red-500 hover:shadow-red-500/5'
    }`}>
      <CardContent className="p-4">
        {/* Top Row: Violation Type + Amount */}
        <div className="flex justify-between items-start mb-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h4 className="font-bold text-base">{challan.violationType.replace(/_/g, ' ')}</h4>
              <Badge 
                variant={isPaid ? 'default' : 'destructive'}
                className={`text-[10px] px-2 py-0.5 font-bold ${
                  isPaid ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20' : ''
                }`}
              >
                {isPaid ? <CheckCircle2 size={10} className="mr-1" /> : <AlertCircle size={10} className="mr-1" />}
                {challan.status}
              </Badge>
            </div>
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Car size={12} /> {challan.vehicleNumber}
              </span>
              <span className="flex items-center gap-1">
                <Calendar size={12} /> {format(new Date(challan.issuedAt), 'dd MMM yyyy')}
              </span>
            </div>
          </div>
          <div className="text-right flex-shrink-0 ml-3">
            <div className={`flex items-center gap-0.5 text-xl font-black ${isPaid ? 'text-muted-foreground' : 'text-foreground'}`}>
              <IndianRupee size={18} />
              {challan.amount.toLocaleString()}
            </div>
          </div>
        </div>
        
        {!isPaid && onPay && (
          <>
            <Separator className="my-3 bg-border/50" />
            <Button 
              className="w-full h-11 rounded-xl font-bold bg-gradient-to-r from-red-500 to-orange-500 hover:opacity-90 transition-opacity text-white border-0 shadow-lg shadow-red-500/15"
              onClick={() => onPay(challan.id)}
              disabled={isPaying}
            >
              {isPaying ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Processing...
                </span>
              ) : 'Pay Now'}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
