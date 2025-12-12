'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { trpc } from '@/lib/trpc/client'
import Link from 'next/link'
import AdvancedHeadlineBuilder, { HeadlineStructure } from '@/components/AdvancedHeadlineBuilder'

type Variation = {
  name: string
  headline: string
  isControl: boolean
  headlineStructure?: HeadlineStructure
}

export default function NewExperimentPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [previewDevice, setPreviewDevice] = useState<'mobile' | 'desktop'>('desktop')
  const [variations, setVariations] = useState<Variation[]>([
    {
      name: 'Control',
      headline: '',
      isControl: true,
      headlineStructure: { segments: [], containerStyles: { textAlign: 'left' } }
    },
    {
      name: 'Variant A',
      headline: '',
      isControl: false,
      headlineStructure: { segments: [], containerStyles: { textAlign: 'left' } }
    },
  ])

  const createExperiment = trpc.experiments.create.useMutation({
    onSuccess: (data) => {
      router.push(`/dashboard/experiments/${data.id}`)
    },
  })

  const addVariation = () => {
    const letter = String.fromCharCode(65 + variations.length - 1) // B, C, D...
    setVariations([
      ...variations,
      {
        name: `Variant ${letter}`,
        headline: '',
        isControl: false,
        headlineStructure: { segments: [], containerStyles: { textAlign: 'left' } }
      },
    ])
  }

  const removeVariation = (index: number) => {
    if (variations.length > 2) {
      setVariations(variations.filter((_, i) => i !== index))
    }
  }

  const updateVariation = (index: number, field: keyof Variation, value: any) => {
    const updated = [...variations]
    updated[index] = { ...updated[index], [field]: value }
    setVariations(updated)
  }

  const updateVariationStyles = (index: number, styles: HeadlineStyles) => {
    const updated = [...variations]
    updated[index] = { ...updated[index], styles }
    setVariations(updated)
  }

  const updateVariationAnimation = (index: number, animation: AnimationConfig) => {
    const updated = [...variations]
    updated[index] = { ...updated[index], animation }
    setVariations(updated)
  }

  const updateVariationCustomCss = (index: number, customCss: string) => {
    const updated = [...variations]
    updated[index] = { ...updated[index], customCss }
    setVariations(updated)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    // Validate that all headlines are filled
    const emptyHeadlines = variations.filter(v => !v.headline.trim())
    if (emptyHeadlines.length > 0) {
      alert('Please fill in all headline variations before creating the experiment.')
      return
    }

    createExperiment.mutate({
      name,
      description: description || undefined,
      variations: variations.map((v) => ({
        name: v.name,
        headline: v.headline,
        isControl: v.isControl,
        styles: JSON.stringify(v.styles || {}),
        customCss: v.customCss || '',
        animation: JSON.stringify(v.animation || { type: 'none', duration: '0.6s', delay: '0s', easing: 'ease-out' }),
      })),
    })
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center">
          <Link href="/dashboard" className="text-gray-600 hover:text-gray-900 transition mr-4">
            ← Back
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Create New Experiment</h1>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Experiment Details</h2>

            <div className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  Experiment Name *
                </label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition"
                  placeholder="e.g., Homepage Hero Headline Test"
                />
              </div>

              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                  Description (optional)
                </label>
                <textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition resize-none"
                  placeholder="What are you trying to test?"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-semibold text-gray-900">Headline Variations</h2>
              <div className="flex items-center gap-4">
                {/* Device Preview Toggle */}
                <div className="flex items-center bg-gray-100 rounded-lg p-1">
                  <button
                    type="button"
                    onClick={() => setPreviewDevice('mobile')}
                    className={`px-3 py-1.5 text-xs font-medium rounded transition ${
                      previewDevice === 'mobile'
                        ? 'bg-white text-indigo-600 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Mobile
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewDevice('desktop')}
                    className={`px-3 py-1.5 text-xs font-medium rounded transition ${
                      previewDevice === 'desktop'
                        ? 'bg-white text-indigo-600 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Desktop
                  </button>
                </div>
                <button
                  type="button"
                  onClick={addVariation}
                  className="px-4 py-2 text-sm font-medium text-indigo-600 hover:text-indigo-700 transition"
                >
                  + Add Variation
                </button>
              </div>
            </div>

            <div className="space-y-8">
              {variations.map((variation, index) => (
                <div key={index} className="border border-gray-200 rounded-xl overflow-hidden">
                  <div className="bg-gray-50 px-4 py-3 flex justify-between items-center border-b border-gray-200">
                    <div className="flex-1">
                      <input
                        type="text"
                        value={variation.name}
                        onChange={(e) => updateVariation(index, 'name', e.target.value)}
                        className="text-sm font-semibold text-gray-900 bg-transparent border-none outline-none focus:ring-0 p-0"
                        placeholder="Variation name"
                      />
                      {variation.isControl && (
                        <span className="ml-2 px-2 py-0.5 text-xs font-medium bg-green-100 text-green-700 rounded">
                          Control
                        </span>
                      )}
                    </div>
                    {!variation.isControl && variations.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removeVariation(index)}
                        className="text-red-600 hover:text-red-700 text-sm font-medium"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="p-6 space-y-6">
                    {/* Headline Input */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Headline Text *
                      </label>
                      <textarea
                        value={variation.headline}
                        onChange={(e) => updateVariation(index, 'headline', e.target.value)}
                        required
                        minLength={1}
                        rows={2}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition resize-none text-sm"
                        placeholder="Enter your headline text... (required)"
                      />
                    </div>

                    {/* Style Editor */}
                    <div>
                      <HeadlineStyleEditor
                        headline={variation.headline}
                        styles={variation.styles || {}}
                        animation={variation.animation || { type: 'none', duration: '0.6s', delay: '0s', easing: 'ease-out' }}
                        customCss={variation.customCss || ''}
                        device={previewDevice}
                        onStylesChange={(styles) => updateVariationStyles(index, styles)}
                        onAnimationChange={(animation) => updateVariationAnimation(index, animation)}
                        onCustomCssChange={(css) => updateVariationCustomCss(index, css)}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end space-x-4">
            <Link
              href="/dashboard"
              className="px-6 py-3 border border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 transition"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={createExperiment.isPending}
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {createExperiment.isPending ? 'Creating...' : 'Create Experiment'}
            </button>
          </div>
        </form>
      </main>
    </div>
  )
}
