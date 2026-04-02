'use client';
import { AlertTriangle, X, ShieldAlert } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

interface Props {
  show: boolean;
  message: string;
  onDismiss: () => void;
}

export function AlertBanner({ show, message, onDismiss }: Props) {
  if (!show) return null;

  return (
    <div className="fixed top-0 left-0 w-full z-[100] animate-in slide-in-from-top-full duration-500">
      <div className="bg-gradient-to-r from-red-600 via-red-500 to-orange-500 p-0.5 shadow-2xl shadow-red-500/30">
        <div className="bg-red-950/90 backdrop-blur-xl px-4 py-3.5 flex items-center gap-3">
          {/* Pulsing icon */}
          <div className="relative flex-shrink-0">
            <div className="absolute inset-0 bg-red-500 rounded-xl animate-ping opacity-30" />
            <div className="relative w-11 h-11 rounded-xl bg-red-500/20 flex items-center justify-center border border-red-500/30">
              <ShieldAlert size={22} className="text-red-400" />
            </div>
          </div>
          
          <div className="flex-1 min-w-0">
            <p className="font-black text-sm text-red-100 tracking-wide uppercase">⚠ Proximity Alert</p>
            <p className="text-xs text-red-200/80 font-medium truncate mt-0.5">{message}</p>
          </div>
          
          <Button 
            variant="ghost" 
            size="icon"
            onClick={onDismiss} 
            className="flex-shrink-0 w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white border-0"
          >
            <X size={16} />
          </Button>
        </div>
      </div>
    </div>
  );
}
