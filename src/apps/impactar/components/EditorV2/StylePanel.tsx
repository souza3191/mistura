import React, { useState } from 'react';
import { TextLayer, FONTS } from './types';
import {
    Type,
    Palette,
    Sparkles,
    Layout,
    AlignLeft,
    AlignCenter,
    AlignRight,
    RotateCcw,
    CircleDot,
    Square,
} from 'lucide-react';

interface StylePanelProps {
    layer: TextLayer;
    onUpdateStyle: (updates: Partial<TextLayer['style']>) => void;
    onUpdateLayer: (updates: Partial<TextLayer>) => void;
}

type Tab = 'text' | 'colors' | 'effects' | 'layout';

const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: 'text', label: 'Texto', icon: Type },
    { id: 'colors', label: 'Cores', icon: Palette },
    { id: 'effects', label: 'Efeitos', icon: Sparkles },
    { id: 'layout', label: 'Layout', icon: Layout },
];

const COLORS_PRESETS = [
    '#FFFFFF', '#000000', '#E63946', '#F72585', '#B5179E',
    '#7209B7', '#4361EE', '#4895EF', '#4CC9F0', '#06D6A0',
    '#00B894', '#2D3436', '#636E72', '#B2BEC3', '#DFE6E9',
    '#FFC300', '#FF5733', '#C70039', '#900C3F', '#581845',
];

function Toggle({ enabled, onChange }: { enabled: boolean; onChange: (v: boolean) => void }) {
    return (
        <button
            onClick={() => onChange(!enabled)}
            className={`relative w-10 h-5 rounded-full transition-colors ${enabled ? 'bg-primary' : 'bg-gray-700'}`}
        >
            <div
                className={`absolute w-4 h-4 bg-white rounded-full top-0.5 transition-transform shadow-sm ${enabled ? 'translate-x-5' : 'translate-x-0.5'}`}
            />
        </button>
    );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="space-y-2">
            <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">{label}</p>
            {children}
        </div>
    );
}

