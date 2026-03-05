import React, { useState } from 'react';
import { ELEMENTS_DATA, ELEMENT_CATEGORIES, getElementsByCategory, ElementAsset } from '../data/elements';
import { IconXMark, IconSparkles, IconMagnifyingGlass } from './Icon';

interface ElementLibraryProps {
    onSelect: (element: ElementAsset) => void;
    onClose: () => void;
}

const ElementLibrary: React.FC<ElementLibraryProps> = ({ onSelect, onClose }) => {
    const [activeCategory, setActiveCategory] = useState<ElementAsset['category']>('stickers');
    const [searchTerm, setSearchTerm] = useState('');

    const filteredElements = ELEMENTS_DATA.filter(el => {
        const matchesCategory = el.category === activeCategory;
        const matchesSearch = el.name.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    return (
        <div className="flex flex-col h-full bg-slate-900 border-l border-white/10 w-80 animate-slide-in-right">
            {/* Header */}
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <IconSparkles className="w-5 h-5 text-amber-400" />
                    <h2 className="font-bold text-slate-100">Elementos</h2>
                </div>
                <button
                    onClick={onClose}
                    className="p-1 hover:bg-slate-800 rounded-lg text-slate-400"
                >
                    <IconXMark className="w-5 h-5" />
                </button>
            </div>

            {/* Search */}
            <div className="p-4">
                <div className="relative">
                    <IconMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                        type="text"
                        placeholder="Buscar stickers, ícones..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl py-2 pl-9 pr-4 text-sm text-slate-200 focus:ring-2 focus:ring-amber-500/50 transition-all"
                    />
                </div>
            </div>

            {/* Categories */}
            <div className="flex px-4 gap-2 mb-4 overflow-x-auto pb-2 scrollbar-none">
                {ELEMENT_CATEGORIES.map(cat => (
                    <button
                        key={cat.id}
                        onClick={() => setActiveCategory(cat.id as any)}
                        className={`flex-shrink-0 px-4 py-2 rounded-full text-xs font-bold transition-all border ${activeCategory === cat.id
                                ? 'bg-amber-600 border-amber-500 text-white shadow-lg shadow-amber-500/20'
                                : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
                            }`}
                    >
                        {cat.icon} {cat.label}
                    </button>
                ))}
            </div>

            {/* Elements Grid */}
            <div className="flex-1 overflow-y-auto p-4">
                {filteredElements.length > 0 ? (
                    <div className="grid grid-cols-3 gap-3">
                        {filteredElements.map(el => (
                            <button
                                key={el.id}
                                onClick={() => onSelect(el)}
                                className="aspect-square p-2 bg-slate-800 border border-white/5 rounded-xl hover:border-amber-500/50 hover:bg-slate-700 transition-all flex items-center justify-center group"
                                title={el.name}
                            >
                                <img
                                    src={el.url || el.previewUrl}
                                    alt={el.name}
                                    className="max-w-full max-h-full object-contain group-hover:scale-110 transition-transform"
                                />
                            </button>
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center h-40 text-slate-500 space-y-2">
                        <span className="text-3xl">🔍</span>
                        <p className="text-xs font-medium">Nenhum elemento encontrado.</p>
                    </div>
                )}
            </div>

            {/* Hint */}
            <div className="p-4 bg-amber-900/10 border-t border-amber-500/20">
                <p className="text-[10px] text-amber-300 text-center italic">
                    💡 Clique em um elemento para adicioná-lo ao canvas.
                </p>
            </div>
        </div>
    );
};

export default ElementLibrary;
