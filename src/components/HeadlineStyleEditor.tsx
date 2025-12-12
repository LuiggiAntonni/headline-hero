'use client'

import { useState } from 'react'

export interface HeadlineStyles {
  fontSize?: string
  fontWeight?: string
  color?: string
  fontFamily?: string
  lineHeight?: string
  letterSpacing?: string
  textAlign?: 'left' | 'center' | 'right'
  textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize'
  textDecoration?: 'none' | 'underline' | 'line-through'
  fontStyle?: 'normal' | 'italic'
}

export interface AnimationConfig {
  type?: 'fadeIn' | 'slideUp' | 'slideDown' | 'scaleIn' | 'none'
  duration?: string
  delay?: string
  easing?: string
}

interface Props {
  headline: string
  styles: HeadlineStyles
  animation: AnimationConfig
  customCss: string
  device?: 'mobile' | 'desktop'
  onStylesChange: (styles: HeadlineStyles) => void
  onAnimationChange: (animation: AnimationConfig) => void
  onCustomCssChange: (css: string) => void
}

const fontFamilies = [
  'System Default',
  'Arial, sans-serif',
  'Helvetica, sans-serif',
  'Georgia, serif',
  'Times New Roman, serif',
  'Courier New, monospace',
  'Verdana, sans-serif',
  'Inter, sans-serif',
  'Roboto, sans-serif',
  'Open Sans, sans-serif',
  'Montserrat, sans-serif',
  'Poppins, sans-serif',
]

const fontSizes = ['12px', '14px', '16px', '18px', '20px', '24px', '28px', '32px', '36px', '42px', '48px', '56px', '64px', '72px']

const fontWeights = [
  { label: 'Thin', value: '100' },
  { label: 'Light', value: '300' },
  { label: 'Normal', value: '400' },
  { label: 'Medium', value: '500' },
  { label: 'Semi Bold', value: '600' },
  { label: 'Bold', value: '700' },
  { label: 'Extra Bold', value: '800' },
  { label: 'Black', value: '900' },
]

const animations = [
  { label: 'None', value: 'none' },
  { label: 'Fade In', value: 'fadeIn' },
  { label: 'Slide Up', value: 'slideUp' },
  { label: 'Slide Down', value: 'slideDown' },
  { label: 'Scale In', value: 'scaleIn' },
]

