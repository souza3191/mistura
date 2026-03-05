/**
 * TextPresetGallery.tsx - Galeria Visual de Presets de Texto
 * Componente para seleção rápida de estilos profissionais
 */

import React, { useState, useMemo } from 'react';
import { TEXT_PRESETS, PRESET_CATEGORY_NAMES, TextPreset, PresetCategory, getPresetCategories } from '../data/textPresets';
import { FONT_LIBRARY, CATEGORY_NAMES as FONT_CATEGORY_NAMES, FontCategory, ALL_FONTS } from '../data/fontLibrary';

interface TextPresetGalleryProps {
    onSelectPreset: (preset: TextPreset) => void;
    onSelectFont: (fontName: string) => void;
    selectedPresetId?: string | null;
    selectedFont?: string;
    isOpen: boolean;
    onClose: () => void;
    inline?: boolean;
}

type GalleryTab = 'presets' | 'fonts';

const TextPresetGallery: React.FC<TextPresetGalleryProps> = ({
    onSelectPreset,
    onSelectFont,
    selectedPresetId,
    selectedFont,
    isOpen,
    onClose,
    inline = false
}) => {
    const [activeTab, setActiveTab] = useState<GalleryTab>('presets');
    const [searchQuery, setSearchQuery] = useState('');
    const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

    const presetCategories = useMemo(() => getPresetCategories(), []);
    const fontCategories = useMemo(() => Object.keys(FONT_LIBRARY) as FontCategory[], []);

    // Filtrar presets por busca
    const filteredPresets = useMemo(() => {
        if (!searchQuery.trim()) return TEXT_PRESETS;
        const query = searchQuery.toLowerCase();
        return TEXT_PRESETS.filter(p =>
            p.name.toLowerCase().includes(query) ||
            p.preview.toLowerCase().includes(query)
        );
    }, [searchQuery]);

    // Filtrar fontes por busca
    const filteredFonts = useMemo(() => {
        if (!searchQuery.trim()) return ALL_FONTS;
        const query = searchQuery.toLowerCase();
        return ALL_FONTS.filter(f => f.toLowerCase().includes(query));
    }, [searchQuery]);

    // Agrupar presets por categoria
    const presetsByCategory = useMemo(() => {
        const grouped: Record<PresetCategory, TextPreset[]> = {} as any;
        presetCategories.forEach(cat => {
            grouped[cat] = filteredPresets.filter(p => p.category === cat);
        });
        return grouped;
    }, [filteredPresets, presetCategories]);

    if (!isOpen) return null;

    const renderPresetItem = (preset: TextPreset) => {
        const isSelected = selectedPresetId === preset.id;

        // Construir estilo de preview
        const previewStyle: React.CSSProperties = {
            fontFamily: preset.style.fontFamily,
            fontWeight: preset.style.fontWeight,
            color: preset.style.color,
            textTransform: preset.style.textTransform as any,
            letterSpacing: preset.style.letterSpacing,
            WebkitTextStroke: preset.style.strokeWidth
                ? `${preset.style.strokeWidth}px ${preset.style.strokeColor || '#000'}`
                : undefined,
            textShadow: preset.style.shadow
                ? `${preset.style.shadow.offsetX}px ${preset.style.shadow.offsetY}px ${preset.style.shadow.blur}px ${preset.style.shadow.color}`
                : preset.style.shadows
                    ? preset.style.shadows.map(s => `${s.offsetX}px ${s.offsetY}px ${s.blur}px ${s.color}`).join(', ')
                    : undefined,
            backgroundColor: preset.style.backgroundColor,
            padding: preset.style.padding,
            borderRadius: preset.style.borderRadius,
        };

        return (
            <button
                key={preset.id}
                onClick={() => onSelectPreset(preset)}
                className={`
                    relative p-2 rounded-lg transition-all duration-200 group
                    ${isSelected
                        ? 'ring-2 ring-violet-500 bg-violet-900/30'
                        : 'bg-slate-800 hover:bg-slate-700'
                    }
                    ${inline ? 'min-h-[60px]' : 'min-h-[80px]'}
                `}
                title={preset.name}
            >
                <div
                    className={`${inline ? 'text-sm' : 'text-lg'} font-bold text-center truncate mb-1`}
                    style={previewStyle}
                >
                    {preset.preview}
                </div>
                <p className="text-[10px] text-slate-500 truncate text-center group-hover:text-slate-300">
                    {preset.name}
                </p>
                {isSelected && <div className="absolute top-1 right-1 w-2 h-2 bg-violet-500 rounded-full shadow-lg shadow-violet-500/50"></div>}
            </button>
        );
    };

    const renderFontItem = (fontName: string) => {
        const isSelected = selectedFont === fontName;

        return (
            <button
                key={fontName}
                onClick={() => onSelectFont(fontName)}
                className={`
                    p-2 rounded-lg transition-all duration-200 text-left border
                    ${isSelected
                        ? 'ring-2 ring-violet-500 bg-violet-900/40 border-violet-500/50'
                        : 'bg-slate-800 border-transparent hover:bg-slate-700'
                    }
                `}
            >
                <p
                    className={`${inline ? 'text-sm' : 'text-base'} text-white truncate`}
                    style={{ fontFamily: fontName }}
                >
                    {fontName}
                </p>
                <p
                    className="text-[10px] text-slate-500 mt-0.5"
                    style={{ fontFamily: fontName }}
                >
                    Aa Bb Cc 123
                </p>
            </button>
        );
    };

    const content = (
        <div className={`${inline ? 'h-full flex flex-col bg-[#020617]' : 'bg-slate-900 rounded-2xl w-full max-w-4xl max-h-[85vh] flex flex-col overflow-hidden border border-slate-700 shadow-2xl animate-fade-in'}`}>
            {/* Header */}
            <div className={`p-4 border-b border-white/5 flex items-center justify-between ${inline ? 'bg-black/40' : 'bg-slate-800'}`}>
                {inline && (
                    <button onClick={onClose} className="p-2 -ml-2 text-slate-400 hover:text-white transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                    </button>
                )}
                <h3 className="text-sm font-black text-white uppercase tracking-widest leading-none">
                    {inline ? (activeTab === 'presets' ? 'Estilos Prontos' : 'Fontes Premium') : 'Galeria de Design'}
                </h3>
                {!inline && (
                    <button onClick={onClose} className="p-2 text-slate-400 hover:text-white transition-colors">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                )}
            </div>

            {/* Navigation Tabs */}
            <div className={`flex p-1 ${inline ? 'bg-black/60 m-3 rounded-xl border border-white/5' : 'bg-slate-950 p-2 border-b border-slate-700'}`}>
                <button
                    onClick={() => setActiveTab('presets')}
                    className={`flex-1 py-2.5 px-4 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all duration-300 ${activeTab === 'presets'
                        ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-900/30'
                        : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'}`}
                >
                    Presets
                </button>
                <button
                    onClick={() => setActiveTab('fonts')}
                    className={`flex-1 py-2.5 px-4 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all duration-300 ${activeTab === 'fonts'
                        ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-900/30'
                        : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'}`}
                >
                    Fontes
                </button>
            </div>

            {/* Search Bar */}
            <div className={`px-4 pb-3 ${inline ? '' : 'pt-4 border-b border-slate-800'}`}>
                <div className="relative group">
                    <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-500 group-focus-within:text-violet-400 transition-colors">
                        <svg className="w-4 h-4 text-inherit" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                    </div>
                    <input
                        type="text"
                        placeholder={`Buscar ${activeTab === 'presets' ? 'estilos' : 'fontes'}...`}
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className={`w-full ${inline ? 'bg-white/5 rounded-xl' : 'bg-slate-900 rounded-lg'} pl-10 pr-4 py-2.5 text-xs text-white border border-white/5 focus:border-violet-500/50 outline-none transition-all placeholder:text-slate-600 tracking-tight`}
                    />
                </div>
            </div>

            {/* Content Container */}
            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                {activeTab === 'presets' ? (
                    <div className="space-y-6">
                        {presetCategories.map(category => {
                            const presetsInCategory = presetsByCategory[category];
                            if (presetsInCategory.length === 0) return null;

                            const isExpanded = expandedCategory === category || !expandedCategory;

                            return (
                                <div key={category} className="animate-fade-in">
                                    <button
                                        onClick={() => setExpandedCategory(
                                            expandedCategory === category ? null : category
                                        )}
                                        className="flex items-center gap-2 text-xs font-bold text-slate-400 mb-3 hover:text-slate-200 transition-colors uppercase tracking-widest w-full"
                                    >
                                        <span>{PRESET_CATEGORY_NAMES[category]}</span>
                                        <span className="text-[10px] opacity-50">({presetsInCategory.length})</span>
                                        <svg
                                            className={`w-3 h-3 ml-auto transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </button>
                                    {isExpanded && (
                                        <div className={`grid ${inline ? 'grid-cols-2' : 'grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6'} gap-3`}>
                                            {presetsInCategory.map(renderPresetItem)}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="space-y-6 animate-fade-in">
                        {fontCategories.map(category => {
                            const fontsInCategory = FONT_LIBRARY[category].filter(f =>
                                filteredFonts.includes(f.name)
                            );
                            if (fontsInCategory.length === 0) return null;

                            return (
                                <div key={category}>
                                    <h3 className="text-xs font-bold text-slate-500 mb-3 uppercase tracking-widest">
                                        {FONT_CATEGORY_NAMES[category]}
                                        <span className="ml-2 opacity-50">({fontsInCategory.length})</span>
                                    </h3>
                                    <div className={`grid ${inline ? 'grid-cols-1' : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4'} gap-2`}>
                                        {fontsInCategory.map(font => renderFontItem(font.name))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Footer / Info */}
            <div className="p-3 border-t border-slate-800 bg-black/20">
                <p className="text-[10px] text-slate-500 text-center font-medium italic">
                    {activeTab === 'presets'
                        ? `${filteredPresets.length} estilos disponíveis`
                        : `${filteredFonts.length} fontes disponíveis`
                    }
                </p>
                {inline && (
                    <button
                        onClick={onClose}
                        className="w-full mt-2 py-2 text-xs font-bold text-violet-400 hover:text-violet-300 transition-colors"
                    >
                        Voltar para Ajustas
                    </button>
                )}
            </div>
        </div>
    );

    if (inline) {
        return <div className="absolute inset-0 z-20 flex flex-col h-full">{content}</div>;
    }

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div onClick={e => e.stopPropagation()}>
                {content}
            </div>
        </div>
    );
};

const IconXMark = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
);

export default TextPresetGallery;