export function StylePanel({ layer, onUpdateStyle, onUpdateLayer }: StylePanelProps) {
    const [activeTab, setActiveTab] = useState<Tab>('text');
    const { style } = layer;

    return (
        <div className="flex flex-col h-full">
            {/* Tabs */}
            <div className="flex border-b border-border-dark shrink-0">
                {TABS.map(({ id, label, icon: Icon }) => (
                    <button
                        key={id}
                        onClick={() => setActiveTab(id)}
                        className={`flex-1 flex flex-col items-center gap-1 py-2.5 text-[10px] font-semibold transition-all ${activeTab === id
                            ? 'text-primary border-b-2 border-primary'
                            : 'text-slate-500 hover:text-slate-300'
                            }`}
                    >
                        <Icon className="w-3.5 h-3.5" />
                        {label}
                    </button>
                ))}
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-4">

                {/* ── TEXTO ───────────────────────────────────── */}
                {activeTab === 'text' && (
                    <>
                        <Section label="Conteúdo">
                            <textarea
                                value={layer.text}
                                onChange={(e) => onUpdateLayer({ text: e.target.value })}
                                className="w-full bg-gray-800/50 border border-gray-700 rounded-lg p-2.5 text-white text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/50 leading-relaxed"
                                rows={3}
                                placeholder="Digite seu texto..."
                            />
                        </Section>

                        <Section label="Fonte">
                            <select
                                value={style.fontFamily}
                                onChange={(e) => onUpdateStyle({ fontFamily: e.target.value })}
                                className="w-full bg-gray-800/50 border border-gray-700 rounded-lg p-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                            >
                                {FONTS.map((font) => (
                                    <option key={font.value} value={font.value}>{font.name}</option>
                                ))}
                            </select>
                        </Section>

                        <Section label="Tamanho & Peso">
                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <label className="text-[10px] text-slate-500 mb-1 block">Tamanho</label>
                                    <input
                                        type="number"
                                        value={style.fontSize}
                                        onChange={(e) => onUpdateStyle({ fontSize: Number(e.target.value) })}
                                        className="w-full bg-gray-800/50 border border-gray-700 rounded-lg p-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                                        min={8} max={300}
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] text-slate-500 mb-1 block">Peso</label>
                                    <select
                                        value={style.fontWeight}
                                        onChange={(e) => onUpdateStyle({ fontWeight: Number(e.target.value) })}
                                        className="w-full bg-gray-800/50 border border-gray-700 rounded-lg p-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                                    >
                                        <option value={300}>Light</option>
                                        <option value={400}>Regular</option>
                                        <option value={500}>Medium</option>
                                        <option value={600}>SemiBold</option>
                                        <option value={700}>Bold</option>
                                        <option value={800}>ExtraBold</option>
                                        <option value={900}>Black</option>
                                    </select>
                                </div>
                            </div>
                        </Section>

                        <Section label="Espaçamento">
                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <label className="text-[10px] text-slate-500 mb-1 flex justify-between">
                                        <span>Linha</span>
                                        <span className="text-primary">{style.lineHeight.toFixed(1)}</span>
                                    </label>
                                    <input
                                        type="range" min={0.5} max={3} step={0.1}
                                        value={style.lineHeight}
                                        onChange={(e) => onUpdateStyle({ lineHeight: Number(e.target.value) })}
                                        className="w-full h-1.5 rounded-lg accent-primary"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] text-slate-500 mb-1 flex justify-between">
                                        <span>Letra</span>
                                        <span className="text-primary">{style.letterSpacing}</span>
                                    </label>
                                    <input
                                        type="range" min={-10} max={20} step={0.5}
                                        value={style.letterSpacing}
                                        onChange={(e) => onUpdateStyle({ letterSpacing: Number(e.target.value) })}
                                        className="w-full h-1.5 rounded-lg accent-primary"
                                    />
                                </div>
                            </div>
                        </Section>

                        <Section label="Transformar">
                            <div className="flex gap-1">
                                {(['none', 'uppercase', 'lowercase', 'capitalize'] as const).map((t) => (
                                    <button
                                        key={t}
                                        onClick={() => onUpdateStyle({ textTransform: t })}
                                        className={`flex-1 py-1.5 rounded text-[10px] font-semibold transition-all ${style.textTransform === t ? 'bg-primary text-white' : 'bg-gray-800/50 text-gray-400 hover:text-white'}`}
                                    >
                                        {t === 'none' ? 'Aa' : t === 'uppercase' ? 'AA' : t === 'lowercase' ? 'aa' : 'Aa+'}
                                    </button>
                                ))}
                            </div>
                        </Section>
                    </>
                )}

                {/* ── CORES ─────────────────────────────────── */}
                {activeTab === 'colors' && (
                    <>
                        <Section label="Cor do Texto">
                            <div className="flex items-center gap-2 mb-2">
                                <input
                                    type="color"
                                    value={style.color}
                                    onChange={(e) => onUpdateStyle({ color: e.target.value })}
                                    className="w-10 h-10 rounded-lg cursor-pointer border-2 border-gray-700"
                                />
                                <input
                                    type="text"
                                    value={style.color}
                                    onChange={(e) => onUpdateStyle({ color: e.target.value })}
                                    className="flex-1 bg-gray-800/50 border border-gray-700 rounded-lg p-2 text-white text-sm uppercase focus:outline-none focus:ring-2 focus:ring-primary/50"
                                />
                            </div>
                            <div className="grid grid-cols-5 gap-1.5">
                                {COLORS_PRESETS.map((color) => (
                                    <button
                                        key={color}
                                        onClick={() => onUpdateStyle({ color })}
                                        className={`w-full aspect-square rounded-md border-2 transition-transform hover:scale-110 ${style.color === color ? 'border-primary scale-110 ring-1 ring-primary/50' : 'border-transparent hover:border-gray-600'}`}
                                        style={{ backgroundColor: color }}
                                        title={color}
                                    />
                                ))}
                            </div>
                        </Section>

                        <Section label="Gradiente de Texto">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs text-slate-400">Ativar gradiente</span>
                                <Toggle
                                    enabled={!!style.gradient?.enabled}
                                    onChange={(v) => onUpdateStyle({
                                        gradient: {
                                            enabled: v,
                                            colors: style.gradient?.colors || ['#F72585', '#7209B7'],
                                            type: style.gradient?.type || 'linear',
                                            angle: style.gradient?.angle || 90,
                                        }
                                    })}
                                />
                            </div>
                            {style.gradient?.enabled && (
                                <div className="space-y-3 pt-2 border-t border-gray-700/50">
                                    <div className="grid grid-cols-2 gap-2">
                                        {style.gradient.colors.map((color, idx) => (
                                            <div key={idx} className="flex items-center gap-2">
                                                <input type="color" value={color}
                                                    onChange={(e) => {
                                                        const newColors = [...style.gradient!.colors];
                                                        newColors[idx] = e.target.value;
                                                        onUpdateStyle({ gradient: { ...style.gradient!, colors: newColors } });
                                                    }}
                                                    className="w-8 h-8 rounded cursor-pointer border border-gray-700"
                                                />
                                                <input type="text" value={color}
                                                    onChange={(e) => {
                                                        const newColors = [...style.gradient!.colors];
                                                        newColors[idx] = e.target.value;
                                                        onUpdateStyle({ gradient: { ...style.gradient!, colors: newColors } });
                                                    }}
                                                    className="flex-1 bg-gray-800/50 border border-gray-700 rounded p-1 text-xs text-white"
                                                />
                                            </div>
                                        ))}
                                    </div>
                                    <div>
                                        <label className="text-[10px] text-slate-500 mb-1 flex justify-between">
                                            <span>Ângulo</span>
                                            <span className="text-primary">{style.gradient.angle}°</span>
                                        </label>
                                        <input type="range" min={0} max={360}
                                            value={style.gradient.angle}
                                            onChange={(e) => onUpdateStyle({ gradient: { ...style.gradient!, angle: Number(e.target.value) } })}
                                            className="w-full h-1.5 rounded-lg accent-primary"
                                        />
                                    </div>
                                    <div className="flex gap-2">
                                        {(['linear', 'radial'] as const).map((t) => (
                                            <button key={t}
                                                onClick={() => onUpdateStyle({ gradient: { ...style.gradient!, type: t } })}
                                                className={`flex-1 py-1.5 rounded text-xs transition-all ${style.gradient!.type === t ? 'bg-primary text-white' : 'bg-gray-800 text-gray-400 hover:text-white'}`}
                                            >
                                                {t === 'linear' ? 'Linear' : 'Radial'}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </Section>

                        <Section label="Fundo do Bloco">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs text-slate-400">Cor de fundo</span>
                                <Toggle
                                    enabled={style.backgroundColor !== 'transparent'}
                                    onChange={(v) => onUpdateStyle({ backgroundColor: v ? '#000000' : 'transparent' })}
                                />
                            </div>
                            {style.backgroundColor !== 'transparent' && (
                                <div className="space-y-3 pt-2 border-t border-gray-700/50">
                                    <div className="flex items-center gap-3">
                                        <input
                                            type="color"
                                            value={style.backgroundColor}
                                            onChange={(e) => onUpdateStyle({ backgroundColor: e.target.value })}
                                            className="w-14 h-14 rounded-xl cursor-pointer border-2 border-gray-600"
                                        />
                                        <div className="flex-1">
                                            <label className="text-[10px] text-slate-500 mb-1 flex justify-between">
                                                <span>Opacidade</span>
                                                <span className="text-primary">{Math.round((style.backgroundOpacity ?? 1) * 100)}%</span>
                                            </label>
                                            <input
                                                type="range" min={0} max={1} step={0.01}
                                                value={style.backgroundOpacity ?? 1}
                                                onChange={(e) => onUpdateStyle({ backgroundOpacity: Number(e.target.value) })}
                                                className="w-full h-1.5 rounded-lg accent-primary"
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </Section>
                    </>
                )}

                {/* ── EFEITOS ─────────────────────────────────── */}
                {activeTab === 'effects' && (
                    <>
                        <Section label="Sombra do Texto">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs text-slate-400">Ativar sombra</span>
                                <Toggle
                                    enabled={style.textShadow.enabled}
                                    onChange={(v) => onUpdateStyle({ textShadow: { ...style.textShadow, enabled: v } })}
                                />
                            </div>
                            {style.textShadow.enabled && (
                                <div className="space-y-3 pt-2 border-t border-gray-700/50">
                                    <div className="grid grid-cols-3 gap-2">
                                        {([
                                            { key: 'x', label: 'X' },
                                            { key: 'y', label: 'Y' },
                                            { key: 'blur', label: 'Blur' },
                                        ] as const).map(({ key, label }) => (
                                            <div key={key}>
                                                <label className="text-[10px] text-slate-500 mb-1 block">{label}</label>
                                                <input
                                                    type="number"
                                                    value={style.textShadow[key]}
                                                    onChange={(e) => onUpdateStyle({ textShadow: { ...style.textShadow, [key]: Number(e.target.value) } })}
                                                    className="w-full bg-gray-800/50 border border-gray-700 rounded p-1.5 text-white text-xs"
                                                />
                                            </div>
                                        ))}
                                    </div>
                                    <div>
                                        <label className="text-[10px] text-slate-500 mb-1 block">Cor da sombra</label>
                                        <div className="flex gap-2">
                                            <input type="color" value={style.textShadow.color}
                                                onChange={(e) => onUpdateStyle({ textShadow: { ...style.textShadow, color: e.target.value } })}
                                                className="w-9 h-9 rounded cursor-pointer border border-gray-700"
                                            />
                                            <input type="text" value={style.textShadow.color}
                                                onChange={(e) => onUpdateStyle({ textShadow: { ...style.textShadow, color: e.target.value } })}
                                                className="flex-1 bg-gray-800/50 border border-gray-700 rounded p-2 text-white text-xs"
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </Section>

                        <Section label="Contorno">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs text-slate-400">Ativar contorno</span>
                                <Toggle
                                    enabled={style.textStroke.enabled}
                                    onChange={(v) => onUpdateStyle({
                                        textStroke: { enabled: v, width: style.textStroke.width || 2, color: style.textStroke.color || '#000000' }
                                    })}
                                />
                            </div>
                            {style.textStroke.enabled && (
                                <div className="space-y-3 pt-2 border-t border-gray-700/50">
                                    <div>
                                        <label className="text-[10px] text-slate-500 mb-1 flex justify-between">
                                            <span>Espessura</span>
                                            <span className="text-primary">{style.textStroke.width}px</span>
                                        </label>
                                        <input type="range" min={1} max={10} step={0.5}
                                            value={style.textStroke.width}
                                            onChange={(e) => onUpdateStyle({ textStroke: { ...style.textStroke, width: Number(e.target.value) } })}
                                            className="w-full h-1.5 rounded-lg accent-primary"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-[10px] text-slate-500 mb-1 block">Cor do contorno</label>
                                        <div className="flex gap-2">
                                            <input type="color" value={style.textStroke.color}
                                                onChange={(e) => onUpdateStyle({ textStroke: { ...style.textStroke, color: e.target.value } })}
                                                className="w-9 h-9 rounded cursor-pointer border border-gray-700"
                                            />
                                            <input type="text" value={style.textStroke.color}
                                                onChange={(e) => onUpdateStyle({ textStroke: { ...style.textStroke, color: e.target.value } })}
                                                className="flex-1 bg-gray-800/50 border border-gray-700 rounded p-2 text-white text-xs"
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </Section>

                        <Section label="Opacidade da Camada">
                            <label className="text-[10px] text-slate-500 mb-1 flex justify-between">
                                <span>Transparência</span>
                                <span className="text-primary">{Math.round((style.opacity ?? 1) * 100)}%</span>
                            </label>
                            <input
                                type="range" min={0} max={1} step={0.01}
                                value={style.opacity ?? 1}
                                onChange={(e) => onUpdateStyle({ opacity: Number(e.target.value) })}
                                className="w-full h-1.5 rounded-lg accent-primary"
                            />
                        </Section>
                    </>
                )}

                {/* ── LAYOUT ─────────────────────────────────── */}
                {activeTab === 'layout' && (
                    <>
                        <Section label="Alinhamento">
                            <div className="flex gap-1">
                                {(['left', 'center', 'right'] as const).map((align) => (
                                    <button
                                        key={align}
                                        onClick={() => onUpdateStyle({ textAlign: align })}
                                        className={`flex-1 p-2.5 rounded-lg transition-colors flex items-center justify-center ${style.textAlign === align ? 'bg-primary text-white' : 'bg-gray-800/50 text-gray-400 hover:text-white'}`}
                                    >
                                        {align === 'left' && <AlignLeft className="w-4 h-4" />}
                                        {align === 'center' && <AlignCenter className="w-4 h-4" />}
                                        {align === 'right' && <AlignRight className="w-4 h-4" />}
                                    </button>
                                ))}
                            </div>
                        </Section>

                        <Section label="Rotação">
                            <label className="text-[10px] text-slate-500 mb-1 flex justify-between">
                                <span>Ângulo</span>
                                <span className="text-primary">{style.rotation}°</span>
                            </label>
                            <input
                                type="range" min={-180} max={180}
                                value={style.rotation}
                                onChange={(e) => onUpdateStyle({ rotation: Number(e.target.value) })}
                                className="w-full h-1.5 rounded-lg accent-primary"
                            />
                            <button
                                onClick={() => onUpdateStyle({ rotation: 0 })}
                                className="mt-2 flex items-center gap-1.5 text-[10px] text-slate-500 hover:text-slate-300 transition-colors"
                            >
                                <RotateCcw className="w-3 h-3" /> Resetar rotação
                            </button>
                        </Section>
                    </>
                )}
            </div>
        </div>
    );
}