export default function HeadlineStyleEditor({
  headline,
  styles,
  animation,
  customCss,
  device = 'desktop',
  onStylesChange,
  onAnimationChange,
  onCustomCssChange,
}: Props) {
  const [activeTab, setActiveTab] = useState<'visual' | 'css'>('visual')

  const updateStyle = (key: keyof HeadlineStyles, value: any) => {
    onStylesChange({ ...styles, [key]: value })
  }

  const updateAnimation = (key: keyof AnimationConfig, value: any) => {
    onAnimationChange({ ...animation, [key]: value })
  }

  const getPreviewStyle = (): React.CSSProperties => {
    const baseStyle: React.CSSProperties = {
      fontSize: styles.fontSize || '32px',
      fontWeight: styles.fontWeight || '700',
      color: styles.color || '#000000',
      fontFamily: styles.fontFamily || 'inherit',
      lineHeight: styles.lineHeight || '1.2',
      letterSpacing: styles.letterSpacing || 'normal',
      textAlign: styles.textAlign || 'left',
      textTransform: styles.textTransform || 'none',
      textDecoration: styles.textDecoration || 'none',
      fontStyle: styles.fontStyle || 'normal',
      margin: 0,
      padding: '20px',
      borderRadius: '8px',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      backgroundClip: 'text',
    }

    if (customCss) {
      // Note: customCss will be applied via style tag in actual implementation
    }

    return baseStyle
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      {/* Tabs */}
      <div className="border-b border-gray-200">
        <div className="flex">
          <button
            onClick={() => setActiveTab('visual')}
            className={`px-6 py-3 font-medium text-sm transition ${
              activeTab === 'visual'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Visual Editor
          </button>
          <button
            onClick={() => setActiveTab('css')}
            className={`px-6 py-3 font-medium text-sm transition ${
              activeTab === 'css'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Custom CSS
          </button>
        </div>
      </div>

      <div className="p-6">
        {activeTab === 'visual' ? (
          <div className="space-y-6">
            {/* Preview */}
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg p-8 border border-gray-200">
              <div className="flex justify-between items-center mb-4">
                <p className="text-xs font-medium text-gray-500">LIVE PREVIEW</p>
                <span className="text-xs text-gray-500 bg-white px-2 py-1 rounded border border-gray-300">
                  {device === 'mobile' ? '📱 Mobile View' : '🖥️ Desktop View'}
                </span>
              </div>
              <div
                className="mx-auto transition-all duration-300"
                style={{
                  maxWidth: device === 'mobile' ? '375px' : '100%',
                }}
              >
                <div style={getPreviewStyle()}>
                  {headline || 'Your headline will appear here'}
                </div>
              </div>
            </div>

            {/* Typography Controls */}
            <div className="grid grid-cols-2 gap-4">
              {/* Font Family */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Font Family
                </label>
                <select
                  value={styles.fontFamily || ''}
                  onChange={(e) => updateStyle('fontFamily', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm"
                >
                  <option value="">System Default</option>
                  {fontFamilies.map((font) => (
                    <option key={font} value={font}>
                      {font.split(',')[0]}
                    </option>
                  ))}
                </select>
              </div>

              {/* Font Size */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Font Size
                </label>
                <select
                  value={styles.fontSize || '32px'}
                  onChange={(e) => updateStyle('fontSize', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm"
                >
                  {fontSizes.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </div>

              {/* Font Weight */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Font Weight
                </label>
                <select
                  value={styles.fontWeight || '700'}
                  onChange={(e) => updateStyle('fontWeight', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm"
                >
                  {fontWeights.map((weight) => (
                    <option key={weight.value} value={weight.value}>
                      {weight.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Color */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Text Color
                </label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={styles.color || '#000000'}
                    onChange={(e) => updateStyle('color', e.target.value)}
                    className="h-10 w-16 rounded border border-gray-300 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={styles.color || '#000000'}
                    onChange={(e) => updateStyle('color', e.target.value)}
                    placeholder="#000000"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm font-mono"
                  />
                </div>
              </div>

              {/* Line Height */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Line Height
                </label>
                <input
                  type="text"
                  value={styles.lineHeight || '1.2'}
                  onChange={(e) => updateStyle('lineHeight', e.target.value)}
                  placeholder="1.2"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm"
                />
              </div>

              {/* Letter Spacing */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Letter Spacing
                </label>
                <input
                  type="text"
                  value={styles.letterSpacing || 'normal'}
                  onChange={(e) => updateStyle('letterSpacing', e.target.value)}
                  placeholder="normal, 1px, 0.05em"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm"
                />
              </div>
            </div>

            {/* Text Formatting */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Text Formatting
              </label>
              <div className="flex gap-2 flex-wrap">
                <button
                  onClick={() => updateStyle('textAlign', 'left')}
                  className={`px-4 py-2 text-sm font-medium rounded-lg border transition ${
                    styles.textAlign === 'left' || !styles.textAlign
                      ? 'bg-indigo-50 border-indigo-600 text-indigo-700'
                      : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Left
                </button>
                <button
                  onClick={() => updateStyle('textAlign', 'center')}
                  className={`px-4 py-2 text-sm font-medium rounded-lg border transition ${
                    styles.textAlign === 'center'
                      ? 'bg-indigo-50 border-indigo-600 text-indigo-700'
                      : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Center
                </button>
                <button
                  onClick={() => updateStyle('textAlign', 'right')}
                  className={`px-4 py-2 text-sm font-medium rounded-lg border transition ${
                    styles.textAlign === 'right'
                      ? 'bg-indigo-50 border-indigo-600 text-indigo-700'
                      : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Right
                </button>

                <div className="w-px bg-gray-300 mx-2"></div>

                <button
                  onClick={() =>
                    updateStyle('fontStyle', styles.fontStyle === 'italic' ? 'normal' : 'italic')
                  }
                  className={`px-4 py-2 text-sm font-medium italic rounded-lg border transition ${
                    styles.fontStyle === 'italic'
                      ? 'bg-indigo-50 border-indigo-600 text-indigo-700'
                      : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Italic
                </button>
                <button
                  onClick={() =>
                    updateStyle(
                      'textTransform',
                      styles.textTransform === 'uppercase' ? 'none' : 'uppercase'
                    )
                  }
                  className={`px-4 py-2 text-sm font-medium uppercase rounded-lg border transition ${
                    styles.textTransform === 'uppercase'
                      ? 'bg-indigo-50 border-indigo-600 text-indigo-700'
                      : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  ABC
                </button>
              </div>
            </div>

            {/* Animation */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Animation
              </label>
              <div className="grid grid-cols-2 gap-4">
                <select
                  value={animation.type || 'none'}
                  onChange={(e) => updateAnimation('type', e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm"
                >
                  {animations.map((anim) => (
                    <option key={anim.value} value={anim.value}>
                      {anim.label}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={animation.duration || '0.6s'}
                  onChange={(e) => updateAnimation('duration', e.target.value)}
                  placeholder="Duration (0.6s)"
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm"
                  disabled={animation.type === 'none'}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Custom CSS (Advanced)
              </label>
              <textarea
                value={customCss}
                onChange={(e) => onCustomCssChange(e.target.value)}
                rows={10}
                placeholder="font-size: 48px;&#10;color: #ff6b6b;&#10;text-shadow: 2px 2px 4px rgba(0,0,0,0.1);&#10;..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm font-mono resize-none"
              />
              <p className="text-xs text-gray-500 mt-2">
                Write custom CSS properties (one per line). This will override visual editor settings.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
