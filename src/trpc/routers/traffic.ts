import { z } from 'zod';
import { createTRPCRouter, baseProcedure, protectedProcedure } from '../init';

// Simple JS implementation of Haversine distance
function getDistanceFromLatLonInKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  var R = 6371; // Radius of the earth in km
  var dLat = deg2rad(lat2-lat1);  // deg2rad below
  var dLon = deg2rad(lon2-lon1); 
  var a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * 
    Math.sin(dLon/2) * Math.sin(dLon/2)
    ; 
  var c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
  var d = R * c; // Distance in km
  return d;
}

function deg2rad(deg: number) {
  return deg * (Math.PI/180)
}

export const trafficRouter = createTRPCRouter({
  getIncidents: baseProcedure
    .input(z.object({
      lat: z.number(),
      lng: z.number(),
      radiusKm: z.number().default(10),
    }))
    .query(async ({ ctx, input }) => {
      // In a real app we'd use PostGIS, but for simplicity we fetch active ones and filter in JS
      const incidents = await ctx.prisma.trafficIncident.findMany({
        where: { isActive: true }
      });

      return incidents.filter((incident: any) => 
        getDistanceFromLatLonInKm(input.lat, input.lng, incident.latitude, incident.longitude) <= input.radiusKm
      ).map((inc: any) => ({
         ...inc,
         distance: getDistanceFromLatLonInKm(input.lat, input.lng, inc.latitude, inc.longitude)
      }));
    }),

  reportIncident: protectedProcedure
    .input(z.object({
      lat: z.number(),
      lng: z.number(),
      type: z.enum(['ACCIDENT', 'CONGESTION', 'OVERSPEEDING_ZONE']),
      description: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      // Create user report
      const report = await ctx.prisma.incidentReport.create({
        data: {
          userId: ctx.userId,
          latitude: input.lat,
          longitude: input.lng,
          type: input.type,
          description: input.description,
        }
      });

      // Also create a validated traffic incident (simplified logic here)
      const incident = await ctx.prisma.trafficIncident.create({
        data: {
          latitude: input.lat,
          longitude: input.lng,
          type: input.type,
          severity: input.type === 'ACCIDENT' ? 'HIGH' : 'MEDIUM',
          description: input.description,
        }
      });

      return { report, incident };
    }),

  resolveIncident: baseProcedure // In reality this would be admin/system only
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      return await ctx.prisma.trafficIncident.update({
        where: { id: input.id },
        data: { isActive: false, resolvedAt: new Date() }
      });
    }),
});
