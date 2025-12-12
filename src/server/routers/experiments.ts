import { z } from 'zod'
import { router, protectedProcedure } from '../trpc'
import { nanoid } from 'nanoid'
import { analyzeExperiment, type VariationStats } from '@/lib/statistics'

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
            name: z.string().min(1),
            headline: z.string().min(1, 'Headline cannot be empty'),
            isControl: z.boolean(),
            styles: z.string().optional(),
            customCss: z.string().optional(),
            animation: z.string().optional(),
          })
        ).min(2, 'At least 2 variations required'),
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
            create: input.variations.map((v) => ({
              name: v.name,
              headline: v.headline,
              isControl: v.isControl,
              styles: v.styles ? JSON.stringify(v.styles) : null,
              customCss: v.customCss || null,
              animation: v.animation ? JSON.stringify(v.animation) : null,
            })),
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

      // Calculate basic analytics for each variation
      const basicAnalytics: VariationStats[] = experiment.variations.map((variation) => {
        const impressions = variation.events.filter((e) => e.type === 'impression').length
        const conversions = variation.events.filter((e) => e.type === 'conversion').length
        const conversionRate = impressions > 0 ? (conversions / impressions) * 100 : 0

        return {
          variationId: variation.id,
          variationName: variation.name,
          impressions,
          conversions,
          conversionRate: parseFloat(conversionRate.toFixed(2)),
          isControl: variation.isControl,
        }
      })

      // Run statistical analysis
      const statisticalAnalysis = analyzeExperiment(basicAnalytics)

      // Combine basic analytics with statistical results
      const enrichedAnalytics = basicAnalytics.map((basic) => {
        const stats = basic.isControl
          ? statisticalAnalysis.control
          : statisticalAnalysis.variants.find((v) => v.variationId === basic.variationId)

        const variation = experiment.variations.find((v) => v.id === basic.variationId)

        return {
          ...basic,
          headline: variation?.headline || '',
          // Statistical metrics
          zScore: stats?.zScore || 0,
          pValue: stats?.pValue || 1,
          improvement: stats?.improvement || 0,
          uplift: stats?.uplift || 0,
          confidenceInterval: stats?.confidenceInterval || { lower: 0, upper: 0 },
          isStatisticallySignificant: stats?.isStatisticallySignificant || false,
          hasEnoughSampleSize: stats?.hasEnoughSampleSize || false,
        }
      })

      return {
        experiment,
        analytics: enrichedAnalytics,
        statistical: {
          winner: statisticalAnalysis.winner
            ? {
                ...statisticalAnalysis.winner,
                headline:
                  experiment.variations.find(
                    (v) => v.id === statisticalAnalysis.winner?.variationId
                  )?.headline || '',
              }
            : null,
          requiredSampleSize: statisticalAnalysis.requiredSampleSize,
          currentTotalSamples: statisticalAnalysis.currentTotalSamples,
          progressPercentage: Math.round(
            (statisticalAnalysis.currentTotalSamples /
              statisticalAnalysis.requiredSampleSize) *
              100
          ),
          isValid: statisticalAnalysis.isValid,
          recommendations: statisticalAnalysis.recommendations,
        },
      }
    }),
})
