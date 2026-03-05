import { useState } from 'react';
import { textPresets, presetCategories } from '../data/presets';
import { TextPreset } from '../types';
import {
  LayoutGrid,
  Sparkles,
  Tag,
  Minus,
  Bold,
  Crown,
  PartyPopper,
  Briefcase,
  Share2,
  Search,
  Plus,
  Brain,
  HeartPulse,
  Wind,
  Users,
  Shield,
  Lightbulb,
  Flower2,
  Eye,
  HeartHandshake,
  Quote,
  Stethoscope,
  Zap,
  Star,
  Rocket,
  Instagram,
  Moon,
  Sun,
  Camera,
  Layers,
  Palette,
  Monitor,
  Smartphone,
  Trophy,
  Coffee,
} from 'lucide-react';

const iconMap: Record<string, typeof LayoutGrid> = {
  LayoutGrid,
  Sparkles,
  Tag,
  Minus,
  Bold,
  Crown,
  PartyPopper,
  Briefcase,
  Share2,
  Brain,
  HeartPulse,
  Wind,
  Users,
  Shield,
  Lightbulb,
  Flower2,
  Eye,
  HeartHandshake,
  Quote,
  Stethoscope,
  Zap,
  Star,
  Rocket,
  Instagram,
  Moon,
  Sun,
  Camera,
  Layers,
  Palette,
  Monitor,
  Smartphone,
  Trophy,
  Coffee,
};

interface PresetPanelProps {
  onAddPreset: (preset: TextPreset) => void;
  onOpenWizard: () => void;
}

export function PresetPanel({ onAddPreset, onOpenWizard }: PresetPanelProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('todos');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredPresets = textPresets.filter((preset) => {
    const matchesCategory = selectedCategory === 'todos' || preset.category === selectedCategory;
    const matchesSearch =
      searchQuery === '' ||
      preset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      preset.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
      preset.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="flex flex-col h-full">
      {/* Search */}
      <div className="p-4 border-b border-gray-700/50">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar presets..."
            className="w-full bg-gray-800/50 border border-gray-700 rounded-lg pl-10 pr-4 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Magic Button */}
      <div className="px-4 py-3 border-b border-gray-700/50">
        <button
          onClick={onOpenWizard}
          className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold py-3 px-4 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-purple-900/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          <Sparkles className="w-5 h-5" />
          <span>✨ Criar com IA</span>
        </button>
        <p className="text-center text-xs text-gray-500 mt-2">
          Digite seu texto e escolha um estilo
        </p>
      </div>

      {/* Categories */}
      <div className="p-2 border-b border-gray-700/50 overflow-y-auto max-h-40">
        {/* General Categories */}
        <div className="flex flex-wrap gap-1 mb-1.5">
          {presetCategories.filter((_, i) => i < 9).map((category) => {
            const IconComponent = iconMap[category.icon] || LayoutGrid;
            return (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${selectedCategory === category.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-800/50 text-gray-400 hover:bg-gray-700 hover:text-white'
                  }`}
              >
                <IconComponent className="w-3 h-3" />
                {category.name}
              </button>
            );
          })}
        </div>
        {/* Therapy Label */}
        <div className="flex items-center gap-2 my-1.5">
          <span className="text-[10px] font-bold text-purple-400 uppercase tracking-widest">🧠 Terapia</span>
          <div className="flex-1 h-px bg-purple-800/50"></div>
        </div>
        {/* Therapy Categories */}
        <div className="flex flex-wrap gap-1">
          {presetCategories.filter((_, i) => i >= 9).map((category) => {
            const IconComponent = iconMap[category.icon] || LayoutGrid;
            return (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${selectedCategory === category.id
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-800/50 text-purple-300/60 hover:bg-purple-900/40 hover:text-purple-200'
                  }`}
              >
                <IconComponent className="w-3 h-3" />
                {category.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Preset Grid */}
      <div className="flex-1 overflow-y-auto p-3">
        <div className="grid grid-cols-2 gap-2">
          {filteredPresets.map((preset) => (
            <button
              key={preset.id}
              onClick={() => onAddPreset(preset)}
              className="group relative bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl overflow-hidden border border-gray-700/50 hover:border-blue-500/50 transition-all hover:scale-[1.02] text-left"
            >
              {/* Preview */}
              <div
                className="h-20 flex items-center justify-center p-3"
                style={{
                  background: preset.style.backgroundColor && preset.style.backgroundColor !== 'transparent'
                    ? preset.style.backgroundColor
                    : 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
                }}
              >
                <span
                  className="text-center line-clamp-2"
                  style={{
                    fontFamily: preset.style.fontFamily,
                    fontSize: Math.min(preset.style.fontSize || 24, 24),
                    fontWeight: preset.style.fontWeight,
                    color: preset.style.color,
                    textShadow: preset.style.textShadow?.enabled
                      ? `${preset.style.textShadow.x}px ${preset.style.textShadow.y}px ${preset.style.textShadow.blur}px ${preset.style.textShadow.color}`
                      : undefined,
                    letterSpacing: preset.style.letterSpacing,
                    textTransform: preset.style.textTransform,
                  }}
                >
                  {preset.preview}
                </span>
              </div>

              {/* Info */}
              <div className="p-2 bg-gray-900/80">
                <div className="text-xs font-medium text-white truncate">{preset.name}</div>
                <div className="text-xs text-gray-500 capitalize">{preset.category}</div>
              </div>

              {/* Add Button */}
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center">
                  <Plus className="w-4 h-4 text-white" />
                </div>
              </div>
            </button>
          ))}
        </div>

        {filteredPresets.length === 0 && (
          <div className="text-center py-8 text-gray-500 text-sm">
            Nenhum preset encontrado
          </div>
        )}
      </div>
    </div>
  );
}
