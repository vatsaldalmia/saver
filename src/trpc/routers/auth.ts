import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import { createTRPCRouter, baseProcedure, protectedProcedure } from '../init';
import { hashPassword, comparePassword, setSessionCookie, clearSessionCookie } from '../../lib/auth';

export const authRouter = createTRPCRouter({
  register: baseProcedure
    .input(z.object({
      name: z.string().min(2),
      email: z.string().email(),
      password: z.string().min(6),
    }))
    .mutation(async ({ ctx, input }) => {
      const exists = await ctx.prisma.user.findUnique({ where: { email: input.email } });
      if (exists) {
        throw new TRPCError({ code: 'CONFLICT', message: 'User already exists' });
      }

      const passwordHash = await hashPassword(input.password);
      const user = await ctx.prisma.user.create({
        data: {
          name: input.name,
          email: input.email,
          passwordHash,
        },
      });

      await setSessionCookie(user.id);
      return { id: user.id, name: user.name, email: user.email };
    }),

  login: baseProcedure
    .input(z.object({
      email: z.string().email(),
      password: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      const user = await ctx.prisma.user.findUnique({ where: { email: input.email } });
      
      if (!user) {
        throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Invalid credentials' });
      }

      const validPassword = await comparePassword(input.password, user.passwordHash);
      if (!validPassword) {
        throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Invalid credentials' });
      }

      await setSessionCookie(user.id);
      return { id: user.id, name: user.name, email: user.email };
    }),

  logout: baseProcedure
    .mutation(async () => {
      await clearSessionCookie();
      return { success: true };
    }),

  getSession: baseProcedure
    .query(async ({ ctx }) => {
      if (!ctx.userId) return null;
      const user = await ctx.prisma.user.findUnique({ 
        where: { id: ctx.userId },
        select: { id: true, name: true, email: true, vehicleType: true, language: true,
          notificationsEnabled: true, accidentAlertsEnabled: true, parkingAlertsEnabled: true, routeAlertsEnabled: true
        }
      });
      return user;
    }),

  updateProfile: protectedProcedure
    .input(z.object({
      name: z.string().min(2).optional(),
      vehicleType: z.string().optional(),
      language: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const user = await ctx.prisma.user.update({
        where: { id: ctx.userId },
        data: input,
        select: { id: true, name: true, email: true, vehicleType: true, language: true }
      });
      return user;
    }),

  updateSettings: protectedProcedure
    .input(z.object({
      notificationsEnabled: z.boolean().optional(),
      accidentAlertsEnabled: z.boolean().optional(),
      parkingAlertsEnabled: z.boolean().optional(),
      routeAlertsEnabled: z.boolean().optional()
    }))
    .mutation(async ({ ctx, input }) => {
      const user = await ctx.prisma.user.update({
        where: { id: ctx.userId },
        data: input,
      });
      return { success: true };
    })
});
