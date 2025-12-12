/**
 * Statistical Analysis for A/B Testing
 * Implements industry-standard methods used by Optimizely, VWO, Google Optimize
 */

export interface VariationStats {
  variationId: string
  variationName: string
  impressions: number
  conversions: number
  conversionRate: number
  isControl: boolean
}

export interface StatisticalResult {
  variationId: string
  variationName: string
  conversionRate: number
  improvement: number // % improvement over control
  zScore: number
  pValue: number
  confidenceInterval: {
    lower: number
    upper: number
  }
  isStatisticallySignificant: boolean // p < 0.05
  hasEnoughSampleSize: boolean
  sampleSize: number
  uplift: number // Relative uplift %
}

export interface ExperimentAnalysis {
  control: StatisticalResult
  variants: StatisticalResult[]
  winner: StatisticalResult | null
  requiredSampleSize: number
  currentTotalSamples: number
  isValid: boolean
  recommendations: string[]
}

/**
 * Calculate Z-score for two proportions
 * Used to determine statistical significance
 */
function calculateZScore(
  conversionsA: number,
  impressionsA: number,
  conversionsB: number,
  impressionsB: number
): number {
  const p1 = conversionsA / impressionsA
  const p2 = conversionsB / impressionsB

  const pooledProbability =
    (conversionsA + conversionsB) / (impressionsA + impressionsB)

  const standardError = Math.sqrt(
    pooledProbability *
      (1 - pooledProbability) *
      (1 / impressionsA + 1 / impressionsB)
  )

  if (standardError === 0) return 0

  return (p1 - p2) / standardError
}

/**
 * Calculate p-value from z-score
 * Using two-tailed test
 */
function zScoreToPValue(zScore: number): number {
  const z = Math.abs(zScore)

  // Approximation of cumulative distribution function
  const t = 1 / (1 + 0.2316419 * z)
  const d = 0.3989423 * Math.exp((-z * z) / 2)
  const prob =
    d *
    t *
    (0.3193815 +
      t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))))

  return 2 * prob // Two-tailed
}

/**
 * Calculate confidence interval for conversion rate
 * Using Wilson score interval (more accurate than normal approximation)
 */
function calculateConfidenceInterval(
  conversions: number,
  impressions: number,
  confidenceLevel: number = 0.95
): { lower: number; upper: number } {
  if (impressions === 0) {
    return { lower: 0, upper: 0 }
  }

  const p = conversions / impressions
  const z = confidenceLevel === 0.95 ? 1.96 : 2.576 // 95% or 99%

  const denominator = 1 + (z * z) / impressions
  const centerAdjustment = p + (z * z) / (2 * impressions)
  const adjustedCenter = centerAdjustment / denominator

  const marginOfError =
    (z / denominator) *
    Math.sqrt((p * (1 - p)) / impressions + (z * z) / (4 * impressions * impressions))

  return {
    lower: Math.max(0, (adjustedCenter - marginOfError) * 100),
    upper: Math.min(100, (adjustedCenter + marginOfError) * 100),
  }
}

/**
 * Calculate minimum required sample size
 * Based on desired statistical power and minimum detectable effect
 */
export function calculateRequiredSampleSize(
  baselineConversionRate: number,
  minimumDetectableEffect: number = 0.1, // 10% relative change
  alpha: number = 0.05, // Significance level
  power: number = 0.8 // Statistical power
): number {
  const p1 = baselineConversionRate
  const p2 = p1 * (1 + minimumDetectableEffect)

  const zAlpha = 1.96 // For alpha = 0.05 (two-tailed)
  const zBeta = 0.84 // For power = 0.8

  const pooledP = (p1 + p2) / 2

  const numerator =
    (zAlpha * Math.sqrt(2 * pooledP * (1 - pooledP)) +
      zBeta * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2))) **
    2

  const denominator = (p1 - p2) ** 2

  return Math.ceil(numerator / denominator)
}

/**
 * Main function: Analyze experiment results
 */
