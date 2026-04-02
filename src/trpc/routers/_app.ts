import { baseProcedure, createTRPCRouter } from '../init';
import { authRouter } from './auth';
import { trafficRouter } from './traffic';
import { parkingRouter } from './parking';
import { challanRouter } from './challan';
import { routeRouter } from './route';
import { alertRouter } from './alert';

export const appRouter = createTRPCRouter({
  health: baseProcedure.query(() => ({ status: 'ok' })),
  auth: authRouter,
  traffic: trafficRouter,
  parking: parkingRouter,
  challan: challanRouter,
  route: routeRouter,
  alert: alertRouter,
});

export type AppRouter = typeof appRouter;