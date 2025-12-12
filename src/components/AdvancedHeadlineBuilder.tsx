'use client'

import { useState } from 'react'

export interface TextSegment {
  id: string
  type: 'text' | 'icon' | 'break'
  content?: string
  icon?: string
  styles?: {
    fontSize?: string
    fontWeight?: string
    color?: string
    fontFamily?: string
    textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize'
    fontStyle?: 'normal' | 'italic'
    textDecoration?: 'none' | 'underline' | 'line-through'
    background?: string
    padding?: string
    borderRadius?: string
    textShadow?: string
    letterSpacing?: string
    lineHeight?: string
  }
}

export interface HeadlineStructure {
  segments: TextSegment[]
  containerStyles?: {
    textAlign?: 'left' | 'center' | 'right'
    maxWidth?: string
    lineHeight?: string
    gap?: string
  }
}

interface Props {
  structure: HeadlineStructure
  onChange: (structure: HeadlineStructure) => void
  device?: 'mobile' | 'desktop'
}

const ICON_LIBRARY = [
  { name: 'Fire', emoji: '🔥' },
  { name: 'Star', emoji: '⭐' },
  { name: 'Rocket', emoji: '🚀' },
  { name: 'Lightning', emoji: '⚡' },
  { name: 'Trophy', emoji: '🏆' },
  { name: 'Crown', emoji: '👑' },
  { name: 'Diamond', emoji: '💎' },
  { name: 'Heart', emoji: '❤️' },
  { name: 'Check', emoji: '✅' },
  { name: 'Target', emoji: '🎯' },
  { name: 'Money', emoji: '💰' },
  { name: 'Chart Up', emoji: '📈' },
  { name: 'Sparkles', emoji: '✨' },
  { name: 'Party', emoji: '🎉' },
  { name: 'Gift', emoji: '🎁' },
  { name: 'Megaphone', emoji: '📣' },
]

const FONT_PRESETS = [
  { name: 'System', value: 'inherit' },
  { name: 'Arial', value: 'Arial, sans-serif' },
  { name: 'Helvetica', value: 'Helvetica, sans-serif' },
  { name: 'Georgia', value: 'Georgia, serif' },
  { name: 'Times', value: 'Times New Roman, serif' },
  { name: 'Courier', value: 'Courier New, monospace' },
  { name: 'Verdana', value: 'Verdana, sans-serif' },
  { name: 'Inter', value: 'Inter, sans-serif' },
  { name: 'Roboto', value: 'Roboto, sans-serif' },
  { name: 'Poppins', value: 'Poppins, sans-serif' },
  { name: 'Montserrat', value: 'Montserrat, sans-serif' },
]

const COLOR_PRESETS = [
  { name: 'Black', value: '#000000' },
  { name: 'White', value: '#FFFFFF' },
  { name: 'Gray', value: '#6B7280' },
  { name: 'Red', value: '#EF4444' },
  { name: 'Orange', value: '#F97316' },
  { name: 'Yellow', value: '#EAB308' },
  { name: 'Green', value: '#10B981' },
  { name: 'Blue', value: '#3B82F6' },
  { name: 'Indigo', value: '#6366F1' },
  { name: 'Purple', value: '#A855F7' },
  { name: 'Pink', value: '#EC4899' },
]

const GRADIENT_PRESETS = [
  { name: 'Sunset', value: 'linear-gradient(135deg, #FF6B6B 0%, #FFE66D 100%)' },
  { name: 'Ocean', value: 'linear-gradient(135deg, #667EEA 0%, #764BA2 100%)' },
  { name: 'Forest', value: 'linear-gradient(135deg, #134E5E 0%, #71B280 100%)' },
  { name: 'Fire', value: 'linear-gradient(135deg, #F2994A 0%, #F2C94C 100%)' },
  { name: 'Candy', value: 'linear-gradient(135deg, #FC466B 0%, #3F5EFB 100%)' },
  { name: 'Purple Haze', value: 'linear-gradient(135deg, #A18CD1 0%, #FBC2EB 100%)' },
]