export function analyzeExperiment(
  variations: VariationStats[]
): ExperimentAnalysis {
  const recommendations: string[] = []

  // Find control
  const control = variations.find((v) => v.isControl)
  if (!control) {
    return {
      control: null as any,
      variants: [],
      winner: null,
      requiredSampleSize: 0,
      currentTotalSamples: 0,
      isValid: false,
      recommendations: ['No control variation found. Please designate a control.'],
    }
  }

  // Calculate required sample size based on control's conversion rate
  const requiredSampleSize = calculateRequiredSampleSize(
    control.conversionRate / 100,
    0.1 // 10% minimum detectable effect
  )

  const currentTotalSamples = variations.reduce((sum, v) => sum + v.impressions, 0)

  // Analyze control
  const controlResult: StatisticalResult = {
    variationId: control.variationId,
    variationName: control.variationName,
    conversionRate: control.conversionRate,
    improvement: 0,
    zScore: 0,
    pValue: 1,
    confidenceInterval: calculateConfidenceInterval(
      control.conversions,
      control.impressions
    ),
    isStatisticallySignificant: false,
    hasEnoughSampleSize: control.impressions >= requiredSampleSize,
    sampleSize: control.impressions,
    uplift: 0,
  }

  // Analyze variants
  const variantResults: StatisticalResult[] = variations
    .filter((v) => !v.isControl)
    .map((variant) => {
      const zScore = calculateZScore(
        variant.conversions,
        variant.impressions,
        control.conversions,
        control.impressions
      )

      const pValue = zScoreToPValue(zScore)
      const isStatisticallySignificant = pValue < 0.05

      const improvement =
        control.conversionRate > 0
          ? ((variant.conversionRate - control.conversionRate) / control.conversionRate) *
            100
          : 0

      const uplift = variant.conversionRate - control.conversionRate

      return {
        variationId: variant.variationId,
        variationName: variant.variationName,
        conversionRate: variant.conversionRate,
        improvement,
        zScore,
        pValue,
        confidenceInterval: calculateConfidenceInterval(
          variant.conversions,
          variant.impressions
        ),
        isStatisticallySignificant,
        hasEnoughSampleSize: variant.impressions >= requiredSampleSize,
        sampleSize: variant.impressions,
        uplift,
      }
    })

  // Determine winner
  let winner: StatisticalResult | null = null
  const significantWinners = variantResults.filter(
    (v) => v.isStatisticallySignificant && v.improvement > 0
  )

  if (significantWinners.length > 0) {
    // Choose the one with highest improvement
    winner = significantWinners.reduce((prev, current) =>
      current.improvement > prev.improvement ? current : prev
    )
  }

  // Generate recommendations
  if (currentTotalSamples < requiredSampleSize * variations.length) {
    const remaining = requiredSampleSize * variations.length - currentTotalSamples
    recommendations.push(
      `Need ${remaining.toLocaleString()} more samples for statistical significance (${Math.round((currentTotalSamples / (requiredSampleSize * variations.length)) * 100)}% complete)`
    )
  }

  if (!winner) {
    recommendations.push(
      'No statistically significant winner yet. Continue running the experiment.'
    )
  } else {
    recommendations.push(
      `${winner.variationName} is winning with ${winner.improvement.toFixed(1)}% improvement (${(winner.pValue * 100).toFixed(2)}% chance of being false positive)`
    )
  }

  if (control.impressions < 100) {
    recommendations.push('Control has very low sample size. Results may not be reliable.')
  }

  const allVariantsFlat = variantResults.every((v) => v.conversionRate === 0)
  if (allVariantsFlat && control.conversionRate === 0) {
    recommendations.push(
      'No conversions detected yet. Verify your tracking implementation.'
    )
  }

  return {
    control: controlResult,
    variants: variantResults,
    winner,
    requiredSampleSize: requiredSampleSize * variations.length,
    currentTotalSamples,
    isValid: currentTotalSamples >= 30, // Minimum 30 samples for basic validity
    recommendations,
  }
}

/**
 * Calculate Bayesian probability that A is better than B
 * More intuitive than p-values for business stakeholders
 */
export function calculateBayesianProbability(
  conversionsA: number,
  impressionsA: number,
  conversionsB: number,
  impressionsB: number,
  simulations: number = 10000
): number {
  let countAWins = 0

  for (let i = 0; i < simulations; i++) {
    // Beta distribution sampling (simplified using normal approximation)
    const pA =
      conversionsA > 0
        ? Math.max(
            0,
            Math.min(
              1,
              conversionsA / impressionsA +
                (Math.random() - 0.5) *
                  2 *
                  Math.sqrt(
                    (conversionsA / impressionsA) *
                      (1 - conversionsA / impressionsA) /
                      impressionsA
                  )
            )
          )
        : 0

    const pB =
      conversionsB > 0
        ? Math.max(
            0,
            Math.min(
              1,
              conversionsB / impressionsB +
                (Math.random() - 0.5) *
                  2 *
                  Math.sqrt(
                    (conversionsB / impressionsB) *
                      (1 - conversionsB / impressionsB) /
                      impressionsB
                  )
            )
          )
        : 0

    if (pA > pB) countAWins++
  }

  return countAWins / simulations
}
