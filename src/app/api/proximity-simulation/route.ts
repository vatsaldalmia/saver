import { getSessionUserId } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { NextResponse } from 'next/server';
import { trpc } from '@/trpc/server'; // We need server-side action or direct Prisma access here

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { vehicleSpeed, nearbyVehicles } = body;
    
    // Attempt session cookie
    const userId = await getSessionUserId();
    
    if (!userId) {
       return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let maxRisk = 'LOW';
    let minTTC = Infinity;
    
    // Very simplified collision math from SRS REQ-1
    for (const v of nearbyVehicles) {
      const relativeSpeed = vehicleSpeed - v.speed;
      let ttc = Infinity;
      if (relativeSpeed > 0) {
        ttc = v.distance / relativeSpeed;
      }
      
      minTTC = Math.min(minTTC, ttc);
      
      if (ttc < 2 || v.distance < 5) {
        maxRisk = 'HIGH';
      } else if (ttc < 5 || v.distance < 15) {
         if (maxRisk !== 'HIGH') maxRisk = 'MEDIUM';
      }
    }

    let action = 'SAFE';
    if (maxRisk === 'HIGH') action = 'BRAKE IMMEDIATELY!';
    if (maxRisk === 'MEDIUM') action = 'INCREASE FOLLOWING DISTANCE';

    // Log the alert to DB via direct Prisma call since it's a backend handler route
    if (maxRisk !== 'LOW') {
      await prisma.proximityAlert.create({
        data: {
          userId,
          riskLevel: maxRisk as 'HIGH'|'MEDIUM'|'LOW',
          relativeSpeed: vehicleSpeed, 
          proximityMeters: minTTC === Infinity ? nearbyVehicles[0]?.distance || 0 : minTTC * vehicleSpeed
        }
      });
    }

    return NextResponse.json({ 
      riskLevel: maxRisk,
      TTC: minTTC === Infinity ? null : minTTC,
      suggestedAction: action
    });
    
  } catch (err) {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }
}
