import { z } from 'zod';
import { createTRPCRouter, protectedProcedure } from '../init';
import { TRPCError } from '@trpc/server';

export const alertRouter = createTRPCRouter({
  logProximityAlert: protectedProcedure
    .input(z.object({
      riskLevel: z.enum(['LOW', 'MEDIUM', 'HIGH']),
      relativeSpeed: z.number(),
      proximityMeters: z.number(),
    }))
    .mutation(async ({ ctx, input }) => {
      // Don't log LOW alerts to save DB space
      if (input.riskLevel === 'LOW') return { logged: false };

      const alert = await ctx.prisma.proximityAlert.create({
        data: {
          userId: ctx.userId,
          riskLevel: input.riskLevel,
          relativeSpeed: input.relativeSpeed,
          proximityMeters: input.proximityMeters,
        }
      });
      return { logged: true, alertId: alert.id };
    }),

  acknowledgeAlert: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const alert = await ctx.prisma.proximityAlert.findUnique({ where: { id: input.id } });
      if (!alert || alert.userId !== ctx.userId) throw new TRPCError({ code: 'NOT_FOUND' });

      return await ctx.prisma.proximityAlert.update({
        where: { id: input.id },
        data: { acknowledged: true }
      });
    }),

  getAlertHistory: protectedProcedure
    .input(z.object({ limit: z.number().default(20) }))
    .query(async ({ ctx, input }) => {
      return await ctx.prisma.proximityAlert.findMany({
        where: { userId: ctx.userId },
        orderBy: { detectedAt: 'desc' },
        take: input.limit
      });
    }),

  getAlertStats: protectedProcedure
    .query(async ({ ctx }) => {
      // Get counts grouped by risk level for the dashboard
      const stats = await ctx.prisma.proximityAlert.groupBy({
        by: ['riskLevel'],
        where: { userId: ctx.userId },
        _count: { riskLevel: true }
      });

      // Default structure
      const result = { HIGH: 0, MEDIUM: 0, LOW: 0 };
      for (const stat of stats) {
        result[stat.riskLevel as keyof typeof result] = stat._count.riskLevel;
      }
      return result;
    })
});
