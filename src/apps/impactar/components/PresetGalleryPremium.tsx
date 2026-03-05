/**
 * PRESET GALLERY PREMIUM
 * Galeria visual sofisticada para seleção de presets de texto
 * Inspirada no Canva com filtros avançados e preview interativo
 */

import React, { useState, useMemo } from 'react';
import { X, Search, Filter, Sparkles, Zap, Tag, Palette, TrendingUp } from 'lucide-react';
import { TextOverlay } from '../types';
import {
  PremiumTextPreset,
  PresetCategory,
  ALL_PREMIUM_PRESETS,
} from '../data/premiumPresetsV3';
import { ALL_EXTENDED_PRESETS } from '../data/premiumPresetsExtended';

interface PresetGalleryPremiumProps {
  onPresetSelect: (preset: PremiumTextPreset) => void;
  currentText?: string;
  selectedElement?: TextOverlay;
}

// Combinar todos os presets
const ALL_PRESETS = [...ALL_PREMIUM_PRESETS, ...ALL_EXTENDED_PRESETS];

// Extrair categorias únicas
const CATEGORIES: { id: PresetCategory; label: string; icon: React.ReactNode; count: number }[] = [
  {
    id: 'wellness_terapia',
    label: 'Wellness & Terapia',
    icon: <Sparkles className="w-4 h-4" />,
    count: ALL_PRESETS.filter((p) => p.category === 'wellness_terapia').length,
  },
  {
    id: 'marketing_negocios',
    label: 'Marketing & Negócios',
    icon: <TrendingUp className="w-4 h-4" />,
    count: ALL_PRESETS.filter((p) => p.category === 'marketing_negocios').length,
  },
  {
    id: 'criador_conteudo',
    label: 'Criador de Conteúdo',
    icon: <Zap className="w-4 h-4" />,
    count: ALL_PRESETS.filter((p) => p.category === 'criador_conteudo').length,
  },
  {
    id: 'tendencias_2025',
    label: 'Tendências 2025',
    icon: <TrendingUp className="w-4 h-4" />,
    count: ALL_PRESETS.filter((p) => p.category === 'tendencias_2025').length,
  },
  {
    id: 'eventos_celebracoes',
    label: 'Eventos & Celebrações',
    icon: <Sparkles className="w-4 h-4" />,
    count: ALL_PRESETS.filter((p) => p.category === 'eventos_celebracoes').length,
  },
];

// Extrair subcategorias únicas
const getSubcategories = (category?: PresetCategory): string[] => {
  const presets = category
    ? ALL_PRESETS.filter((p) => p.category === category)
    : ALL_PRESETS;
  return Array.from(new Set(presets.map((p) => p.subcategory))).sort();
};

// Extrair moods únicos
const getMoods = (): string[] => {
  const allMoods = ALL_PRESETS.flatMap((p) => p.mood);
  return Array.from(new Set(allMoods)).sort();
};

// Extrair indústrias únicas
const getIndustries = (): string[] => {
  const allIndustries = ALL_PRESETS.flatMap((p) => p.industry);
  return Array.from(new Set(allIndustries)).sort();
};

