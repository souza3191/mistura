import { TextLayer, FONTS } from '../types';
import {
  Type,
  Palette,
  Square,
  RotateCcw,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Sparkles,
  CircleDot,
} from 'lucide-react';

interface StylePanelProps {
  layer: TextLayer;
  onUpdateStyle: (updates: Partial<TextLayer['style']>) => void;
  onUpdateLayer: (updates: Partial<TextLayer>) => void;
}

export function StylePanel({ layer, onUpdateStyle, onUpdateLayer }: StylePanelProps) {
  const { style } = layer;

  const colorPresets = [
    '#FFFFFF', '#000000', '#E63946', '#F72585', '#B5179E',
    '#7209B7', '#560BAD', '#480CA8', '#3A0CA3', '#3F37C9',
    '#4361EE', '#4895EF', '#4CC9F0', '#06D6A0', '#00B894',
    '#00CBA9', '#2D3436', '#636E72', '#B2BEC3', '#DFE6E9',
  ];

  return (
    <div className="space-y-4">
      {/* Text Content */}
      <div className="bg-[#1e1e2e] rounded-xl border border-gray-700/50 p-4">
        <label className="text-xs font-medium text-gray-400 mb-2 flex items-center gap-2">
          <Type className="w-3 h-3" />
          Texto
        </label>
        <textarea
          value={layer.text}
          onChange={(e) => onUpdateLayer({ text: e.target.value })}
          className="w-full bg-gray-800/50 border border-gray-700 rounded-lg p-2 text-white text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
          rows={3}
        />
      </div>

      {/* Font Family */}
      <div className="bg-[#1e1e2e] rounded-xl border border-gray-700/50 p-4">
        <label className="text-xs font-medium text-gray-400 mb-2 block">Fonte</label>
        <select
          value={style.fontFamily}
          onChange={(e) => onUpdateStyle({ fontFamily: e.target.value })}
          className="w-full bg-gray-800/50 border border-gray-700 rounded-lg p-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {FONTS.map((font) => (
            <option key={font.value} value={font.value}>
              {font.name}
            </option>
          ))}
        </select>
      </div>

      {/* Font Size & Weight */}
      <div className="bg-[#1e1e2e] rounded-xl border border-gray-700/50 p-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-gray-400 mb-2 block">Tamanho</label>
            <input
              type="number"
              value={style.fontSize}
              onChange={(e) => onUpdateStyle({ fontSize: Number(e.target.value) })}
              className="w-full bg-gray-800/50 border border-gray-700 rounded-lg p-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              min={8}
              max={200}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-400 mb-2 block">Peso</label>
            <select
              value={style.fontWeight}
              onChange={(e) => onUpdateStyle({ fontWeight: Number(e.target.value) })}
              className="w-full bg-gray-800/50 border border-gray-700 rounded-lg p-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value={300}>Light (300)</option>
              <option value={400}>Regular (400)</option>
              <option value={500}>Medium (500)</option>
              <option value={600}>SemiBold (600)</option>
              <option value={700}>Bold (700)</option>
              <option value={800}>ExtraBold (800)</option>
              <option value={900}>Black (900)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Text Color */}
      <div className="bg-[#1e1e2e] rounded-xl border border-gray-700/50 p-4">
        <label className="text-xs font-medium text-gray-400 mb-2 flex items-center gap-2">
          <Palette className="w-3 h-3" />
          Cor do Texto
        </label>
        <div className="flex items-center gap-2 mb-2">
          <input
            type="color"
            value={style.color}
            onChange={(e) => onUpdateStyle({ color: e.target.value })}
            className="w-10 h-10 rounded-lg cursor-pointer border-0 bg-transparent"
          />
          <input
            type="text"
            value={style.color}
            onChange={(e) => onUpdateStyle({ color: e.target.value })}
            className="flex-1 bg-gray-800/50 border border-gray-700 rounded-lg p-2 text-white text-sm uppercase focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="grid grid-cols-10 gap-1">
          {colorPresets.map((color) => (
            <button
              key={color}
              onClick={() => onUpdateStyle({ color })}
              className={`w-6 h-6 rounded border-2 transition-transform hover:scale-110 ${style.color === color ? 'border-blue-500' : 'border-transparent'
                }`}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      </div>

      {/* Text Gradient */}
      <div className="bg-[#1e1e2e] rounded-xl border border-gray-700/50 p-4">
        <div className="flex items-center justify-between mb-3">
          <label className="text-xs font-medium text-gray-400 flex items-center gap-2">
            <Sparkles className="w-3 h-3" />
            Gradiente de Texto
          </label>
          <button
            onClick={() => onUpdateStyle({
              gradient: {
                enabled: !style.gradient?.enabled,
                colors: style.gradient?.colors || ['#F72585', '#7209B7'],
                type: style.gradient?.type || 'linear',
                angle: style.gradient?.angle || 90,
              }
            })}
            className={`relative w-10 h-5 rounded-full transition-colors ${style.gradient?.enabled ? 'bg-blue-600' : 'bg-gray-700'
              }`}
          >
            <div
              className={`absolute w-4 h-4 bg-white rounded-full top-0.5 transition-transform ${style.gradient?.enabled ? 'translate-x-5' : 'translate-x-0.5'
                }`}
            />
          </button>
        </div>

        {style.gradient?.enabled && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              {style.gradient.colors.map((color, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => {
                      const newColors = [...style.gradient!.colors];
                      newColors[index] = e.target.value;
                      onUpdateStyle({ gradient: { ...style.gradient!, colors: newColors } });
                    }}
                    className="w-8 h-8 rounded cursor-pointer"
                  />
                  <input
                    type="text"
                    value={color}
                    onChange={(e) => {
                      const newColors = [...style.gradient!.colors];
                      newColors[index] = e.target.value;
                      onUpdateStyle({ gradient: { ...style.gradient!, colors: newColors } });
                    }}
                    className="flex-1 bg-gray-800/50 border border-gray-700 rounded p-1 text-xs text-white"
                  />
                </div>
              ))}
            </div>

            <div>
              <label className="text-xs text-gray-500 mb-1 block">Ângulo: {style.gradient.angle}°</label>
              <input
                type="range"
                min={0}
                max={360}
                value={style.gradient.angle}
                onChange={(e) => onUpdateStyle({
                  gradient: { ...style.gradient!, angle: Number(e.target.value) }
                })}
                className="w-full"
              />
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => onUpdateStyle({
                  gradient: { ...style.gradient!, type: 'linear' }
                })}
                className={`flex-1 py-1 px-2 rounded text-xs ${style.gradient.type === 'linear' ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400'
                  }`}
              >
                Linear
              </button>
              <button
                onClick={() => onUpdateStyle({
                  gradient: { ...style.gradient!, type: 'radial' }
                })}
                className={`flex-1 py-1 px-2 rounded text-xs ${style.gradient.type === 'radial' ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400'
                  }`}
              >
                Radial
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Background Color */}
      <div className="bg-[#1e1e2e] rounded-xl border border-gray-700/50 p-4">
        <label className="text-xs font-medium text-gray-400 mb-2 flex items-center gap-2">
          <Square className="w-3 h-3" />
          Cor de Fundo
        </label>
        <div className="flex items-center gap-2 mb-3">
          <input
            type="color"
            value={style.backgroundColor === 'transparent' ? '#000000' : style.backgroundColor}
            onChange={(e) => onUpdateStyle({ backgroundColor: e.target.value })}
            className="w-10 h-10 rounded-lg cursor-pointer border-0 bg-transparent"
          />
          <button
            onClick={() => onUpdateStyle({ backgroundColor: 'transparent' })}
            className={`flex-1 py-2 px-3 rounded-lg text-sm transition-colors ${style.backgroundColor === 'transparent'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-800/50 text-gray-400 hover:bg-gray-700'
              }`}
          >
            Transparente
          </button>
        </div>

        {/* Background Opacity Slider */}
        {style.backgroundColor !== 'transparent' && (
          <div className="pt-2 border-t border-gray-700/50">
            <label className="text-xs font-medium text-gray-400 mb-2 flex items-center justify-between">
              <span>Opacidade do Fundo</span>
              <span className="text-blue-400">{Math.round((style.backgroundOpacity ?? 1) * 100)}%</span>
            </label>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={style.backgroundOpacity ?? 1}
              onChange={(e) => onUpdateStyle({ backgroundOpacity: Number(e.target.value) })}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>Transparente</span>
              <span>Sólido</span>
            </div>
          </div>
        )}
      </div>

      {/* Text Align */}
      <div className="bg-[#1e1e2e] rounded-xl border border-gray-700/50 p-4">
        <label className="text-xs font-medium text-gray-400 mb-2 block">Alinhamento</label>
        <div className="flex gap-1">
          <button
            onClick={() => onUpdateStyle({ textAlign: 'left' })}
            className={`flex-1 p-2 rounded-lg transition-colors ${style.textAlign === 'left' ? 'bg-blue-600 text-white' : 'bg-gray-800/50 text-gray-400'
              }`}
          >
            <AlignLeft className="w-4 h-4 mx-auto" />
          </button>
          <button
            onClick={() => onUpdateStyle({ textAlign: 'center' })}
            className={`flex-1 p-2 rounded-lg transition-colors ${style.textAlign === 'center' ? 'bg-blue-600 text-white' : 'bg-gray-800/50 text-gray-400'
              }`}
          >
            <AlignCenter className="w-4 h-4 mx-auto" />
          </button>
          <button
            onClick={() => onUpdateStyle({ textAlign: 'right' })}
            className={`flex-1 p-2 rounded-lg transition-colors ${style.textAlign === 'right' ? 'bg-blue-600 text-white' : 'bg-gray-800/50 text-gray-400'
              }`}
          >
            <AlignRight className="w-4 h-4 mx-auto" />
          </button>
        </div>
      </div>

      {/* Letter Spacing & Line Height */}
      <div className="bg-[#1e1e2e] rounded-xl border border-gray-700/50 p-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-gray-400 mb-2 block">Espaçamento</label>
            <input
              type="number"
              value={style.letterSpacing}
              onChange={(e) => onUpdateStyle({ letterSpacing: Number(e.target.value) })}
              className="w-full bg-gray-800/50 border border-gray-700 rounded-lg p-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              min={-10}
              max={50}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-400 mb-2 block">Altura da Linha</label>
            <input
              type="number"
              value={style.lineHeight}
              onChange={(e) => onUpdateStyle({ lineHeight: Number(e.target.value) })}
              className="w-full bg-gray-800/50 border border-gray-700 rounded-lg p-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              min={0.5}
              max={3}
              step={0.1}
            />
          </div>
        </div>
      </div>

      {/* Rotation */}
      <div className="bg-[#1e1e2e] rounded-xl border border-gray-700/50 p-4">
        <label className="text-xs font-medium text-gray-400 mb-2 flex items-center gap-2">
          <RotateCcw className="w-3 h-3" />
          Rotação: {style.rotation}°
        </label>
        <input
          type="range"
          value={style.rotation}
          onChange={(e) => onUpdateStyle({ rotation: Number(e.target.value) })}
          className="w-full"
          min={-180}
          max={180}
        />
      </div>

      {/* Text Shadow */}
      <div className="bg-[#1e1e2e] rounded-xl border border-gray-700/50 p-4">
        <div className="flex items-center justify-between mb-3">
          <label className="text-xs font-medium text-gray-400 flex items-center gap-2">
            <Sparkles className="w-3 h-3" />
            Sombra
          </label>
          <button
            onClick={() => onUpdateStyle({
              textShadow: { ...style.textShadow, enabled: !style.textShadow.enabled }
            })}
            className={`relative w-10 h-5 rounded-full transition-colors ${style.textShadow.enabled ? 'bg-blue-600' : 'bg-gray-700'
              }`}
          >
            <div
              className={`absolute w-4 h-4 bg-white rounded-full top-0.5 transition-transform ${style.textShadow.enabled ? 'translate-x-5' : 'translate-x-0.5'
                }`}
            />
          </button>
        </div>
        {style.textShadow.enabled && (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-xs text-gray-500 mb-1 block">X</label>
                <input
                  type="number"
                  value={style.textShadow.x}
                  onChange={(e) => onUpdateStyle({
                    textShadow: { ...style.textShadow, x: Number(e.target.value) }
                  })}
                  className="w-full bg-gray-800/50 border border-gray-700 rounded p-1.5 text-white text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Y</label>
                <input
                  type="number"
                  value={style.textShadow.y}
                  onChange={(e) => onUpdateStyle({
                    textShadow: { ...style.textShadow, y: Number(e.target.value) }
                  })}
                  className="w-full bg-gray-800/50 border border-gray-700 rounded p-1.5 text-white text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Blur</label>
                <input
                  type="number"
                  value={style.textShadow.blur}
                  onChange={(e) => onUpdateStyle({
                    textShadow: { ...style.textShadow, blur: Number(e.target.value) }
                  })}
                  className="w-full bg-gray-800/50 border border-gray-700 rounded p-1.5 text-white text-sm"
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={style.textShadow.color.replace(/rgba?\([^)]+\)/, '#000000')}
                onChange={(e) => onUpdateStyle({
                  textShadow: { ...style.textShadow, color: e.target.value }
                })}
                className="w-8 h-8 rounded cursor-pointer"
              />
              <input
                type="text"
                value={style.textShadow.color}
                onChange={(e) => onUpdateStyle({
                  textShadow: { ...style.textShadow, color: e.target.value }
                })}
                className="flex-1 bg-gray-800/50 border border-gray-700 rounded p-1.5 text-white text-sm"
              />
            </div>
          </div>
        )}
      </div>

      {/* Text Stroke */}
      <div className="bg-[#1e1e2e] rounded-xl border border-gray-700/50 p-4">
        <div className="flex items-center justify-between mb-3">
          <label className="text-xs font-medium text-gray-400 flex items-center gap-2">
            <CircleDot className="w-3 h-3" />
            Contorno
          </label>
          <button
            onClick={() => onUpdateStyle({
              textStroke: { ...style.textStroke, enabled: !style.textStroke.enabled }
            })}
            className={`relative w-10 h-5 rounded-full transition-colors ${style.textStroke.enabled ? 'bg-blue-600' : 'bg-gray-700'
              }`}
          >
            <div
              className={`absolute w-4 h-4 bg-white rounded-full top-0.5 transition-transform ${style.textStroke.enabled ? 'translate-x-5' : 'translate-x-0.5'
                }`}
            />
          </button>
        </div>
        {style.textStroke.enabled && (
          <div className="space-y-3">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Espessura</label>
              <input
                type="number"
                value={style.textStroke.width}
                onChange={(e) => onUpdateStyle({
                  textStroke: { ...style.textStroke, width: Number(e.target.value) }
                })}
                className="w-full bg-gray-800/50 border border-gray-700 rounded p-1.5 text-white text-sm"
                min={0}
                max={20}
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={style.textStroke.color}
                onChange={(e) => onUpdateStyle({
                  textStroke: { ...style.textStroke, color: e.target.value }
                })}
                className="w-8 h-8 rounded cursor-pointer"
              />
              <input
                type="text"
                value={style.textStroke.color}
                onChange={(e) => onUpdateStyle({
                  textStroke: { ...style.textStroke, color: e.target.value }
                })}
                className="flex-1 bg-gray-800/50 border border-gray-700 rounded p-1.5 text-white text-sm"
              />
            </div>
          </div>
        )}
      </div>

      {/* Position */}
      <div className="bg-[#1e1e2e] rounded-xl border border-gray-700/50 p-4">
        <label className="text-xs font-medium text-gray-400 mb-2 block">Posição</label>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">X</label>
            <input
              type="number"
              value={Math.round(layer.x)}
              onChange={(e) => onUpdateLayer({ x: Number(e.target.value) })}
              className="w-full bg-gray-800/50 border border-gray-700 rounded p-2 text-white text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Y</label>
            <input
              type="number"
              value={Math.round(layer.y)}
              onChange={(e) => onUpdateLayer({ y: Number(e.target.value) })}
              className="w-full bg-gray-800/50 border border-gray-700 rounded p-2 text-white text-sm"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
