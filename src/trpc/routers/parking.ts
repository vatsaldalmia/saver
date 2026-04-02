import { z } from 'zod';
import { createTRPCRouter, baseProcedure, protectedProcedure } from '../init';
import { TRPCError } from '@trpc/server';

function getDistanceFromLatLonInKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  var R = 6371; 
  var dLat = deg2rad(lat2-lat1);
  var dLon = deg2rad(lon2-lon1); 
  var a = Math.sin(dLat/2) * Math.sin(dLat/2) + Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * Math.sin(dLon/2) * Math.sin(dLon/2); 
  var c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
  return R * c;
}

function deg2rad(deg: number) {
  return deg * (Math.PI/180)
}

export const parkingRouter = createTRPCRouter({
  findNearby: baseProcedure
    .input(z.object({
      lat: z.number(),
      lng: z.number(),
      radiusKm: z.number().default(10),
    }))
    .query(async ({ ctx, input }) => {
      const lots = await ctx.prisma.parkingLot.findMany();
      
      const lotsWithDistance = lots.map((lot: any) => ({
        ...lot,
        distance: getDistanceFromLatLonInKm(input.lat, input.lng, lot.latitude, lot.longitude)
      }));

      return lotsWithDistance
        .filter((lot: any) => lot.distance <= input.radiusKm && lot.availableSlots > 0)
        .sort((a: any, b: any) => a.distance - b.distance);
    }),

  getLotDetails: baseProcedure
    .input(z.object({ lotId: z.string() }))
    .query(async ({ ctx, input }) => {
      const lot = await ctx.prisma.parkingLot.findUnique({
        where: { id: input.lotId },
        include: { parkingSlots: { orderBy: { slotNumber: 'asc' } } }
      });
      if (!lot) throw new TRPCError({ code: 'NOT_FOUND', message: 'Lot not found' });
      return lot;
    }),

  updateSlotAvailability: baseProcedure // Typically called by IoT sensors
    .input(z.object({
      slotId: z.string(),
      isAvailable: z.boolean()
    }))
    .mutation(async ({ ctx, input }) => {
      const slot = await ctx.prisma.parkingSlot.findUnique({ where: { id: input.slotId } });
      if (!slot) throw new TRPCError({ code: 'NOT_FOUND' });

      return await ctx.prisma.$transaction(async (tx: any) => {
         const updatedSlot = await tx.parkingSlot.update({
           where: { id: input.slotId },
           data: { isAvailable: input.isAvailable }
         });

         const availableCount = await tx.parkingSlot.count({
           where: { lotId: slot.lotId, isAvailable: true }
         });

         await tx.parkingLot.update({
           where: { id: slot.lotId },
           data: { availableSlots: availableCount }
         });

         return updatedSlot;
      });
    }),

  reserveSlot: protectedProcedure
    .input(z.object({ slotId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      // Very simplifed reservation logic
      const slot = await ctx.prisma.parkingSlot.findUnique({ where: { id: input.slotId } });
      if (!slot || !slot.isAvailable) throw new TRPCError({ code: 'CONFLICT', message: 'Slot unavailable' });

      return await ctx.prisma.$transaction(async (tx: any) => {
         const updatedSlot = await tx.parkingSlot.update({
           where: { id: input.slotId },
           data: { isAvailable: false }
         });

         const availableCount = await tx.parkingSlot.count({
           where: { lotId: slot.lotId, isAvailable: true }
         });

         await tx.parkingLot.update({
           where: { id: slot.lotId },
           data: { availableSlots: availableCount }
         });

         return updatedSlot;
      });
    })
});
