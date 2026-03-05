/**
 * PresetGallery Component
 * 
 * Galeria visual de presets de texto com:
 * - Grid responsivo com thumbnails
 * - Busca por nome
 * - Filtros por categoria e tags
 * - Seção de favoritos
 * - Histórico de usados recentemente
 * - Preview hover em tempo real
 * - Aplicação instantânea com 1 clique
 */

import React, { useState, useMemo } from 'react';
import {
    UNIFIED_TEXT_PRESETS,
    UnifiedTextPreset,
    PRESET_CATEGORIES,
    PresetCategory,
    PresetTag,
    getPresetsByCategory,
    getPresetsByTag,
    searchPresetsByName,
    getTopPresets,
    getFavoritePresets,
    getRecentlyUsedPresets,
    togglePresetFavorite,
    incrementPresetUsage,
} from '../data/unifiedTextPresets';
import { IconSparkles, IconXMark } from './Icon';

interface PresetGalleryProps {
    isOpen: boolean;
    onClose: () => void;
    onSelectPreset: (preset: UnifiedTextPreset) => void;
    selectedPresetId?: string | null;
}

type ViewMode = 'all' | 'favorites' | 'recent' | 'popular';

const PresetGallery: React.FC<PresetGalleryProps> = ({
    isOpen,
    onClose,
    onSelectPreset,
    selectedPresetId,
}) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<PresetCategory | null>(null);
    const [selectedTag, setSelectedTag] = useState<PresetTag | null>(null);
    const [viewMode, setViewMode] = useState<ViewMode>('all');
    const [hoveredPresetId, setHoveredPresetId] = useState<string | null>(null);

    // Filtrar presets baseado em busca, categoria, tag e modo de visualização
    const filteredPresets = useMemo(() => {
        let presets = UNIFIED_TEXT_PRESETS;

        // Aplicar modo de visualização
        if (viewMode === 'favorites') {
            presets = getFavoritePresets();
        } else if (viewMode === 'recent') {
            presets = getRecentlyUsedPresets(20);
        } else if (viewMode === 'popular') {
            presets = getTopPresets(20);
        }

        // Aplicar busca
        if (searchQuery.trim()) {
            presets = searchPresetsByName(searchQuery);
        }

        // Aplicar filtro de categoria
        if (selectedCategory) {
            presets = presets.filter(p => p.category === selectedCategory);
        }

        // Aplicar filtro de tag
        if (selectedTag) {
            presets = presets.filter(p => p.tags.includes(selectedTag));
        }

        return presets;
    }, [searchQuery, selectedCategory, selectedTag, viewMode]);

    const handleSelectPreset = (preset: UnifiedTextPreset) => {
        incrementPresetUsage(preset.id);
        onSelectPreset(preset);
    };

    const handleToggleFavorite = (e: React.MouseEvent, presetId: string) => {
        e.stopPropagation();
        togglePresetFavorite(presetId);
        // Force re-render
        setViewMode(prev => prev);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
            <div className="w-full max-w-6xl h-[90vh] bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-white/10">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-white/10">
                    <div className="flex items-center gap-3">
                        <IconSparkles className="w-8 h-8 text-teal-400" />
                        <div>
                            <h2 className="text-2xl font-bold text-white">Galeria de Estilos</h2>
                            <p className="text-sm text-slate-400">
                                {filteredPresets.length} {filteredPresets.length === 1 ? 'preset disponível' : 'presets disponíveis'}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                        title="Fechar"
                    >
                        <IconXMark className="w-6 h-6 text-slate-400" />
                    </button>
                </div>

                {/* Toolbar */}
                <div className="p-4 border-b border-white/10 space-y-3">
                    {/* Busca */}
                    <input
                        type="text"
                        placeholder="Buscar presets..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-teal-500 transition-colors"
                    />

                    {/* Modos de Visualização */}
                    <div className="flex gap-2 flex-wrap">
                        {(['all', 'popular', 'recent', 'favorites'] as ViewMode[]).map(mode => (
                            <button
                                key={mode}
                                onClick={() => setViewMode(mode)}
                                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${viewMode === mode
                                        ? 'bg-teal-600 text-white'
                                        : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                                    }`}
                            >
                                {mode === 'all' && '🎨 Todos'}
                                {mode === 'popular' && '⭐ Populares'}
                                {mode === 'recent' && '🕐 Recentes'}
                                {mode === 'favorites' && '❤️ Favoritos'}
                            </button>
                        ))}
                    </div>

                    {/* Filtro de Categorias */}
                    <div className="flex gap-2 flex-wrap">
                        <button
                            onClick={() => setSelectedCategory(null)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${selectedCategory === null
                                    ? 'bg-sky-600 text-white'
                                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                                }`}
                        >
                            Todas Categorias
                        </button>
                        {PRESET_CATEGORIES.map(cat => (
                            <button
                                key={cat.id}
                                onClick={() => setSelectedCategory(cat.id as PresetCategory)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${selectedCategory === cat.id
                                        ? 'bg-sky-600 text-white'
                                        : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                                    }`}
                                title={cat.description}
                            >
                                {cat.name}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Grid de Presets */}
                <div className="flex-1 overflow-y-auto p-6">
                    {filteredPresets.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-slate-500">
                            <IconSparkles className="w-16 h-16 mb-4 opacity-50" />
                            <p className="text-lg font-medium">Nenhum preset encontrado</p>
                            <p className="text-sm">Tente ajustar os filtros ou busca</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {filteredPresets.map(preset => (
                                <div
                                    key={preset.id}
                                    onClick={() => handleSelectPreset(preset)}
                                    onMouseEnter={() => setHoveredPresetId(preset.id)}
                                    onMouseLeave={() => setHoveredPresetId(null)}
                                    className={`relative group cursor-pointer rounded-xl overflow-hidden transition-all duration-200 ${selectedPresetId === preset.id
                                            ? 'ring-2 ring-teal-500 ring-offset-2 ring-offset-slate-900'
                                            : 'hover:scale-105 hover:shadow-xl'
                                        }`}
                                >
                                    {/* Preview do Preset */}
                                    <div
                                        className="aspect-[4/3] bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center p-4 overflow-hidden"
                                        style={{
                                            background: preset.style.backgroundColor
                                                ? preset.style.backgroundColor
                                                : 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
                                        }}
                                    >
                                        <div
                                            className="text-center break-words max-w-full"
                                            style={{
                                                fontFamily: preset.style.fontFamily,
                                                fontSize: `${Math.min(preset.style.fontSize / 3, 32)}px`,
                                                fontWeight: preset.style.fontWeight,
                                                color: preset.style.color,
                                                textTransform: preset.style.textTransform,
                                                letterSpacing: `${preset.style.letterSpacing / 3}px`,
                                                lineHeight: preset.style.lineHeight,
                                                textShadow: preset.style.shadow
                                                    ? `${preset.style.shadow.offsetX}px ${preset.style.shadow.offsetY}px ${preset.style.shadow.blur}px ${preset.style.shadow.color}`
                                                    : 'none',
                                                WebkitTextStroke: preset.style.strokeWidth
                                                    ? `${preset.style.strokeWidth / 2}px ${preset.style.strokeColor}`
                                                    : 'none',
                                            }}
                                        >
                                            {preset.previewText || preset.name}
                                        </div>
                                    </div>

                                    {/* Info do Preset */}
                                    <div className="p-3 bg-slate-800/90 backdrop-blur-sm">
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="flex-1 min-w-0">
                                                <h3 className="text-sm font-semibold text-white truncate">
                                                    {preset.name}
                                                </h3>
                                                <p className="text-xs text-slate-400 truncate">
                                                    {preset.style.fontFamily}
                                                </p>
                                            </div>
                                            <button
                                                onClick={e => handleToggleFavorite(e, preset.id)}
                                                className="flex-shrink-0 p-1 rounded hover:bg-white/10 transition-colors"
                                                title={preset.isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
                                            >
                                                <span className="text-lg">
                                                    {preset.isFavorite ? '❤️' : '🤍'}
                                                </span>
                                            </button>
                                        </div>

                                        {/* Tags */}
                                        <div className="flex gap-1 mt-2 flex-wrap">
                                            {preset.tags.slice(0, 2).map(tag => (
                                                <span
                                                    key={tag}
                                                    className="px-2 py-0.5 text-xs bg-slate-700 text-slate-300 rounded"
                                                >
                                                    {tag}
                                                </span>
                                            ))}
                                            {preset.tags.length > 2 && (
                                                <span className="px-2 py-0.5 text-xs bg-slate-700 text-slate-400 rounded">
                                                    +{preset.tags.length - 2}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Hover Overlay */}
                                    {hoveredPresetId === preset.id && (
                                        <div className="absolute inset-0 bg-teal-600/20 backdrop-blur-[2px] flex items-center justify-center">
                                            <div className="bg-teal-600 text-white px-4 py-2 rounded-lg font-semibold shadow-lg">
                                                Clique para Aplicar
                                            </div>
                                        </div>
                                    )}

                                    {/* Badge de Selecionado */}
                                    {selectedPresetId === preset.id && (
                                        <div className="absolute top-2 right-2 bg-teal-600 text-white px-2 py-1 rounded-md text-xs font-bold shadow-lg">
                                            ✓ Aplicado
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-white/10 bg-slate-900/50">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>
                            💡 Dica: Passe o mouse sobre um preset para ver o preview
                        </span>
                        <span>
                            {UNIFIED_TEXT_PRESETS.length} presets disponíveis
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PresetGallery;
