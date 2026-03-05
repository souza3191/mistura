import { useState } from 'react';
import { textPresets, presetCategories } from './data/presets';
import { TextPreset, CompositionPreset } from './types';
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
    Layout,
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
    LayoutGrid, Sparkles, Tag, Minus, Bold, Crown, PartyPopper, Briefcase, Share2, Brain,
    HeartPulse, Wind, Users, Shield, Lightbulb, Flower2, Eye, HeartHandshake, Quote,
    Stethoscope, Zap, Layout, Star, Rocket, Instagram, Moon, Sun, Camera, Layers, Palette,
    Monitor, Smartphone, Trophy, Coffee,
};

function isCompositionPreset(p: TextPreset | CompositionPreset): p is CompositionPreset {
    return 'layers' in p;
}

interface PresetPanelProps {
    onAddPreset: (preset: TextPreset | CompositionPreset) => void;
    selectedCategory?: string;
    onCategoryChange?: (category: string) => void;
}

export function PresetPanel({ onAddPreset, selectedCategory: externalCategory, onCategoryChange }: PresetPanelProps) {
    const [internalCategory, setInternalCategory] = useState<string>('todos');

    const selectedCategory = externalCategory ?? internalCategory;
    const setSelectedCategory = onCategoryChange ?? setInternalCategory;

    const filteredPresets = textPresets.filter((preset) => {
        return selectedCategory === 'todos' || preset.category === selectedCategory;
    });

    return (
        <div className="flex h-full w-full bg-[#111] overflow-hidden">
            {/* Sidebar de Categorias (Vertical) */}
            <div className="w-48 border-r border-white/5 flex flex-col shrink-0">
                <div className="p-3 border-b border-white/5 flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                        <LayoutGrid className="w-3 h-3" />
                        Estilos
                    </span>
                    <span className="text-[10px] bg-primary/20 text-primary px-1.5 py-0.5 rounded-full font-bold">
                        {textPresets.length}
                    </span>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-0.5">
                    <button
                        onClick={() => setSelectedCategory('todos')}
                        className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-[11px] font-medium transition-all ${selectedCategory === 'todos'
                            ? 'bg-primary text-white shadow-lg shadow-primary/20'
                            : 'text-slate-400 hover:bg-white/5 hover:text-white'
                            }`}
                    >
                        <Layout className="w-3.5 h-3.5" />
                        Todos
                    </button>

                    {presetCategories.map((cat) => {
                        const Icon = iconMap[cat.icon] || Tag;
                        return (
                            <button
                                key={cat.id}
                                onClick={() => setSelectedCategory(cat.id)}
                                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-[11px] font-medium transition-all ${selectedCategory === cat.id
                                    ? 'bg-primary text-white shadow-lg shadow-primary/20'
                                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                                    }`}
                            >
                                <Icon className="w-3.5 h-3.5" />
                                <span className="truncate">{cat.name}</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Gallery de Presets (Horizontal ou Grid conforme altura) */}
            <div className="flex-1 overflow-x-auto overflow-y-hidden custom-scrollbar bg-[#0a0a0a]">
                <div className="flex gap-4 p-4 h-full items-start">
                    {filteredPresets.map((preset) => (
                        <button
                            key={preset.id}
                            onClick={() => onAddPreset(preset)}
                            className="h-full min-w-[160px] aspect-video shrink-0 rounded-2xl bg-surface-dark border border-border-dark overflow-hidden group hover:border-primary/50 hover:bg-white/5 transition-all relative flex flex-col items-center justify-center p-4 ring-1 ring-white/5 shadow-2xl"
                        >
                            <div className="flex-1 w-full flex items-center justify-center pointer-events-none">
                                {isCompositionPreset(preset) ? (
                                    <div className="flex flex-col gap-1 items-center">
                                        <span
                                            style={{
                                                fontFamily: preset.layers[0]?.style.fontFamily || 'Inter, sans-serif',
                                                fontWeight: preset.layers[0]?.style.fontWeight || 600,
                                                color: preset.layers[0]?.style.color === 'transparent' ? '#FFFFFF' : (preset.layers[0]?.style.color || '#FFFFFF'),
                                                fontSize: '14px',
                                                textTransform: preset.layers[0]?.style.textTransform,
                                                textShadow: preset.layers[0]?.style.textShadow?.enabled ? '0 2px 8px rgba(0,0,0,0.5)' : 'none',
                                                WebkitTextStroke: preset.layers[0]?.style.textStroke?.enabled
                                                    ? `${preset.layers[0].style.textStroke.width / 5}px ${preset.layers[0].style.textStroke.color}`
                                                    : 'none',
                                            }}
                                        >
                                            {preset.layers[0]?.text.slice(0, 15)}
                                        </span>
                                        {preset.layers[1] && (
                                            <span
                                                className="opacity-60"
                                                style={{
                                                    fontFamily: preset.layers[1].style.fontFamily || 'Inter, sans-serif',
                                                    fontSize: '10px',
                                                    color: preset.layers[1].style.color === 'transparent' ? '#FFFFFF' : (preset.layers[1].style.color || '#FFFFFF'),
                                                }}
                                            >
                                                {preset.layers[1].text.slice(0, 15)}
                                            </span>
                                        )}
                                    </div>
                                ) : (
                                    <span
                                        className="inline-block"
                                        style={{
                                            fontFamily: preset.style.fontFamily,
                                            fontWeight: preset.style.fontWeight,
                                            color: (preset.style.color === 'transparent' || !preset.style.color) ? '#FFFFFF' : preset.style.color,
                                            textShadow: preset.style.textShadow?.enabled
                                                ? `${preset.style.textShadow.x / 4}px ${preset.style.textShadow.y / 4}px ${preset.style.textShadow.blur / 4}px ${preset.style.textShadow.color}`
                                                : '0 4px 8px rgba(0,0,0,0.3)',
                                            fontSize: '16px',
                                            textAlign: 'center',
                                            lineHeight: 1.1,
                                            letterSpacing: preset.style.letterSpacing ? `${preset.style.letterSpacing / 2}px` : 'normal',
                                        }}
                                    >
                                        {preset.preview || preset.text}
                                    </span>
                                )}
                            </div>

                            {/* Overlay de Info no Hover */}
                            <div className="absolute inset-0 bg-gradient-to-t from-[#8c25f4]/80 via-transparent to-transparent flex flex-col justify-end p-2 opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0">
                                <span className="text-[10px] font-bold text-white text-center drop-shadow-md">
                                    {preset.name}
                                </span>
                            </div>

                            {/* Badge Premium se quiser (opcional) */}
                            {preset.category === 'impact' && (
                                <div className="absolute top-2 right-2">
                                    <Crown className="w-3 h-3 text-amber-400 drop-shadow" />
                                </div>
                            )}
                        </button>
                    ))}

                    {filteredPresets.length === 0 && (
                        <div className="flex-1 h-full flex flex-col items-center justify-center text-slate-500 gap-2">
                            <Sparkles className="w-8 h-8 opacity-20" />
                            <p className="text-sm italic">Nenhum estilo nesta categoria</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
