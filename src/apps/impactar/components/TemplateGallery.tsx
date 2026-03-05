import React, { useState } from 'react';
import { TEMPLATES, getTemplatesByCategory } from '../data/templates';
import { Template } from '../types';
import { IconXMark, IconSparkles } from './Icon';

interface TemplateGalleryProps {
    onSelect: (template: Template) => void;
    onClose: () => void;
}

const CATEGORIES: { id: Template['category']; label: string; icon: string }[] = [
    { id: 'social', label: 'Social', icon: '📱' },
    { id: 'story', label: 'Stories', icon: '🤳' },
    { id: 'ad', label: 'Anúncios', icon: '📢' },
    { id: 'ebook', label: 'E-books', icon: '📖' },
];

const TemplateGallery: React.FC<TemplateGalleryProps> = ({ onSelect, onClose }) => {
    const [activeCategory, setActiveCategory] = useState<Template['category']>('social');

    const filteredTemplates = getTemplatesByCategory(activeCategory);

    return (
        <div className="flex flex-col h-full bg-slate-900 border-l border-white/10 w-80 animate-slide-in-right">
            {/* Header */}
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <IconSparkles className="w-5 h-5 text-cyan-400" />
                    <h2 className="font-bold text-slate-100">Templates</h2>
                </div>
                <button
                    onClick={onClose}
                    className="p-1 hover:bg-slate-800 rounded-lg text-slate-400"
                >
                    <IconXMark className="w-5 h-5" />
                </button>
            </div>

            {/* Sub-tabs for categories */}
            <div className="flex p-2 gap-1 bg-slate-800/50 m-2 rounded-xl">
                {CATEGORIES.map(cat => (
                    <button
                        key={cat.id}
                        onClick={() => setActiveCategory(cat.id)}
                        className={`flex-1 flex flex-col items-center py-2 px-1 rounded-lg transition-all ${activeCategory === cat.id
                                ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-500/20'
                                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
                            }`}
                    >
                        <span className="text-lg">{cat.icon}</span>
                        <span className="text-[10px] font-bold uppercase tracking-wider">{cat.label}</span>
                    </button>
                ))}
            </div>

            {/* Template Grid */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {filteredTemplates.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4">
                        {filteredTemplates.map(template => (
                            <button
                                key={template.id}
                                onClick={() => onSelect(template)}
                                className="group relative rounded-xl overflow-hidden border border-white/5 hover:border-cyan-500/50 transition-all text-left"
                            >
                                <div className="aspect-square bg-slate-800 relative">
                                    <img
                                        src={template.thumbnail}
                                        alt={template.name}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                    <div className="absolute inset-0 bg-black/0 group-hover:bg-cyan-600/20 transition-all flex items-center justify-center">
                                        <button className="bg-white text-cyan-600 px-4 py-2 rounded-lg font-bold text-sm shadow-xl opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all">
                                            Usar Template
                                        </button>
                                    </div>
                                </div>
                                <div className="p-3 bg-slate-800">
                                    <h3 className="text-xs font-bold text-slate-200">{template.name}</h3>
                                    <p className="text-[10px] text-slate-500 font-medium">
                                        {template.width}x{template.height}px
                                    </p>
                                </div>
                            </button>
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center h-40 text-slate-500 space-y-2">
                        <span className="text-3xl">🏗️</span>
                        <p className="text-xs font-medium">Mais templates em breve...</p>
                    </div>
                )}
            </div>

            {/* Footer / Tip */}
            <div className="p-4 bg-cyan-900/10 border-t border-cyan-500/20">
                <p className="text-[10px] text-cyan-300 text-center italic">
                    💡 Selecionar um template substituirá o design atual.
                </p>
            </div>
        </div>
    );
};

export default TemplateGallery;
