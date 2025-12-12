'use client'

import { use } from 'react'
import { trpc } from '@/lib/trpc/client'
import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function ExperimentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  const router = useRouter()
  const [showSnippet, setShowSnippet] = useState(false)

  const { data: analytics, isLoading } = trpc.experiments.getAnalytics.useQuery({
    id: resolvedParams.id
  })

  const { data: experiment } = trpc.experiments.getById.useQuery({
    id: resolvedParams.id
  })

  const updateStatus = trpc.experiments.updateStatus.useMutation({
    onSuccess: () => {
      window.location.reload()
    },
  })

  const deleteExperiment = trpc.experiments.delete.useMutation({
    onSuccess: () => {
      router.push('/dashboard')
    },
  })

  if (isLoading || !experiment || !analytics) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading experiment...</p>
        </div>
      </div>
    )
  }

  const snippetCode = `<!-- Headline Hero - Zero-Flash Snippet -->
<!-- Place in <head> BEFORE any content for instant rendering -->
<script>
window.HeadlineHero = {
  token: "${experiment.apiToken.token}",
  experimentId: "${experiment.id}",
  apiUrl: "${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api",
  selector: "[data-headline-hero]",
  variations: ${JSON.stringify(
    experiment.variations.map((v) => ({
      id: v.id,
      headline: v.headline,
      weight: v.weight,
      styles: v.styles ? JSON.parse(v.styles) : {},
      customCss: v.customCss || '',
      animation: v.animation ? JSON.parse(v.animation) : { type: 'none' },
    })),
    null,
    2
  )}
};
</script>
<script src="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/snippet.js"></script>

<!-- Place this attribute where you want the headline to appear -->
<h1 data-headline-hero></h1>

<!-- To track conversions, call HeadlineHero.convert() on your button/link -->
<!-- Example: <button onclick="HeadlineHero.convert()">Your CTA</button> -->`

  const winner = analytics.statistical.winner

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center">
            <Link href="/dashboard" className="text-gray-600 hover:text-gray-900 transition mr-4">
              ← Back
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{experiment.name}</h1>
              {experiment.description && (
                <p className="text-sm text-gray-600 mt-1">{experiment.description}</p>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <select
              value={experiment.status}
              onChange={(e) =>
                updateStatus.mutate({
                  id: experiment.id,
                  status: e.target.value as any,
                })
              }
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              <option value="draft">Draft</option>
              <option value="running">Running</option>
              <option value="paused">Paused</option>
              <option value="completed">Completed</option>
            </select>
            <button
              onClick={() => setShowSnippet(!showSnippet)}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 transition"
            >
              Get Code
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {showSnippet && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Installation Code</h3>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(snippetCode)
                  alert('Code copied to clipboard!')
                }}
                className="px-4 py-2 text-sm text-indigo-600 hover:text-indigo-700 font-medium"
              >
                Copy Code
              </button>
            </div>
            <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
              <code>{snippetCode}</code>
            </pre>
          </div>
        )}

        {/* Statistical Summary */}
        {analytics.statistical.recommendations.length > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
            <h3 className="text-sm font-semibold text-blue-900 mb-2">Statistical Analysis</h3>
            <ul className="space-y-1">
              {analytics.statistical.recommendations.map((rec, i) => (
                <li key={i} className="text-sm text-blue-800">• {rec}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Key Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-sm font-medium text-gray-600 mb-2">Total Impressions</h3>
            <p className="text-3xl font-bold text-gray-900">
              {analytics.analytics.reduce((sum, v) => sum + v.impressions, 0).toLocaleString()}
            </p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-sm font-medium text-gray-600 mb-2">Total Conversions</h3>
            <p className="text-3xl font-bold text-gray-900">
              {analytics.analytics.reduce((sum, v) => sum + v.conversions, 0).toLocaleString()}
            </p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-sm font-medium text-gray-600 mb-2">Sample Progress</h3>
            <p className="text-3xl font-bold text-indigo-600">
              {analytics.statistical.progressPercentage}%
            </p>
            <p className="text-xs text-gray-600 mt-1">
              {analytics.statistical.currentTotalSamples.toLocaleString()} / {analytics.statistical.requiredSampleSize.toLocaleString()}
            </p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-sm font-medium text-gray-600 mb-2">Winning Variation</h3>
            {winner ? (
              <>
                <p className="text-2xl font-bold text-green-600">{winner.variationName}</p>
                <p className="text-sm text-gray-600 mt-1">
                  +{winner.improvement.toFixed(1)}% improvement
                </p>
                <p className="text-xs text-gray-500">
                  {(winner.pValue * 100).toFixed(2)}% chance of false positive
                </p>
              </>
            ) : (
              <p className="text-2xl font-bold text-gray-400">No winner yet</p>
            )}
          </div>
        </div>

        {/* Detailed Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Statistical Results</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Variation
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Headline
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                    Impressions
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                    Conversions
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                    CVR
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                    Improvement
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                    Confidence
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {analytics.analytics.map((variation) => (
                  <tr key={variation.variationId} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className="text-sm font-medium text-gray-900">
                          {variation.variationName}
                        </span>
                        {variation.isControl && (
                          <span className="ml-2 px-2 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded">
                            Control
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900 max-w-md truncate">
                        {variation.headline}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center text-sm text-gray-900">
                      {variation.impressions.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-center text-sm text-gray-900">
                      {variation.conversions.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="text-sm font-semibold text-gray-900">
                        {variation.conversionRate.toFixed(2)}%
                      </div>
                      <div className="text-xs text-gray-500">
                        95% CI: {variation.confidenceInterval.lower.toFixed(1)}% - {variation.confidenceInterval.upper.toFixed(1)}%
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      {!variation.isControl && (
                        <span className={`text-sm font-semibold ${variation.improvement > 0 ? 'text-green-600' : variation.improvement < 0 ? 'text-red-600' : 'text-gray-600'}`}>
                          {variation.improvement > 0 ? '+' : ''}{variation.improvement.toFixed(1)}%
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {!variation.isControl && (
                        <div className="text-xs">
                          <div className="text-gray-700">
                            p = {variation.pValue.toFixed(4)}
                          </div>
                          <div className="text-gray-500">
                            z = {variation.zScore.toFixed(2)}
                          </div>
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {variation.isStatisticallySignificant && (
                        <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-700 rounded">
                          ✓ Significant
                        </span>
                      )}
                      {!variation.isControl && !variation.isStatisticallySignificant && variation.hasEnoughSampleSize && (
                        <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded">
                          Not significant
                        </span>
                      )}
                      {!variation.hasEnoughSampleSize && (
                        <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-700 rounded">
                          Need more data
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-8 flex justify-end">
          <button
            onClick={() => {
              if (confirm('Are you sure you want to delete this experiment?')) {
                deleteExperiment.mutate({ id: experiment.id })
              }
            }}
            className="px-4 py-2 text-sm text-red-600 hover:text-red-700 font-medium"
          >
            Delete Experiment
          </button>
        </div>
      </main>
    </div>
  )
}
