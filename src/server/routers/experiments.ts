import { z } from 'zod'
import { router, protectedProcedure } from '../trpc'
import { nanoid } from 'nanoid'

export const experimentsRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    return ctx.db.experiment.findMany({
      where: { userId: ctx.session.user.id },
      include: {
        variations: true,
        _count: {
          select: { events: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    })
  }),

  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        variations: z.array(
          z.object({
            name: z.string(),
            headline: z.string(),
            isControl: z.boolean(),
          })
        ).min(2),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Create API token for this experiment
      const apiToken = await ctx.db.apiToken.create({
        data: {
          token: `hh_${nanoid(32)}`,
          name: `${input.name} - Token`,
          userId: ctx.session.user.id,
        },
      })

      // Create experiment with variations
      const experiment = await ctx.db.experiment.create({
        data: {
          name: input.name,
          description: input.description,
          userId: ctx.session.user.id,
          apiTokenId: apiToken.id,
          variations: {
            create: input.variations,
          },
        },
        include: {
          variations: true,
          apiToken: true,
        },
      })

      return experiment
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const experiment = await ctx.db.experiment.findFirst({
        where: {
          id: input.id,
          userId: ctx.session.user.id,
        },
        include: {
          variations: {
            include: {
              _count: {
                select: {
                  events: true,
                },
              },
            },
          },
          apiToken: true,
        },
      })

      if (!experiment) {
        throw new Error('Experiment not found')
      }

      return experiment
    }),

  updateStatus: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        status: z.enum(['draft', 'running', 'paused', 'completed']),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return ctx.db.experiment.update({
        where: { id: input.id },
        data: { status: input.status },
      })
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      return ctx.db.experiment.delete({
        where: { id: input.id },
      })
    }),

  getAnalytics: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const experiment = await ctx.db.experiment.findFirst({
        where: {
          id: input.id,
          userId: ctx.session.user.id,
        },
        include: {
          variations: {
            include: {
              events: true,
            },
          },
        },
      })

      if (!experiment) {
        throw new Error('Experiment not found')
      }

      // Calculate analytics for each variation
      const analytics = experiment.variations.map((variation) => {
        const impressions = variation.events.filter((e) => e.type === 'impression').length
        const conversions = variation.events.filter((e) => e.type === 'conversion').length
        const conversionRate = impressions > 0 ? (conversions / impressions) * 100 : 0

        return {
          variationId: variation.id,
          variationName: variation.name,
          headline: variation.headline,
          impressions,
          conversions,
          conversionRate: parseFloat(conversionRate.toFixed(2)),
          isControl: variation.isControl,
        }
      })

      return {
        experiment,
        analytics,
      }
    }),
})
