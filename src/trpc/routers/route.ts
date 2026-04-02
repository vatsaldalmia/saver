import { z } from 'zod';
import { createTRPCRouter, baseProcedure, protectedProcedure } from '../init';
import { TRPCError } from '@trpc/server';

export const routeRouter = createTRPCRouter({
  getSavedRoutes: protectedProcedure
    .query(async ({ ctx }) => {
      return await ctx.prisma.savedRoute.findMany({
        where: { userId: ctx.userId },
        orderBy: { createdAt: 'desc' },
      });
    }),

  saveRoute: protectedProcedure
    .input(z.object({
      name: z.string(),
      originLat: z.number(),
      originLng: z.number(),
      destLat: z.number(),
      destLng: z.number(),
      distanceKm: z.number(),
      estimatedMinutes: z.number(),
    }))
    .mutation(async ({ ctx, input }) => {
      return await ctx.prisma.savedRoute.create({
        data: {
          userId: ctx.userId,
          ...input
        }
      });
    }),

  deleteRoute: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const route = await ctx.prisma.savedRoute.findUnique({ where: { id: input.id } });
      if (!route || route.userId !== ctx.userId) {
         throw new TRPCError({ code: 'NOT_FOUND' });
      }

      await ctx.prisma.savedRoute.delete({ where: { id: input.id } });
      return { success: true };
    }),

  suggestAlternatives: baseProcedure
    .input(z.object({
      originLat: z.number(),
      originLng: z.number(),
      destLat: z.number(),
      destLng: z.number(),
    }))
    .query(async ({ input }) => {
      try {
        // Fetch alternative routes from public OSRM mapping server
        const url = `https://router.project-osrm.org/route/v1/driving/${input.originLng},${input.originLat};${input.destLng},${input.destLat}?alternatives=true&overview=full&geometries=geojson`;
        
        const response = await fetch(url);
        if (!response.ok) throw new Error('OSRM request failed');
        
        const data = await response.json();
        if (data.code !== 'Ok') throw new Error(data.code);

        // Map OSRM routes to our standard format
        return data.routes.map((route: any, index: number) => {
           // OSRM returns duration in seconds, distance in meters
           const distanceKm = route.distance / 1000;
           const durationMins = route.duration / 60;
           
           // Dummy safety score calculation for demo - in a real app this would overlay with traffic incidents
           const mockIncidentsOnRoute = Math.floor(Math.random() * 3);
           const safetyScore = mockIncidentsOnRoute === 0 ? 'HIGH' : mockIncidentsOnRoute === 1 ? 'MEDIUM' : 'LOW';

           return {
             id: `route-${index}`,
             distanceKm: Number(distanceKm.toFixed(1)),
             estimatedMinutes: Math.round(durationMins),
             incidents: mockIncidentsOnRoute,
             safetyScore,
             geometry: route.geometry, // GeoJSON for Leaflet to draw
           };
        }).sort((a: any, b: any) => {
           // Sort by fewest incidents, then quickest time
           if (a.incidents !== b.incidents) return a.incidents - b.incidents;
           return a.estimatedMinutes - b.estimatedMinutes;
        });
      } catch (err) {
        console.error("Routing error:", err);
        throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to fetch route alternatives' });
      }
    })
});
