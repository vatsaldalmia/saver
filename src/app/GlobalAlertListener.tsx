'use client';
import { useProximityPolling } from '@/hooks/useProximityPolling';
import { toast } from 'sonner';
import { useEffect, useRef } from 'react';

export function GlobalAlertListener() {
  const { alert } = useProximityPolling();
  const lastAlertRef = useRef<string | null>(null);

  useEffect(() => {
    if (alert && alert.riskLevel === 'HIGH') {
      const key = `${alert.riskLevel}-${alert.suggestedAction}`;
      // Avoid duplicate toasts
      if (lastAlertRef.current !== key) {
        lastAlertRef.current = key;
        toast.warning('⚠️ Proximity Alert', {
          description: alert.suggestedAction || 'Vehicle detected in close proximity — drive carefully!',
          duration: 6000,
        });
        // Allow re-triggering after 10s
        setTimeout(() => { lastAlertRef.current = null; }, 10000);
      }
    }
  }, [alert]);

  return null;
}
