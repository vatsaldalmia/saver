import { useState, useEffect, useCallback } from 'react';

// Real system would use websockets or IoT endpoints.
// We simulate with polling — but only when the page is visible and user is likely logged in.
export function useProximityPolling() {
  const [alert, setAlert] = useState<{riskLevel: string; suggestedAction: string} | null>(null);

  const clearAlert = useCallback(() => setAlert(null), []);

  useEffect(() => {
    // Poll every 8s to avoid spamming
    const interval = setInterval(async () => {
      // Don't poll if tab is not visible
      if (document.hidden) return;

      try {
        const response = await fetch('/api/proximity-simulation', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            vehicleSpeed: 60, 
            nearbyVehicles: [
              // Randomize to occasionally trigger alerts
              { distance: Math.random() * 50, speed: Math.random() * 40 }
            ]
          })
        });

        if (response.ok) {
          const data = await response.json();
          if (data.riskLevel === 'HIGH') {
            setAlert(data);
            // Auto-dismiss after 6 seconds
            setTimeout(() => setAlert(null), 6000);
          }
        }
        // If 401 (not logged in), silently ignore
      } catch {
        // ignore network errors
      }
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  return { alert, clearAlert };
}