// Componente de PresetCard com preview visual
const PresetCard: React.FC<{
  preset: PremiumTextPreset;
  previewText: string;
  onClick: () => void;
}> = ({ preset, previewText, onClick }) => {
  const [isHovered, setIsHovered] = useState(false);

  // Criar estilo CSS dinamicamente baseado no preset
  const textStyle: React.CSSProperties = {
    fontFamily: preset.style.fontFamily,
    fontSize: '24px', // Tamanho reduzido para preview
    fontWeight: preset.style.fontWeight,
    lineHeight: preset.style.lineHeight,
    letterSpacing: `${preset.style.letterSpacing}px`,
    color: preset.style.color,
    backgroundColor: preset.style.backgroundColor || 'transparent',
    padding: preset.style.padding ? `${preset.style.padding / 2}px` : '8px',
    borderRadius: preset.style.borderRadius ? `${preset.style.borderRadius}px` : '0',
    textAlign: preset.style.align,
    textTransform: preset.style.textTransform || 'none',
    textShadow: preset.style.multipleShadows
      ? preset.style.multipleShadows
          .map(
            (shadow) =>
              `${shadow.offsetX}px ${shadow.offsetY}px ${shadow.blur}px ${shadow.color}`
          )
          .join(', ')
      : 'none',
    WebkitTextStroke: preset.style.strokeColor
      ? `${preset.style.strokeWidth || 1}px ${preset.style.strokeColor}`
      : 'none',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  };

  return (
    <div
      className={`
        relative bg-white rounded-xl border-2 transition-all duration-300 cursor-pointer overflow-hidden
        ${isHovered ? 'border-cyan-500 shadow-2xl scale-105 z-10' : 'border-gray-200 shadow-md'}
      `}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
    >
      {/* Preview Area */}
      <div className="h-32 flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 p-4">
        <div style={textStyle} className="w-full">
          {previewText || 'Seu Texto'}
        </div>
      </div>

      {/* Info Area */}
      <div className="p-3 border-t border-gray-200">
        <h4 className="font-semibold text-sm text-gray-900 truncate">{preset.name}</h4>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-xs text-gray-500 truncate">{preset.subcategory}</span>
          <span
            className={`
            text-xs px-2 py-0.5 rounded-full
            ${
              preset.complexity === 'simples'
                ? 'bg-green-100 text-green-700'
                : preset.complexity === 'intermediário'
                ? 'bg-yellow-100 text-yellow-700'
                : 'bg-teal-100 text-teal-700'
            }
          `}
          >
            {preset.complexity}
          </span>
        </div>

        {/* Moods */}
        <div className="flex flex-wrap gap-1 mt-2">
          {preset.mood.slice(0, 3).map((mood) => (
            <span
              key={mood}
              className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded"
            >
              {mood}
            </span>
          ))}
        </div>
      </div>

      {/* Hover Overlay com informações adicionais */}
      {isHovered && (
        <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center p-4 transition-opacity duration-300">
          <h3 className="text-white font-bold text-lg mb-2">{preset.name}</h3>
          <p className="text-gray-300 text-xs text-center mb-3">{preset.subcategory}</p>
          <div className="flex flex-wrap gap-2 justify-center mb-3">
            {preset.mood.map((mood) => (
              <span
                key={mood}
                className="text-xs bg-white/20 text-white px-2 py-1 rounded-full"
              >
                {mood}
              </span>
            ))}
          </div>
          <button className="bg-cyan-500 hover:bg-cyan-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
            Aplicar Preset
          </button>
        </div>
      )}
    </div>
  );
};

