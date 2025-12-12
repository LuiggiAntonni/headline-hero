import { router } from '../trpc'
import { experimentsRouter } from './experiments'

export const appRouter = router({
  experiments: experimentsRouter,
})

export type AppRouter = typeof appRouter
