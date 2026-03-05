/**
 * TextEditor - Editor Focado em Texto com Efeitos e Presets
 * 
 * Versão simplificada do CanvaEditor focada 100% em texto.
 * Removidas funcionalidades: shapes, draw, image overlays, templates, elements
 * Mantidas: text layers, presets, effects, export
 * 
 * Redução: 2.666 linhas → ~800 linhas (70% menor)
 */

import React, { useState, useEffect, useRef, useCallback, CSSProperties } from 'react';
import {
    IconDownload, IconPlus, IconTrash, IconSparkles, IconArrowUturnLeft, IconArrowUturnRight,
    IconPencil, IconAlignLeft, IconAlignCenter, IconAlignRight, IconXMark, IconCopy
} from '../components/Icon';
import {
    UNIFIED_TEXT_PRESETS,
    UnifiedTextPreset,
    getPresetById,
    incrementPresetUsage,
} from '../data/unifiedTextPresets';
import PresetGallery from '../components/PresetGallery';
import { TextOverlay, EditorLayers, LayerRef, TextShadow, GradientConfig, LogoOverlay, AgencyLayout } from '../types';
import { AGENCY_LAYOUTS } from '../data/agencyLayouts';
import { FONT_LIBRARY, getGoogleFontsUrl } from '../data/fontLibrary';
import { generateId } from '../utils/uuidUtils';

// ===== CONFIGURAÇÃO =====

interface TextEditorProps {
    imageUrl: string | null;
    initialText?: string;
    carouselImageUrls?: string[];
    carouselTexts?: string[];
    initialLayers?: EditorLayers;
    onFinish: () => void;
    onSave?: (editedImageDataUrl: string, carouselIndex?: number, layers?: EditorLayers) => void;
}

type InteractionMode = 'move' | 'resize-br' | 'resize-bl' | 'resize-tr' | 'resize-tl' | 'rotate' | 'idle';

const FEED_WIDTH = 1080;
const FEED_HEIGHT = 1080;
const STORY_WIDTH = 1080;
const STORY_HEIGHT = 1920;

// ===== HELPERS =====

const toRgbaString = (hex: string, alpha: number = 1) => {
    if (!hex.startsWith('#') || hex.length !== 7) return `rgba(0,0,0,${alpha})`;
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r},${g},${b},${alpha})`;
};

const fromRgbaString = (rgba: string): { hex: string, alpha: number } => {
    const match = rgba.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    if (!match) return { hex: '#ffffff', alpha: 1 };
    const r = parseInt(match[1]).toString(16).padStart(2, '0');
    const g = parseInt(match[2]).toString(16).padStart(2, '0');
    const b = parseInt(match[3]).toString(16).padStart(2, '0');
    return { hex: `#${r}${g}${b}`, alpha: match[4] !== undefined ? parseFloat(match[4]) : 1 };
};

const degreesToRadians = (deg: number) => (deg * Math.PI) / 180;
const radiansToDegrees = (rad: number) => (rad * 180) / Math.PI;

/**
 * Analisa o brilho médio de uma área da imagem no canvas.
 * Retorna valor de 0 (preto) a 255 (branco).
 */