export const PresetGalleryPremium: React.FC<PresetGalleryPremiumProps> = ({
  onPresetSelect,
  currentText = 'Seu Texto Aqui',
  selectedElement,
}) => {
  // Estados de filtros
  const [selectedCategory, setSelectedCategory] = useState<PresetCategory | 'all'>('all');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('all');
  const [selectedMood, setSelectedMood] = useState<string>('all');
  const [selectedComplexity, setSelectedComplexity] = useState<string>('all');
  const [selectedIndustry, setSelectedIndustry] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // Presets filtrados
  const filteredPresets = useMemo(() => {
    let result = ALL_PRESETS;

    // Filtro por categoria
    if (selectedCategory !== 'all') {
      result = result.filter((p) => p.category === selectedCategory);
    }

    // Filtro por subcategoria
    if (selectedSubcategory !== 'all') {
      result = result.filter((p) => p.subcategory === selectedSubcategory);
    }

    // Filtro por mood
    if (selectedMood !== 'all') {
      result = result.filter((p) => p.mood.includes(selectedMood));
    }

    // Filtro por complexidade
    if (selectedComplexity !== 'all') {
      result = result.filter((p) => p.complexity === selectedComplexity);
    }

    // Filtro por indústria
    if (selectedIndustry !== 'all') {
      result = result.filter((p) => p.industry.includes(selectedIndustry));
    }

    // Busca por texto
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.subcategory.toLowerCase().includes(query) ||
          p.mood.some((m) => m.toLowerCase().includes(query)) ||
          p.industry.some((i) => i.toLowerCase().includes(query)) ||
          p.useCases.some((u) => u.toLowerCase().includes(query))
      );
    }

    return result;
  }, [
    selectedCategory,
    selectedSubcategory,
    selectedMood,
    selectedComplexity,
    selectedIndustry,
    searchQuery,
  ]);

  // Reset de filtros dependentes
  const handleCategoryChange = (category: PresetCategory | 'all') => {
    setSelectedCategory(category);
    setSelectedSubcategory('all');
  };

  const resetAllFilters = () => {
    setSelectedCategory('all');
    setSelectedSubcategory('all');
    setSelectedMood('all');
    setSelectedComplexity('all');
    setSelectedIndustry('all');
    setSearchQuery('');
  };

  const hasActiveFilters =
    selectedCategory !== 'all' ||
    selectedSubcategory !== 'all' ||
    selectedMood !== 'all' ||
    selectedComplexity !== 'all' ||
    selectedIndustry !== 'all' ||
    searchQuery.trim() !== '';

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Galeria de Presets Premium</h2>
            <p className="text-sm text-gray-600 mt-1">
              {filteredPresets.length} presets encontrados
            </p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar por nome, categoria, mood, indústria..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
          />
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          <button
            onClick={() => handleCategoryChange('all')}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-colors
              ${
                selectedCategory === 'all'
                  ? 'bg-cyan-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }
            `}
          >
            <Tag className="w-4 h-4" />
            Todos ({ALL_PRESETS.length})
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => handleCategoryChange(cat.id)}
              className={`
                flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-colors
                ${
                  selectedCategory === cat.id
                    ? 'bg-cyan-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }
              `}
            >
              {cat.icon}
              {cat.label} ({cat.count})
            </button>
          ))}
        </div>

        {/* Filter Toggle Button */}
        <div className="flex items-center gap-2 mt-4">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-colors
              ${
                showFilters
                  ? 'bg-cyan-100 text-cyan-700'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }
            `}
          >
            <Filter className="w-4 h-4" />
            Filtros Avançados
          </button>

          {hasActiveFilters && (
            <button
              onClick={resetAllFilters}
              className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm bg-red-100 text-red-700 hover:bg-red-200 transition-colors"
            >
              <X className="w-4 h-4" />
              Limpar Filtros
            </button>
          )}
        </div>
      </div>

      {/* Advanced Filters Panel */}
      {showFilters && (
        <div className="bg-white border-b border-gray-200 p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Subcategoria */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Subcategoria
              </label>
              <select
                value={selectedSubcategory}
                onChange={(e) => setSelectedSubcategory(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              >
                <option value="all">Todas</option>
                {getSubcategories(
                  selectedCategory !== 'all' ? selectedCategory : undefined
                ).map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>

            {/* Mood */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Mood</label>
              <select
                value={selectedMood}
                onChange={(e) => setSelectedMood(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              >
                <option value="all">Todos</option>
                {getMoods().map((mood) => (
                  <option key={mood} value={mood}>
                    {mood}
                  </option>
                ))}
              </select>
            </div>

            {/* Complexidade */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Complexidade
              </label>
              <select
                value={selectedComplexity}
                onChange={(e) => setSelectedComplexity(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              >
                <option value="all">Todas</option>
                <option value="simples">Simples</option>
                <option value="intermediário">Intermediário</option>
                <option value="avançado">Avançado</option>
              </select>
            </div>

            {/* Indústria */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Indústria
              </label>
              <select
                value={selectedIndustry}
                onChange={(e) => setSelectedIndustry(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              >
                <option value="all">Todas</option>
                {getIndustries().map((industry) => (
                  <option key={industry} value={industry}>
                    {industry}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Gallery Grid */}
      <div className="flex-1 overflow-y-auto p-6">
        {filteredPresets.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <Palette className="w-16 h-16 text-gray-300 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Nenhum preset encontrado
            </h3>
            <p className="text-gray-600 mb-4">
              Tente ajustar os filtros ou buscar por outros termos
            </p>
            {hasActiveFilters && (
              <button
                onClick={resetAllFilters}
                className="px-4 py-2 bg-cyan-500 text-white rounded-lg hover:bg-cyan-600 transition-colors"
              >
                Limpar Filtros
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
            {filteredPresets.map((preset) => (
              <PresetCard
                key={preset.id}
                preset={preset}
                previewText={currentText}
                onClick={() => onPresetSelect(preset)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
