import { z } from 'zod';
import { createTRPCRouter, protectedProcedure } from '../init';
import { TRPCError } from '@trpc/server';

export const challanRouter = createTRPCRouter({
  getUserChallans: protectedProcedure
    .query(async ({ ctx }) => {
      return await ctx.prisma.challan.findMany({
        where: { userId: ctx.userId },
        orderBy: { issuedAt: 'desc' }
      });
    }),

  payChallan: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const challan = await ctx.prisma.challan.findUnique({ where: { id: input.id } });
      
      if (!challan || challan.userId !== ctx.userId) {
        throw new TRPCError({ code: 'NOT_FOUND' });
      }
      
      if (challan.status === 'PAID') {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'Already paid' });
      }

      // Simulate payment processing...
      
      return await ctx.prisma.challan.update({
        where: { id: input.id },
        data: { status: 'PAID', paidAt: new Date() }
      });
    }),

  // Admin route (but we just make it protected for demo)
  createChallan: protectedProcedure
    .input(z.object({
      targetUserId: z.string(),
      vehicleNumber: z.string(),
      violationType: z.string(),
      amount: z.number(),
      description: z.string().optional()
    }))
    .mutation(async ({ ctx, input }) => {
      return await ctx.prisma.challan.create({
        data: {
          userId: input.targetUserId,
          vehicleNumber: input.vehicleNumber,
          violationType: input.violationType,
          amount: input.amount,
          description: input.description,
        }
      });
    })
});