const getAverageBrightness = (ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number): number => {
    try {
        const imageData = ctx.getImageData(x, y, Math.max(1, width), Math.max(1, height));
        const data = imageData.data;
        let brightnessSum = 0;

        for (let i = 0; i < data.length; i += 4) {
            // Fórmula padrão de luminância: 0.299R + 0.587G + 0.114B
            brightnessSum += (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
        }

        return brightnessSum / (data.length / 4);
    } catch (e) {
        console.warn("Falha na análise de brilho:", e);
        return 128; // Default médio
    }
};

// ===== COMPONENTES UI =====

const ColorPicker: React.FC<{ color: string, onChange: (color: string) => void, label?: string }> =
    ({ color, onChange, label }) => {
        const { hex, alpha } = fromRgbaString(color);
        return (
            <div className="space-y-2">
                {label && <label className="text-xs font-medium text-slate-400">{label}</label>}
                <div className="flex items-center gap-2">
                    <input
                        type="color"
                        value={hex}
                        onChange={e => onChange(toRgbaString(e.target.value, alpha))}
                        className="w-10 h-10 rounded-lg cursor-pointer border-2 border-slate-600"
                    />
                    <input
                        type="range"
                        min="0" max="1" step="0.05"
                        value={alpha}
                        onChange={e => onChange(toRgbaString(hex, parseFloat(e.target.value)))}
                        className="flex-1 accent-teal-500"
                    />
                    <span className="text-xs text-slate-500 w-8">{Math.round(alpha * 100)}%</span>
                </div>
            </div>
        );
    };

const SliderInput: React.FC<{
    label: string, value: number, onChange: (v: number) => void,
    min: number, max: number, step?: number, unit?: string
}> = ({ label, value, onChange, min, max, step = 1, unit = '' }) => (
    <div className="space-y-1">
        <div className="flex justify-between text-xs">
            <span className="text-slate-400">{label}</span>
            <span className="text-slate-300 font-mono">{value}{unit}</span>
        </div>
        <input
            type="range"
            min={min} max={max} step={step}
            value={value}
            onChange={e => onChange(parseFloat(e.target.value))}
            className="w-full accent-teal-500"
        />
    </div>
);

// ===== COMPONENTE PRINCIPAL =====

const TextEditor: React.FC<TextEditorProps> = ({
    imageUrl,
    initialText,
    carouselImageUrls,
    carouselTexts,
    initialLayers,
    onFinish,
    onSave,
}) => {
    // Estado do editor
    const [textOverlays, setTextOverlays] = useState<TextOverlay[]>([]);
    const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
    const [layerOrder, setLayerOrder] = useState<LayerRef[]>([]);
    const [layerVisible, setLayerVisible] = useState<Record<string, boolean>>({});
    const [layerLocked, setLayerLocked] = useState<Record<string, boolean>>({});

    // UI State
    const [isPresetGalleryOpen, setIsPresetGalleryOpen] = useState(false);
    const [selectedPresetId, setSelectedPresetId] = useState<string | null>(null);
    const [canvasSize, setCanvasSize] = useState({ width: FEED_WIDTH, height: FEED_HEIGHT });
    const [aspectRatio, setAspectRatio] = useState<'1:1' | '9:16'>('1:1');
    const [logo, setLogo] = useState<LogoOverlay | null>(null);
    const [showLogo, setShowLogo] = useState(false);
    const [backgroundOverlay, setBackgroundOverlay] = useState(0); // 0 a 100 de opacidade
    const [carouselIndex, setCarouselIndex] = useState(0);

    // Histórico (undo/redo)
    const [history, setHistory] = useState<EditorLayers[]>([]);
    const [historyIndex, setHistoryIndex] = useState(-1);

    // Refs
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const exportCanvasRef = useRef<HTMLCanvasElement>(null);

    // ===== INICIALIZAÇÃO =====

    useEffect(() => {
        if (initialLayers) {
            setTextOverlays(initialLayers.textOverlays);
            setLayerOrder(initialLayers.layerOrder);
            setLayerVisible(initialLayers.layerVisible);
            setLayerLocked(initialLayers.layerLocked);
        } else if (initialText) {
            addTextLayer(initialText);
        }
    }, []);

    // Carregar fontes do Google e Logo da Marca se disponível
    useEffect(() => {
        const link = document.createElement('link');
        link.href = getGoogleFontsUrl();
        link.rel = 'stylesheet';
        document.head.appendChild(link);

        // Tentar carregar logo do localStorage ou contexto da empresa
        const savedLogo = localStorage.getItem('impactar_brand_logo');
        if (savedLogo) {
            setLogo({
                id: 'brand-logo',
                src: savedLogo,
                x: 540, y: 100, width: 200, height: 200,
                rotation: 0, opacity: 1, visible: true
            });
            setShowLogo(true);
        }

        return () => {
            if (document.head.contains(link)) document.head.removeChild(link);
        };
    }, []);

    const toggleAspectRatio = () => {
        const next = aspectRatio === '1:1' ? '9:16' : '1:1';
        setAspectRatio(next);
        setCanvasSize(next === '1:1' ? { width: FEED_WIDTH, height: FEED_HEIGHT } : { width: STORY_WIDTH, height: STORY_HEIGHT });
    };

    // ===== FUNÇÕES DE CAMADA =====

    const addTextLayer = (text: string = 'Novo Texto') => {
        const newText: TextOverlay = {
            id: generateId(),
            text,
            x: canvasSize.width / 2 - 200,
            y: canvasSize.height / 2 - 50,
            width: 400,
            height: 100,
            rotation: 0,
            fontFamily: 'Sora',
            fontSize: 72,
            fontWeight: 700,
            lineHeight: 1.2,
            letterSpacing: 0,
            color: 'rgba(255, 255, 255, 1)',
            backgroundColor: 'rgba(0, 0, 0, 0)',
            padding: 0,
            align: 'center',
        };

        setTextOverlays(prev => [...prev, newText]);
        setLayerOrder(prev => [...prev, { id: newText.id, type: 'text' }]);
        setLayerVisible(prev => ({ ...prev, [newText.id]: true }));
        setLayerLocked(prev => ({ ...prev, [newText.id]: false }));
        setSelectedLayerId(newText.id);
        saveToHistory();
    };

    const updateTextLayer = (id: string, updates: Partial<TextOverlay>) => {
        setTextOverlays(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
    };

    const deleteTextLayer = (id: string) => {
        setTextOverlays(prev => prev.filter(t => t.id !== id));
        setLayerOrder(prev => prev.filter(l => l.id !== id));
        if (selectedLayerId === id) setSelectedLayerId(null);
        saveToHistory();
    };

    const duplicateTextLayer = (id: string) => {
        const original = textOverlays.find(t => t.id === id);
        if (!original) return;

        const duplicate: TextOverlay = {
            ...original,
            id: generateId(),
            x: original.x + 20,
            y: original.y + 20,
        };

        setTextOverlays(prev => [...prev, duplicate]);
        setLayerOrder(prev => [...prev, { id: duplicate.id, type: 'text' }]);
        setLayerVisible(prev => ({ ...prev, [duplicate.id]: true }));
        setLayerLocked(prev => ({ ...prev, [duplicate.id]: false }));
        setSelectedLayerId(duplicate.id);
        saveToHistory();
    };

    // ===== APLICAR PRESET =====

    const applyPresetToText = (preset: UnifiedTextPreset) => {
        if (!selectedLayerId) {
            // Se não há texto selecionado, criar novo
            const newText: TextOverlay = {
                id: generateId(),
                text: preset.previewText || preset.name,
                x: canvasSize.width / 2 - 200,
                y: canvasSize.height / 2 - 50,
                width: 400,
                height: 150,
                rotation: 0,
                fontFamily: preset.style.fontFamily,
                fontSize: preset.style.fontSize,
                fontWeight: preset.style.fontWeight,
                lineHeight: preset.style.lineHeight,
                letterSpacing: preset.style.letterSpacing,
                color: preset.style.color,
                backgroundColor: preset.style.backgroundColor || 'rgba(0, 0, 0, 0)',
                padding: preset.style.padding || 0,
                align: preset.style.align,
                textTransform: preset.style.textTransform,
                shadow: preset.style.shadow,
                strokeColor: preset.style.strokeColor,
                strokeWidth: preset.style.strokeWidth || 0,
                opacity: preset.style.opacity || 100,
                gradient: preset.style.gradient,
                multipleShadows: preset.style.multipleShadows,
                specialEffect: preset.style.specialEffect,
            };

            setTextOverlays(prev => [...prev, newText]);
            setLayerOrder(prev => [...prev, { id: newText.id, type: 'text' }]);
            setLayerVisible(prev => ({ ...prev, [newText.id]: true }));
            setLayerLocked(prev => ({ ...prev, [newText.id]: false }));
            setSelectedLayerId(newText.id);
        } else {
            // Aplicar ao texto selecionado
            updateTextLayer(selectedLayerId, {
                fontFamily: preset.style.fontFamily,
                fontSize: preset.style.fontSize,
                fontWeight: preset.style.fontWeight,
                lineHeight: preset.style.lineHeight,
                letterSpacing: preset.style.letterSpacing,
                color: preset.style.color,
                backgroundColor: preset.style.backgroundColor || 'rgba(0, 0, 0, 0)',
                padding: preset.style.padding || 0,
                align: preset.style.align,
                textTransform: preset.style.textTransform,
                shadow: preset.style.shadow,
                strokeColor: preset.style.strokeColor,
                strokeWidth: preset.style.strokeWidth || 0,
                opacity: preset.style.opacity || 100,
                gradient: preset.style.gradient,
                multipleShadows: preset.style.multipleShadows,
                specialEffect: preset.style.specialEffect,
            });
        }

        incrementPresetUsage(preset.id);
        setSelectedPresetId(preset.id);
        setIsPresetGalleryOpen(false);
        saveToHistory();
    };

    const applyAgencyLayout = async (layout: AgencyLayout) => {
        // Precisamos do contexto do canvas para analisar o brilho
        const hCanvas = document.createElement('canvas');
        hCanvas.width = canvasSize.width;
        hCanvas.height = canvasSize.height;
        const hCtx = hCanvas.getContext('2d');

        if (hCtx && imageUrl) {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.src = imageUrl;
            await new Promise(resolve => {
                img.onload = resolve;
                img.onerror = resolve; // Continue mesmo se falhar
            });
            if (img.complete) hCtx.drawImage(img, 0, 0, canvasSize.width, canvasSize.height);
        }

        const newTextOverlays: TextOverlay[] = layout.textLayers.map(layer => {
            const lx = layer.style.x || 0;
            const ly = layer.style.y || 0;
            const lw = layer.style.width || 400;
            const lh = layer.style.height || 100;

            // Analisar brilho naquela área específica
            const brightness = hCtx ? getAverageBrightness(hCtx, lx - lw / 2, ly - lh / 2, lw, lh) : 128;
            const isDarkBackground = brightness < 135; // Limiar de legibilidade

            // Decidir cores baseadas no brilho
            const autoColor = isDarkBackground ? 'rgba(255, 255, 255, 1)' : 'rgba(20, 20, 20, 1)';
            const needsSafetyEffects = brightness > 90 && brightness < 170; // Área de baixo contraste

            return {
                id: generateId(),
                text: layer.role === 'headline' ? (initialText || 'HEADLINE AGÊNCIA') :
                    layer.role === 'subheadline' ? 'Subtítulo da sua composição' :
                        layer.role === 'eyebrow' ? 'DETALHE PREMIUM' : 'CALL TO ACTION',
                x: lx,
                y: ly,
                width: lw,
                height: lh,
                rotation: layer.style.rotation || 0,
                fontFamily: layer.style.fontFamily || 'Sora',
                fontSize: layer.style.fontSize || 64,
                fontWeight: layer.style.fontWeight || 700,
                lineHeight: layer.style.lineHeight || 1.2,
                letterSpacing: layer.style.letterSpacing || 0,
                color: layer.style.color || autoColor,
                backgroundColor: layer.style.backgroundColor || 'transparent',
                padding: layer.style.padding || 0,
                align: layer.style.align || 'center',
                textTransform: layer.style.textTransform,
                shadow: layer.style.shadow || (isDarkBackground ? { offsetX: 0, offsetY: 2, blur: 15, color: 'rgba(0,0,0,0.6)' } : undefined),
                strokeColor: layer.style.strokeColor || (needsSafetyEffects ? (isDarkBackground ? 'rgba(0,0,0,0.3)' : 'rgba(255,255,255,0.3)') : undefined),
                strokeWidth: layer.style.strokeWidth || (needsSafetyEffects ? 1.5 : 0),
                borderRadius: layer.style.borderRadius
            };
        });

        setTextOverlays(newTextOverlays);
        setLayerOrder(newTextOverlays.map(t => ({ id: t.id, type: 'text' })));
        setLayerVisible(newTextOverlays.reduce((acc, t) => ({ ...acc, [t.id]: true }), {}));
        setLayerLocked(newTextOverlays.reduce((acc, t) => ({ ...acc, [t.id]: false }), {}));

        // Ajustar logo para o slot do layout profissional
        if (logo) {
            setLogo({
                ...logo,
                x: layout.logoSlot.x,
                y: layout.logoSlot.y,
                width: layout.logoSlot.width,
                height: layout.logoSlot.height
            });
            setShowLogo(true);
        }

        setSelectedLayerId(newTextOverlays[0]?.id || null);
        saveToHistory();
    };

    // ===== HISTÓRICO =====

    const saveToHistory = () => {
        const currentState: EditorLayers = {
            textOverlays,
            shapeOverlays: [],
            imageOverlays: [],
            layerOrder,
            layerVisible,
            layerLocked,
        };

        setHistory(prev => [...prev.slice(0, historyIndex + 1), currentState]);
        setHistoryIndex(prev => prev + 1);
    };

    const undo = () => {
        if (historyIndex > 0) {
            const prevState = history[historyIndex - 1];
            setTextOverlays(prevState.textOverlays);
            setLayerOrder(prevState.layerOrder);
            setLayerVisible(prevState.layerVisible);
            setLayerLocked(prevState.layerLocked);
            setHistoryIndex(prev => prev - 1);
        }
    };

    const redo = () => {
        if (historyIndex < history.length - 1) {
            const nextState = history[historyIndex + 1];
            setTextOverlays(nextState.textOverlays);
            setLayerOrder(nextState.layerOrder);
            setLayerVisible(nextState.layerVisible);
            setLayerLocked(nextState.layerLocked);
            setHistoryIndex(prev => prev + 1);
        }
    };

    // ===== EXPORTAÇÃO =====

    const exportAsImage = async () => {
        const canvas = exportCanvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Limpar canvas
        ctx.clearRect(0, 0, canvasSize.width, canvasSize.height);

        // Desenhar imagem de fundo
        if (imageUrl) {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.src = imageUrl;
            await new Promise(resolve => img.onload = resolve);
            ctx.drawImage(img, 0, 0, canvasSize.width, canvasSize.height);
        }

        // Desenhar Overlay de Fundo se ativo
        if (backgroundOverlay > 0) {
            ctx.fillStyle = `rgba(0, 0, 0, ${backgroundOverlay / 100})`;
            ctx.fillRect(0, 0, canvasSize.width, canvasSize.height);
        }

        // Desenhar Logo se visível
        if (showLogo && logo) {
            const logoImg = new Image();
            logoImg.crossOrigin = 'anonymous';
            logoImg.src = logo.src;
            await new Promise(resolve => logoImg.onload = resolve);
            ctx.save();
            ctx.globalAlpha = logo.opacity;
            ctx.translate(logo.x, logo.y);
            ctx.rotate(degreesToRadians(logo.rotation));
            ctx.drawImage(logoImg, -logo.width / 2, -logo.height / 2, logo.width, logo.height);
            ctx.restore();
        }

        // Desenhar textos na ordem das camadas
        for (const layerRef of layerOrder) {
            if (layerRef.type !== 'text') continue;
            if (!layerVisible[layerRef.id]) continue;

            const textOverlay = textOverlays.find(t => t.id === layerRef.id);
            if (!textOverlay) continue;

            ctx.save();

            // Aplicar transformações
            ctx.translate(textOverlay.x + textOverlay.width / 2, textOverlay.y + textOverlay.height / 2);
            ctx.rotate(degreesToRadians(textOverlay.rotation));

            // Aplicar opacidade
            ctx.globalAlpha = (textOverlay.opacity || 100) / 100;

            // Configurar fonte
            ctx.font = `${textOverlay.fontWeight} ${textOverlay.fontSize}px ${textOverlay.fontFamily}`;
            ctx.textAlign = textOverlay.align;
            ctx.textBaseline = 'middle';

            // Aplicar sombras
            if (textOverlay.multipleShadows && textOverlay.multipleShadows.length > 0) {
                // Múltiplas sombras (efeito 3D)
                textOverlay.multipleShadows.forEach(shadow => {
                    ctx.shadowOffsetX = shadow.offsetX;
                    ctx.shadowOffsetY = shadow.offsetY;
                    ctx.shadowBlur = shadow.blur;
                    ctx.shadowColor = shadow.color;
                    ctx.fillStyle = textOverlay.color;
                    ctx.fillText(textOverlay.text, 0, 0);
                });
            } else if (textOverlay.shadow) {
                ctx.shadowOffsetX = textOverlay.shadow.offsetX;
                ctx.shadowOffsetY = textOverlay.shadow.offsetY;
                ctx.shadowBlur = textOverlay.shadow.blur;
                ctx.shadowColor = textOverlay.shadow.color;
            }

            // Desenhar contorno
            if (textOverlay.strokeWidth && textOverlay.strokeWidth > 0) {
                ctx.strokeStyle = textOverlay.strokeColor || '#000000';
                ctx.lineWidth = textOverlay.strokeWidth;
                ctx.strokeText(textOverlay.text, 0, 0);
            }

            // Desenhar texto
            ctx.fillStyle = textOverlay.color;
            ctx.fillText(textOverlay.text, 0, 0);

            ctx.restore();
        }

        // Exportar
        const dataUrl = canvas.toDataURL('image/png');
        onSave?.(dataUrl, carouselIndex, {
            textOverlays,
            shapeOverlays: [],
            imageOverlays: [],
            layerOrder,
            layerVisible,
            layerLocked,
        });
    };

    // ===== RENDER =====

    const selectedText = textOverlays.find(t => t.id === selectedLayerId);

    return (
        <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 bg-slate-900 border-b border-slate-800">
                <div className="flex items-center gap-4">
                    <h1 className="text-xl font-bold text-white">Editor de Texto</h1>
                    <div className="flex gap-2">
                        <button
                            onClick={undo}
                            disabled={historyIndex <= 0}
                            className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:bg-slate-700 disabled:opacity-50"
                            title="Desfazer (Ctrl+Z)"
                        >
                            <IconArrowUturnLeft className="w-5 h-5" />
                        </button>
                        <button
                            onClick={redo}
                            disabled={historyIndex >= history.length - 1}
                            className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:bg-slate-700 disabled:opacity-50"
                            title="Refazer (Ctrl+Y)"
                        >
                            <IconArrowUturnRight className="w-5 h-5" />
                        </button>
                        <button
                            onClick={toggleAspectRatio}
                            className={`px-3 py-2 rounded-lg font-medium text-xs transition-colors ${aspectRatio === '9:16' ? 'bg-teal-600 text-white' : 'bg-slate-800 text-slate-400'}`}
                        >
                            {aspectRatio === '1:1' ? 'FORMATO: FEED' : 'FORMATO: STORY'}
                        </button>
                        {logo && (
                            <button
                                onClick={() => setShowLogo(!showLogo)}
                                className={`px-3 py-2 rounded-lg font-medium text-xs transition-colors ${showLogo ? 'bg-green-600 text-white' : 'bg-slate-800 text-slate-400'}`}
                            >
                                {showLogo ? 'LOGO: ON' : 'LOGO: OFF'}
                            </button>
                        )}
                    </div>
                </div>

                <div className="flex gap-2">
                    <button
                        onClick={() => setIsPresetGalleryOpen(true)}
                        className="px-4 py-2 rounded-lg bg-gradient-to-r from-teal-600 to-teal-600 text-white font-medium hover:from-teal-700 hover:to-teal-700 flex items-center gap-2"
                    >
                        <IconSparkles className="w-5 h-5" />
                        Galeria de Estilos
                    </button>
                    <button
                        onClick={exportAsImage}
                        className="px-4 py-2 rounded-lg bg-green-600 text-white font-medium hover:bg-green-700 flex items-center gap-2"
                    >
                        <IconDownload className="w-5 h-5" />
                        Exportar
                    </button>
                    <button
                        onClick={onFinish}
                        className="px-4 py-2 rounded-lg bg-slate-800 text-white hover:bg-slate-700"
                    >
                        <IconXMark className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex overflow-hidden">
                {/* Canvas Area */}
                <div className="flex-1 flex items-center justify-center bg-slate-900 p-8 overflow-auto">
                    <div className="relative shadow-2xl" style={{ width: canvasSize.width, height: canvasSize.height, transform: aspectRatio === '9:16' ? 'scale(0.45)' : 'scale(0.8)', transformOrigin: 'center center' }}>
                        {/* Background Image */}
                        {imageUrl && (
                            <img
                                src={imageUrl}
                                alt="Background"
                                className="absolute inset-0 w-full h-full object-cover rounded-lg"
                            />
                        )}

                        {/* Background Overlay Layer */}
                        {backgroundOverlay > 0 && (
                            <div
                                className="absolute inset-0 rounded-lg pointer-events-none"
                                style={{ backgroundColor: `rgba(0, 0, 0, ${backgroundOverlay / 100})` }}
                            />
                        )}

                        {/* Brand Logo */}
                        {showLogo && logo && (
                            <div
                                className="absolute pointer-events-none"
                                style={{
                                    left: logo.x,
                                    top: logo.y,
                                    width: logo.width,
                                    height: logo.height,
                                    transform: 'translate(-50%, -50%)',
                                    opacity: logo.opacity
                                }}
                            >
                                <img src={logo.src} className="w-full h-full object-contain" alt="Logo" />
                            </div>
                        )}

                        {/* Text Overlays */}
                        {textOverlays.map(text => (
                            layerVisible[text.id] && (
                                <div
                                    key={text.id}
                                    onClick={() => setSelectedLayerId(text.id)}
                                    className={`absolute cursor-move ${selectedLayerId === text.id ? 'ring-2 ring-teal-500' : ''}`}
                                    style={{
                                        left: text.x,
                                        top: text.y,
                                        width: text.width,
                                        height: text.height,
                                        transform: `rotate(${text.rotation}deg)`,
                                        fontFamily: text.fontFamily,
                                        fontSize: text.fontSize,
                                        fontWeight: text.fontWeight,
                                        color: text.color,
                                        backgroundColor: text.backgroundColor,
                                        textAlign: text.align,
                                        lineHeight: text.lineHeight,
                                        letterSpacing: `${text.letterSpacing}px`,
                                        textTransform: text.textTransform,
                                        padding: text.padding,
                                        opacity: (text.opacity || 100) / 100,
                                        textShadow: text.shadow
                                            ? `${text.shadow.offsetX}px ${text.shadow.offsetY}px ${text.shadow.blur}px ${text.shadow.color}`
                                            : 'none',
                                        WebkitTextStroke: text.strokeWidth
                                            ? `${text.strokeWidth}px ${text.strokeColor}`
                                            : 'none',
                                    }}
                                >
                                    {text.text}
                                </div>
                            )
                        ))}

                        {/* Export Canvas (hidden) */}
                        <canvas
                            ref={exportCanvasRef}
                            width={canvasSize.width}
                            height={canvasSize.height}
                            className="hidden"
                        />
                    </div>
                </div>

                {/* Inspector Panel */}
                <div className="w-80 bg-slate-900 border-l border-slate-800 overflow-y-auto p-6 space-y-6">
                    {/* AGENCY DESIGNS - ALWAYS VISIBLE */}
                    <section className="space-y-4">
                        <h2 className="text-lg font-bold text-white flex items-center gap-2">
                            <IconSparkles className="w-5 h-5 text-teal-400" />
                            Designs de Agência
                        </h2>
                        <div className="grid grid-cols-2 gap-2">
                            {AGENCY_LAYOUTS.filter(l => l.aspectRatio === aspectRatio).map(layout => (
                                <button
                                    key={layout.id}
                                    onClick={() => applyAgencyLayout(layout)}
                                    className="p-3 bg-slate-800 rounded-xl hover:bg-slate-700 transition-all group flex flex-col items-center gap-2 border border-transparent hover:border-teal-500/50"
                                >
                                    <span className="text-2xl group-hover:scale-110 transition-transform">{layout.preview}</span>
                                    <span className="text-[10px] text-slate-400 font-medium text-center">{layout.name}</span>
                                </button>
                            ))}
                        </div>
                    </section>

                    {/* GLOBAL CONTROLS */}
                    <section className="pt-4 border-t border-slate-800 space-y-4">
                        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Fundo & Marca</h3>
                        <SliderInput
                            label="Escurecer Fundo (Overlay)"
                            value={backgroundOverlay}
                            onChange={setBackgroundOverlay}
                            min={0} max={90} unit="%"
                        />
                        {logo && (
                            <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg">
                                <span className="text-xs text-slate-400">Exibir Logotipo</span>
                                <button
                                    onClick={() => setShowLogo(!showLogo)}
                                    className={`w-10 h-6 rounded-full transition-colors relative ${showLogo ? 'bg-green-600' : 'bg-slate-700'}`}
                                >
                                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${showLogo ? 'left-5' : 'left-1'}`} />
                                </button>
                            </div>
                        )}
                    </section>

                    {/* TEXT PROPERTIES - ONLY WHEN SELECTED */}
                    {selectedText ? (
                        <section className="pt-4 border-t border-slate-800 space-y-6 animate-in fade-in slide-in-from-right-4">
                            <h2 className="text-lg font-bold text-white">Propriedades do Texto</h2>

                            {/* Text Content */}
                            <div>
                                <label className="text-xs font-medium text-slate-400">Texto</label>
                                <textarea
                                    value={selectedText.text}
                                    onChange={e => updateTextLayer(selectedText.id, { text: e.target.value })}
                                    className="w-full mt-1 px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white resize-none"
                                    rows={3}
                                />
                            </div>

                            {/* Font Family */}
                            <div>
                                <label className="text-xs font-medium text-slate-400">Fonte</label>
                                <select
                                    value={selectedText.fontFamily}
                                    onChange={e => updateTextLayer(selectedText.id, { fontFamily: e.target.value })}
                                    className="w-full mt-1 px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white"
                                >
                                    {Object.values(FONT_LIBRARY).flat().map(font => (
                                        <option key={font.name} value={font.name}>{font.name}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Font Size */}
                            <SliderInput
                                label="Tamanho"
                                value={selectedText.fontSize}
                                onChange={v => updateTextLayer(selectedText.id, { fontSize: v })}
                                min={12}
                                max={200}
                                unit="px"
                            />

                            {/* Font Weight */}
                            <SliderInput
                                label="Peso"
                                value={selectedText.fontWeight}
                                onChange={v => updateTextLayer(selectedText.id, { fontWeight: v })}
                                min={100}
                                max={900}
                                step={100}
                            />

                            {/* Color */}
                            <ColorPicker
                                label="Cor do Texto"
                                color={selectedText.color}
                                onChange={c => updateTextLayer(selectedText.id, { color: c })}
                            />

                            {/* Alignment */}
                            <div>
                                <label className="text-xs font-medium text-slate-400 block mb-2">Alinhamento</label>
                                <div className="flex gap-2">
                                    {(['left', 'center', 'right'] as const).map(align => (
                                        <button
                                            key={align}
                                            onClick={() => updateTextLayer(selectedText.id, { align })}
                                            className={`flex-1 p-2 rounded-lg ${selectedText.align === align ? 'bg-teal-600 text-white' : 'bg-slate-800 text-slate-400'}`}
                                        >
                                            {align === 'left' && <IconAlignLeft className="w-5 h-5 mx-auto" />}
                                            {align === 'center' && <IconAlignCenter className="w-5 h-5 mx-auto" />}
                                            {align === 'right' && <IconAlignRight className="w-5 h-5 mx-auto" />}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Stroke / Outline */}
                            <div className="space-y-3 p-3 bg-slate-800 rounded-lg border border-white/5">
                                <div className="flex items-center justify-between">
                                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Contorno (Outlining)</h4>
                                    <input
                                        type="checkbox"
                                        checked={!!selectedText.strokeWidth && selectedText.strokeWidth > 0}
                                        onChange={e => updateTextLayer(selectedText.id, { strokeWidth: e.target.checked ? 3 : 0, strokeColor: 'rgba(0,0,0,0.5)' })}
                                        className="w-4 h-4 rounded border-slate-600 text-teal-600"
                                    />
                                </div>
                                {(selectedText.strokeWidth || 0) > 0 && (
                                    <div className="grid grid-cols-2 gap-2 pt-1 animate-fade-in">
                                        <ColorPicker
                                            color={selectedText.strokeColor || 'rgba(0,0,0,1)'}
                                            onChange={c => updateTextLayer(selectedText.id, { strokeColor: c })}
                                        />
                                        <SliderInput
                                            label="Espessura"
                                            value={selectedText.strokeWidth || 0}
                                            onChange={v => updateTextLayer(selectedText.id, { strokeWidth: v })}
                                            min={0} max={20}
                                        />
                                    </div>
                                )}
                            </div>

                            {/* Background Highlight */}
                            <div className="space-y-3 p-3 bg-slate-800 rounded-lg border border-white/5">
                                <div className="flex items-center justify-between">
                                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Fundo / Destaque</h4>
                                    <input
                                        type="checkbox"
                                        checked={selectedText.backgroundColor !== 'rgba(0, 0, 0, 0)'}
                                        onChange={e => updateTextLayer(selectedText.id, { backgroundColor: e.target.checked ? 'rgba(0,0,0,0.6)' : 'rgba(0,0,0,0)', padding: e.target.checked ? 20 : 0, borderRadius: 8 })}
                                        className="w-4 h-4 rounded border-slate-600 text-teal-600"
                                    />
                                </div>
                                {selectedText.backgroundColor !== 'rgba(0, 0, 0, 0)' && (
                                    <div className="space-y-3 pt-1 animate-fade-in">
                                        <ColorPicker
                                            color={selectedText.backgroundColor}
                                            onChange={c => updateTextLayer(selectedText.id, { backgroundColor: c })}
                                        />
                                        <SliderInput
                                            label="Padding"
                                            value={selectedText.padding || 0}
                                            onChange={v => updateTextLayer(selectedText.id, { padding: v })}
                                            min={0} max={100}
                                        />
                                        <SliderInput
                                            label="Arredondamento"
                                            value={selectedText.borderRadius || 0}
                                            onChange={v => updateTextLayer(selectedText.id, { borderRadius: v })}
                                            min={0} max={50}
                                        />
                                    </div>
                                )}
                            </div>

                            {/* Actions */}
                            <div className="flex gap-2">
                                <button
                                    onClick={() => duplicateTextLayer(selectedText.id)}
                                    className="flex-1 px-3 py-2 rounded-lg bg-slate-800 text-white hover:bg-slate-700 flex items-center justify-center gap-2"
                                >
                                    <IconCopy className="w-4 h-4" />
                                    Duplicar
                                </button>
                                <button
                                    onClick={() => deleteTextLayer(selectedText.id)}
                                    className="flex-1 px-3 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 flex items-center justify-center gap-2"
                                >
                                    <IconTrash className="w-4 h-4" />
                                    Excluir
                                </button>
                            </div>
                        </section>
                    ) : (
                        <div className="pt-20 flex flex-col items-center justify-center text-center space-y-4 px-4">
                            <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center">
                                <IconPencil className="w-8 h-8 text-slate-600" />
                            </div>
                            <div>
                                <h3 className="text-white font-medium">Nenhum texto selecionado</h3>
                                <p className="text-xs text-slate-500 mt-1">Selecione um elemento no canvas para ajustar cores e fontes.</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Floating Add Button */}
            <button
                onClick={() => addTextLayer()}
                className="fixed bottom-8 right-8 w-14 h-14 rounded-full bg-gradient-to-r from-teal-600 to-teal-600 text-white shadow-lg hover:shadow-xl flex items-center justify-center transform active:scale-90 transition-transform"
                title="Adicionar Texto (T)"
            >
                <IconPlus className="w-6 h-6" />
            </button>

            {/* Preset Gallery Modal */}
            <PresetGallery
                isOpen={isPresetGalleryOpen}
                onClose={() => setIsPresetGalleryOpen(false)}
                onSelectPreset={applyPresetToText}
                selectedPresetId={selectedPresetId}
            />
        </div>
    );
};

export default TextEditor;