export default function AdvancedHeadlineBuilder({ structure, onChange, device = 'desktop' }: Props) {
  const [selectedSegmentId, setSelectedSegmentId] = useState<string | null>(null)
  const [showIconPicker, setShowIconPicker] = useState(false)
  const [activeStyleTab, setActiveStyleTab] = useState<'text' | 'effects' | 'advanced'>('text')

  const selectedSegment = structure.segments.find((s) => s.id === selectedSegmentId)

  const addTextSegment = () => {
    const newSegment: TextSegment = {
      id: `seg_${Date.now()}`,
      type: 'text',
      content: 'New text',
      styles: {
        fontSize: '32px',
        fontWeight: '700',
        color: '#000000',
      },
    }
    onChange({
      ...structure,
      segments: [...structure.segments, newSegment],
    })
    setSelectedSegmentId(newSegment.id)
  }

  const addIcon = (emoji: string) => {
    const newSegment: TextSegment = {
      id: `seg_${Date.now()}`,
      type: 'icon',
      icon: emoji,
      styles: {
        fontSize: '32px',
      },
    }
    onChange({
      ...structure,
      segments: [...structure.segments, newSegment],
    })
    setShowIconPicker(false)
  }

  const addLineBreak = () => {
    const newSegment: TextSegment = {
      id: `seg_${Date.now()}`,
      type: 'break',
    }
    onChange({
      ...structure,
      segments: [...structure.segments, newSegment],
    })
  }

  const updateSegment = (id: string, updates: Partial<TextSegment>) => {
    onChange({
      ...structure,
      segments: structure.segments.map((seg) =>
        seg.id === id ? { ...seg, ...updates } : seg
      ),
    })
  }

  const updateSegmentStyle = (id: string, styleKey: string, value: any) => {
    onChange({
      ...structure,
      segments: structure.segments.map((seg) =>
        seg.id === id
          ? { ...seg, styles: { ...seg.styles, [styleKey]: value } }
          : seg
      ),
    })
  }

  const deleteSegment = (id: string) => {
    onChange({
      ...structure,
      segments: structure.segments.filter((seg) => seg.id !== id),
    })
    if (selectedSegmentId === id) {
      setSelectedSegmentId(null)
    }
  }

  const moveSegment = (id: string, direction: 'up' | 'down') => {
    const index = structure.segments.findIndex((s) => s.id === id)
    if (index === -1) return
    if (direction === 'up' && index === 0) return
    if (direction === 'down' && index === structure.segments.length - 1) return

    const newSegments = [...structure.segments]
    const newIndex = direction === 'up' ? index - 1 : index + 1
    ;[newSegments[index], newSegments[newIndex]] = [newSegments[newIndex], newSegments[index]]

    onChange({
      ...structure,
      segments: newSegments,
    })
  }

  const renderSegmentPreview = (segment: TextSegment) => {
    if (segment.type === 'break') {
      return <br />
    }

    const style: React.CSSProperties = {
      fontSize: segment.styles?.fontSize || '32px',
      fontWeight: segment.styles?.fontWeight || '400',
      color: segment.styles?.color || '#000000',
      fontFamily: segment.styles?.fontFamily || 'inherit',
      textTransform: segment.styles?.textTransform || 'none',
      fontStyle: segment.styles?.fontStyle || 'normal',
      textDecoration: segment.styles?.textDecoration || 'none',
      background: segment.styles?.background || 'transparent',
      padding: segment.styles?.padding || '0',
      borderRadius: segment.styles?.borderRadius || '0',
      textShadow: segment.styles?.textShadow || 'none',
      letterSpacing: segment.styles?.letterSpacing || 'normal',
      lineHeight: segment.styles?.lineHeight || '1.2',
      display: 'inline-block',
      cursor: 'pointer',
    }

    // Apply gradient text effect if background is a gradient
    if (segment.styles?.background?.includes('gradient')) {
      style.background = segment.styles.background
      style.WebkitBackgroundClip = 'text'
      style.WebkitTextFillColor = 'transparent'
      style.backgroundClip = 'text'
    }

    return (
      <span
        style={style}
        onClick={() => setSelectedSegmentId(segment.id)}
        className={`transition-all ${
          selectedSegmentId === segment.id ? 'ring-2 ring-indigo-500 ring-offset-2' : ''
        }`}
      >
        {segment.type === 'icon' ? segment.icon : segment.content}
      </span>
    )
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      {/* Preview */}
      <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-8 border-b border-gray-200">
        <div className="flex justify-between items-center mb-4">
          <p className="text-xs font-medium text-gray-500">LIVE PREVIEW</p>
          <span className="text-xs text-gray-500 bg-white px-2 py-1 rounded border border-gray-300">
            {device === 'mobile' ? '📱 Mobile' : '🖥️ Desktop'}
          </span>
        </div>
        <div
          className="mx-auto transition-all duration-300 min-h-[100px] flex items-center"
          style={{
            maxWidth: device === 'mobile' ? '375px' : '100%',
            textAlign: structure.containerStyles?.textAlign || 'left',
            lineHeight: structure.containerStyles?.lineHeight || '1.4',
            gap: structure.containerStyles?.gap || '4px',
          }}
        >
          {structure.segments.length === 0 ? (
            <p className="text-gray-400 text-sm">Add text segments or icons to build your headline</p>
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', alignItems: 'center' }}>
              {structure.segments.map((segment) => (
                <div key={segment.id}>{renderSegmentPreview(segment)}</div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Builder Controls */}
      <div className="p-6">
        {/* Add Element Buttons */}
        <div className="flex gap-2 mb-6 flex-wrap">
          <button
            type="button"
            onClick={addTextSegment}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 transition"
          >
            + Add Text
          </button>
          <button
            type="button"
            onClick={() => setShowIconPicker(!showIconPicker)}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-semibold hover:bg-purple-700 transition"
          >
            + Add Icon
          </button>
          <button
            type="button"
            onClick={addLineBreak}
            className="px-4 py-2 bg-gray-600 text-white rounded-lg text-sm font-semibold hover:bg-gray-700 transition"
          >
            + Line Break
          </button>
        </div>

        {/* Icon Picker */}
        {showIconPicker && (
          <div className="mb-6 p-4 bg-purple-50 border border-purple-200 rounded-lg">
            <p className="text-sm font-medium text-gray-700 mb-3">Select an icon:</p>
            <div className="grid grid-cols-8 gap-2">
              {ICON_LIBRARY.map((icon) => (
                <button
                  key={icon.name}
                  type="button"
                  onClick={() => addIcon(icon.emoji)}
                  className="p-3 text-2xl hover:bg-purple-100 rounded-lg transition"
                  title={icon.name}
                >
                  {icon.emoji}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Segments List */}
        {structure.segments.length > 0 && (
          <div className="mb-6">
            <p className="text-sm font-medium text-gray-700 mb-3">Segments:</p>
            <div className="space-y-2">
              {structure.segments.map((segment, index) => (
                <div
                  key={segment.id}
                  className={`flex items-center gap-2 p-3 rounded-lg border transition ${
                    selectedSegmentId === segment.id
                      ? 'border-indigo-500 bg-indigo-50'
                      : 'border-gray-200 bg-white hover:bg-gray-50'
                  }`}
                >
                  <div className="flex-1 flex items-center gap-2">
                    {segment.type === 'icon' && <span className="text-2xl">{segment.icon}</span>}
                    {segment.type === 'text' && (
                      <span className="text-sm font-medium">{segment.content}</span>
                    )}
                    {segment.type === 'break' && (
                      <span className="text-sm text-gray-500 italic">Line Break</span>
                    )}
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => moveSegment(segment.id, 'up')}
                      disabled={index === 0}
                      className="p-1 text-gray-600 hover:text-gray-900 disabled:opacity-30"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSegment(segment.id, 'down')}
                      disabled={index === structure.segments.length - 1}
                      className="p-1 text-gray-600 hover:text-gray-900 disabled:opacity-30"
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedSegmentId(segment.id)}
                      className="p-1 text-indigo-600 hover:text-indigo-700"
                    >
                      ✎
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteSegment(segment.id)}
                      className="p-1 text-red-600 hover:text-red-700"
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Style Editor for Selected Segment */}
        {selectedSegment && selectedSegment.type !== 'break' && (
          <div className="border-t border-gray-200 pt-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-4">
              Edit {selectedSegment.type === 'icon' ? 'Icon' : 'Text'} Segment
            </h3>

            {/* Text Content Editor */}
            {selectedSegment.type === 'text' && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Content</label>
                <input
                  type="text"
                  value={selectedSegment.content || ''}
                  onChange={(e) => updateSegment(selectedSegment.id, { content: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                />
              </div>
            )}

            {/* Style Tabs */}
            <div className="flex gap-2 mb-4 border-b border-gray-200">
              <button
                type="button"
                onClick={() => setActiveStyleTab('text')}
                className={`px-4 py-2 text-sm font-medium transition ${
                  activeStyleTab === 'text'
                    ? 'text-indigo-600 border-b-2 border-indigo-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Text Style
              </button>
              <button
                type="button"
                onClick={() => setActiveStyleTab('effects')}
                className={`px-4 py-2 text-sm font-medium transition ${
                  activeStyleTab === 'effects'
                    ? 'text-indigo-600 border-b-2 border-indigo-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Effects
              </button>
              <button
                type="button"
                onClick={() => setActiveStyleTab('advanced')}
                className={`px-4 py-2 text-sm font-medium transition ${
                  activeStyleTab === 'advanced'
                    ? 'text-indigo-600 border-b-2 border-indigo-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Advanced
              </button>
            </div>

            {/* Text Style Tab */}
            {activeStyleTab === 'text' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  {/* Font Size */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Font Size
                    </label>
                    <input
                      type="text"
                      value={selectedSegment.styles?.fontSize || '32px'}
                      onChange={(e) =>
                        updateSegmentStyle(selectedSegment.id, 'fontSize', e.target.value)
                      }
                      placeholder="32px"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                    />
                  </div>

                  {/* Font Weight */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Font Weight
                    </label>
                    <select
                      value={selectedSegment.styles?.fontWeight || '400'}
                      onChange={(e) =>
                        updateSegmentStyle(selectedSegment.id, 'fontWeight', e.target.value)
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                    >
                      <option value="100">Thin</option>
                      <option value="300">Light</option>
                      <option value="400">Normal</option>
                      <option value="500">Medium</option>
                      <option value="600">Semi Bold</option>
                      <option value="700">Bold</option>
                      <option value="800">Extra Bold</option>
                      <option value="900">Black</option>
                    </select>
                  </div>

                  {/* Font Family */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Font Family
                    </label>
                    <select
                      value={selectedSegment.styles?.fontFamily || 'inherit'}
                      onChange={(e) =>
                        updateSegmentStyle(selectedSegment.id, 'fontFamily', e.target.value)
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                    >
                      {FONT_PRESETS.map((font) => (
                        <option key={font.name} value={font.value}>
                          {font.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Color */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Color
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={selectedSegment.styles?.color || '#000000'}
                        onChange={(e) =>
                          updateSegmentStyle(selectedSegment.id, 'color', e.target.value)
                        }
                        className="h-10 w-16 rounded border border-gray-300 cursor-pointer"
                      />
                      <select
                        value={selectedSegment.styles?.color || '#000000'}
                        onChange={(e) =>
                          updateSegmentStyle(selectedSegment.id, 'color', e.target.value)
                        }
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                      >
                        {COLOR_PRESETS.map((color) => (
                          <option key={color.name} value={color.value}>
                            {color.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Formatting Options */}
                {selectedSegment.type === 'text' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Formatting
                    </label>
                    <div className="flex gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() =>
                          updateSegmentStyle(
                            selectedSegment.id,
                            'fontStyle',
                            selectedSegment.styles?.fontStyle === 'italic' ? 'normal' : 'italic'
                          )
                        }
                        className={`px-3 py-2 text-sm font-medium rounded-lg border transition ${
                          selectedSegment.styles?.fontStyle === 'italic'
                            ? 'bg-indigo-50 border-indigo-600 text-indigo-700'
                            : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        <i>Italic</i>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateSegmentStyle(
                            selectedSegment.id,
                            'textTransform',
                            selectedSegment.styles?.textTransform === 'uppercase'
                              ? 'none'
                              : 'uppercase'
                          )
                        }
                        className={`px-3 py-2 text-sm font-medium rounded-lg border transition ${
                          selectedSegment.styles?.textTransform === 'uppercase'
                            ? 'bg-indigo-50 border-indigo-600 text-indigo-700'
                            : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        UPPERCASE
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateSegmentStyle(
                            selectedSegment.id,
                            'textDecoration',
                            selectedSegment.styles?.textDecoration === 'underline'
                              ? 'none'
                              : 'underline'
                          )
                        }
                        className={`px-3 py-2 text-sm font-medium rounded-lg border transition ${
                          selectedSegment.styles?.textDecoration === 'underline'
                            ? 'bg-indigo-50 border-indigo-600 text-indigo-700'
                            : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        <u>Underline</u>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Effects Tab */}
            {activeStyleTab === 'effects' && (
              <div className="space-y-4">
                {/* Gradient Backgrounds */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Gradient Background
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => updateSegmentStyle(selectedSegment.id, 'background', 'transparent')}
                      className="px-3 py-2 text-xs border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                      None
                    </button>
                    {GRADIENT_PRESETS.map((gradient) => (
                      <button
                        key={gradient.name}
                        type="button"
                        onClick={() =>
                          updateSegmentStyle(selectedSegment.id, 'background', gradient.value)
                        }
                        className="px-3 py-2 text-xs text-white font-medium rounded-lg"
                        style={{ background: gradient.value }}
                      >
                        {gradient.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Text Shadow */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Text Shadow
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => updateSegmentStyle(selectedSegment.id, 'textShadow', 'none')}
                      className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                      None
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateSegmentStyle(selectedSegment.id, 'textShadow', '2px 2px 4px rgba(0,0,0,0.1)')
                      }
                      className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                      Soft
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateSegmentStyle(selectedSegment.id, 'textShadow', '3px 3px 6px rgba(0,0,0,0.3)')
                      }
                      className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                      Medium
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateSegmentStyle(selectedSegment.id, 'textShadow', '4px 4px 8px rgba(0,0,0,0.5)')
                      }
                      className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                      Strong
                    </button>
                  </div>
                </div>

                {/* Background Pill */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Background Pill
                  </label>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Padding</label>
                      <input
                        type="text"
                        value={selectedSegment.styles?.padding || '0'}
                        onChange={(e) =>
                          updateSegmentStyle(selectedSegment.id, 'padding', e.target.value)
                        }
                        placeholder="4px 12px"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Border Radius</label>
                      <input
                        type="text"
                        value={selectedSegment.styles?.borderRadius || '0'}
                        onChange={(e) =>
                          updateSegmentStyle(selectedSegment.id, 'borderRadius', e.target.value)
                        }
                        placeholder="8px"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                      />
                    </div>
                  </div>
                  <div className="mt-2 flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        updateSegmentStyle(selectedSegment.id, 'padding', '4px 12px')
                        updateSegmentStyle(selectedSegment.id, 'borderRadius', '16px')
                        updateSegmentStyle(selectedSegment.id, 'background', '#EF4444')
                      }}
                      className="px-3 py-1 text-xs bg-red-500 text-white rounded-full"
                    >
                      Apply Pill
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Advanced Tab */}
            {activeStyleTab === 'advanced' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Letter Spacing
                    </label>
                    <input
                      type="text"
                      value={selectedSegment.styles?.letterSpacing || 'normal'}
                      onChange={(e) =>
                        updateSegmentStyle(selectedSegment.id, 'letterSpacing', e.target.value)
                      }
                      placeholder="0.05em"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Line Height
                    </label>
                    <input
                      type="text"
                      value={selectedSegment.styles?.lineHeight || '1.2'}
                      onChange={(e) =>
                        updateSegmentStyle(selectedSegment.id, 'lineHeight', e.target.value)
                      }
                      placeholder="1.2"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Container Alignment */}
        <div className="border-t border-gray-200 pt-6 mt-6">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Container Settings</h3>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Text Alignment
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...structure,
                    containerStyles: { ...structure.containerStyles, textAlign: 'left' },
                  })
                }
                className={`px-4 py-2 text-sm font-medium rounded-lg border transition ${
                  structure.containerStyles?.textAlign === 'left' || !structure.containerStyles?.textAlign
                    ? 'bg-indigo-50 border-indigo-600 text-indigo-700'
                    : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                Left
              </button>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...structure,
                    containerStyles: { ...structure.containerStyles, textAlign: 'center' },
                  })
                }
                className={`px-4 py-2 text-sm font-medium rounded-lg border transition ${
                  structure.containerStyles?.textAlign === 'center'
                    ? 'bg-indigo-50 border-indigo-600 text-indigo-700'
                    : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                Center
              </button>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...structure,
                    containerStyles: { ...structure.containerStyles, textAlign: 'right' },
                  })
                }
                className={`px-4 py-2 text-sm font-medium rounded-lg border transition ${
                  structure.containerStyles?.textAlign === 'right'
                    ? 'bg-indigo-50 border-indigo-600 text-indigo-700'
                    : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                Right
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
