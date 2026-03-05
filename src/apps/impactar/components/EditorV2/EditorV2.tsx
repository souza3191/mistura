import React, { useRef, useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useEditor } from './useEditor';
import { Canvas, CanvasRef } from './Canvas';
import { PresetPanel } from './PresetPanel';
import { LayerPanel } from './LayerPanel';
import { StylePanel } from './StylePanel';
import { MagicWizard } from './MagicWizard';
import { TextPreset, CompositionPreset, CANVAS_PRESETS } from './types';
import {
    Move,
    Type,
    Crop,
    Wand2,
    Eraser,
    Pipette,
    Settings,
    Check,
    SlidersHorizontal,
    Layers,
    Plus,
    Trash2,
    X,
    ChevronDown,
    ChevronUp,
    Layout,
    Image as ImageIcon,
    ArrowLeft,
    Undo2,
    Redo2,
    Download,
    ImagePlus,
    Maximize2,
    ZoomIn,
    ZoomOut,
} from 'lucide-react';
import './EditorV2.css';

interface EditorV2Props {
    imageUrl?: string | null;
    initialText?: string | null;
    onSave?: (dataUrl: string) => void;
    onCancel?: () => void;
    initialLogoUrl?: string | null;
    initialHandle?: string | null;
}

type EditorMode = 'none' | 'text' | 'crop' | 'magic' | 'colors';

export function EditorV2({
    imageUrl,
    initialText,
    onSave,
    onCancel,
    initialLogoUrl,
    initialHandle
}: EditorV2Props) {
    const canvasRef = useRef<CanvasRef>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [activeMode, setActiveMode] = useState<EditorMode>('none');
    const [showWizard, setShowWizard] = useState(false);
    const [wizardPrompt, setWizardPrompt] = useState<string>('');
    const [isInitialized, setIsInitialized] = useState(false);
    const [isPanning, setIsPanning] = useState(false);
    const [isPresetsOpen, setIsPresetsOpen] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState<string>('templates');
    const [isSaving, setIsSaving] = useState(false);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
    const lastMousePos = useRef({ x: 0, y: 0 });

    const {
        state,
        selectedLayer,
        addLayer,
        updateLayer,
        updateLayerStyle,
        deleteLayer,
        selectLayer,
        duplicateLayer,
        moveLayerUp,
        moveLayerDown,
        setBackgroundImage,
        undo,
        redo,
        setZoom,
        setPan,
        setCanvasSize,
        clearAll,
    } = useEditor();

    // Initialization logic
    useEffect(() => {
        if (!isInitialized) {
            if (imageUrl) setBackgroundImage(imageUrl);

            if (initialText) {
                setTimeout(() => {
                    const canvasW = state.canvasSize.width;
                    const canvasH = state.canvasSize.height;
                    const layerW = 800;
                    const layerH = 200;

                    addLayer({
                        id: 'initial-text-layer',
                        text: initialText,
                        preview: initialText.slice(0, 20),
                        category: 'social',
                        name: 'Texto Inicial',
                        x: (canvasW - layerW) / 2,
                        y: (canvasH - layerH) / 2,
                        width: layerW,
                        height: layerH,
                        style: {
                            fontSize: 72,
                            fontWeight: 900,
                            color: '#FFFFFF',
                            fontFamily: 'Inter, sans-serif',
                            textShadow: { enabled: true, x: 4, y: 4, blur: 0, color: '#730bda' },
                            textAlign: 'center',
                            textTransform: 'uppercase',
                            lineHeight: 1,
                            letterSpacing: -2,
                            rotation: 0,
                            opacity: 1,
                            // Garante que a camada seja visível e editável
                            backgroundOpacity: 1,
                            backgroundColor: 'transparent'
                        },
                        tags: []
                    } as any);

                    // Deixa a camada selecionada logo de cara
                    setTimeout(() => selectLayer('initial-text-layer'), 100);
                }, 500);
            }
            setIsInitialized(true);
        }
    }, [isInitialized, imageUrl, initialText, setBackgroundImage, addLayer, state.canvasSize, selectLayer]);

    // Fit to Screen logic
    const fitToScreen = useCallback(() => {
        if (!containerRef.current) return;
        const { width: containerWidth, height: containerHeight } = containerRef.current.getBoundingClientRect();
        const { width: canvasWidth, height: canvasHeight } = state.canvasSize;
        const padding = 64;
        const availableWidth = containerWidth - padding;
        const availableHeight = containerHeight - padding;

        if (availableWidth <= 0 || availableHeight <= 0) return;

        const scaleX = availableWidth / canvasWidth;
        const scaleY = availableHeight / canvasHeight;
        setZoom(Math.min(scaleX, scaleY) * 0.9);
        setPan({ x: 0, y: 0 });
    }, [state.canvasSize, setZoom, setPan]);

    useEffect(() => {
        if (isInitialized) setTimeout(fitToScreen, 100);
    }, [isInitialized, fitToScreen]);

    useEffect(() => {
        const handleResize = () => fitToScreen();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [fitToScreen]);

    // Refit when presets panel toggles
    useEffect(() => {
        if (isInitialized) {
            const timer = setTimeout(fitToScreen, 300); // Wait for transition
            return () => clearTimeout(timer);
        }
    }, [isPresetsOpen, isInitialized, fitToScreen]);

    // Zoom & Pan Interactions logic
    const zoomRef = useRef(state.zoom);
    useEffect(() => { zoomRef.current = state.zoom; }, [state.zoom]);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const onWheel = (e: WheelEvent) => {
            // Prevent browser zoom and scroll in all cases
            if (e.ctrlKey) e.preventDefault();
            e.preventDefault();
            e.stopPropagation();

            const delta = -e.deltaY * 0.001;
            const newZoom = Math.max(0.1, Math.min(3, zoomRef.current + delta));
            setZoom(newZoom);
        };

        container.addEventListener('wheel', onWheel, { passive: false });
        return () => container.removeEventListener('wheel', onWheel);
    }, [setZoom]);

    const handleMouseDown = (e: React.MouseEvent) => {
        if (e.button === 1 || (e.button === 0 && e.getModifierState('Space')) || activeMode === 'none') {
            e.preventDefault();
            setIsPanning(true);
            lastMousePos.current = { x: e.clientX, y: e.clientY };
        }
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (isPanning) {
            const deltaX = e.clientX - lastMousePos.current.x;
            const deltaY = e.clientY - lastMousePos.current.y;
            setPan({ x: state.pan.x + deltaX, y: state.pan.y + deltaY });
            lastMousePos.current = { x: e.clientX, y: e.clientY };
        }
    };

    const handleMouseUp = () => setIsPanning(false);

    // Keyboard Shortcuts logic
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;
            if (e.key === 'Delete' || e.key === 'Backspace') if (state.selectedLayerId) deleteLayer(state.selectedLayerId);
            if ((e.ctrlKey || e.metaKey) && e.key === 'd') { e.preventDefault(); if (state.selectedLayerId) duplicateLayer(state.selectedLayerId); }
            if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); }
            if ((e.ctrlKey || e.metaKey) && e.key === 'y') { e.preventDefault(); redo(); }
            if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); handleSave(); }
            if (e.key === 'v') setActiveMode('none');
            if (e.key === 't') setActiveMode('text');
            if (e.key === 'Escape') setActiveMode('none');
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [state.selectedLayerId, deleteLayer, duplicateLayer, undo, redo]);

    const handleSave = async () => {
        if (!canvasRef.current) {
            console.error('❌ [EditorV2] canvasRef.current is null');
            alert("Erro interno: O canvas não foi carregado corretamente.");
            return;
        }

        if (isSaving) return;

        console.log('🚀 [EditorV2] handleSave initiated');
        setIsSaving(true);

        try {
            // Explicitly call exportImage from CanvasRef
            const dataUrl = await canvasRef.current.exportImage();
            console.log('✅ [EditorV2] export successful, dataUrl length:', dataUrl?.length);

            if (dataUrl && onSave) {
                onSave(dataUrl);
                setToast({ message: "Edição salva com sucesso!", type: 'success' });
                setTimeout(() => setToast(null), 3000);
            } else if (!dataUrl) {
                console.error('❌ [EditorV2] dataUrl is empty');
                setToast({ message: "Erro ao exportar imagem.", type: 'error' });
                setTimeout(() => setToast(null), 5000);
            }
        } catch (error) {
            console.error('❌ [EditorV2] Failed to export canvas:', error);
            setToast({ message: "Ocorreu um erro ao salvar.", type: 'error' });
            setTimeout(() => setToast(null), 5000);
        } finally {
            setIsSaving(false);
        }
    };

    const toggleMode = (mode: EditorMode) => setActiveMode(prev => prev === mode ? 'none' : mode);

    const handleMagicClick = () => {
        // Collect text from all visible layers to use as prompt
        const currentText = state.layers
            .filter(l => l.visible && l.text.trim())
            .map(l => l.text)
            .join(' ');

        setWizardPrompt(currentText);
        setShowWizard(true);
    };

    const handleEyedropper = async () => {
        if (!state.selectedLayerId) return;

        if (!('EyeDropper' in window)) {
            alert('Seu navegador não suporta a ferramenta de conta-gotas.');
            return;
        }

        try {
            // @ts-ignore
            const eyeDropper = new window.EyeDropper();
            const result = await eyeDropper.open();
            updateLayerStyle(state.selectedLayerId, { color: result.sRGBHex });
        } catch (e) {
            console.log('Eyedropper cancelled', e);
        }
    };

    // Handle image upload for background
    const bgFileRef = useRef<HTMLInputElement>(null);
    const handleBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (ev) => setBackgroundImage(ev.target?.result as string);
            reader.readAsDataURL(file);
        }
    };

    const handleExport = async () => {
        if (!canvasRef.current) return;
        const dataUrl = await canvasRef.current.exportImage();
        if (dataUrl) {
            const link = document.createElement('a');
            link.download = 'impactar-export.png';
            link.href = dataUrl;
            link.click();
        }
    };

    return createPortal(
        <div
            className="editor-pro-container bg-[#0a0a0a] text-slate-100 fixed inset-0 flex flex-col overflow-hidden"
            style={{ zIndex: '2147483647', pointerEvents: 'auto', backgroundColor: '#0a0a0a' }}
        >
            {/* Top Navigation Bar */}
            <header
                className="flex items-center justify-between h-14 border-b border-border-dark px-3 shrink-0 relative"
                style={{ backgroundColor: '#111111', zIndex: 100 }}
            >
                {/* Left: Back + Logo */}
                <div className="flex items-center gap-3">
                    <button
                        onClick={onCancel}
                        className="flex items-center justify-center w-8 h-8 rounded-full hover:bg-surface-dark text-slate-400 hover:text-white transition-all border border-transparent hover:border-border-dark"
                        title="Voltar sem salvar (Esc)"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div className="flex items-center gap-2 text-primary">
                        <ImageIcon className="w-4 h-4" strokeWidth={2.5} />
                        <h1 className="text-white text-sm font-bold leading-tight tracking-tight hidden sm:block">Studio</h1>
                    </div>

                    {/* Divider */}
                    <div className="h-6 w-px bg-border-dark mx-1" />

                    {/* Action group: Undo / Redo */}
                    <div className="flex items-center gap-0.5">
                        <button
                            onClick={undo}
                            className="w-8 h-8 flex items-center justify-center rounded hover:bg-surface-dark text-slate-400 hover:text-white transition-all disabled:opacity-30"
                            title="Desfazer (Ctrl+Z)"
                        >
                            <Undo2 className="w-4 h-4" />
                        </button>
                        <button
                            onClick={redo}
                            className="w-8 h-8 flex items-center justify-center rounded hover:bg-surface-dark text-slate-400 hover:text-white transition-all disabled:opacity-30"
                            title="Refazer (Ctrl+Y)"
                        >
                            <Redo2 className="w-4 h-4" />
                        </button>
                    </div>

                    {/* Divider */}
                    <div className="h-6 w-px bg-border-dark mx-1" />

                    {/* Upload background */}
                    <button
                        onClick={() => bgFileRef.current?.click()}
                        className="w-8 h-8 flex items-center justify-center rounded hover:bg-surface-dark text-slate-400 hover:text-white transition-all"
                        title="Trocar imagem de fundo"
                    >
                        <ImagePlus className="w-4 h-4" />
                    </button>
                    <input ref={bgFileRef} type="file" accept="image/*" onChange={handleBgUpload} className="hidden" />

                    {/* Fit to screen */}
                    <button
                        onClick={fitToScreen}
                        className="w-8 h-8 flex items-center justify-center rounded hover:bg-surface-dark text-slate-400 hover:text-white transition-all"
                        title="Centralizar canvas (F)"
                    >
                        <Maximize2 className="w-4 h-4" />
                    </button>

                    {/* Export PNG */}
                    <button
                        onClick={handleExport}
                        className="hidden sm:flex w-8 h-8 items-center justify-center rounded hover:bg-surface-dark text-slate-400 hover:text-white transition-all"
                        title="Exportar PNG"
                    >
                        <Download className="w-4 h-4" />
                    </button>

                    {/* Magic AI */}
                    <button
                        onClick={handleMagicClick}
                        className="hidden md:flex items-center gap-1.5 h-7 px-3 bg-primary/10 hover:bg-primary/20 text-primary rounded-md text-xs font-medium transition-all border border-primary/20"
                        title="Magic AI — gerar layout automático"
                    >
                        <Wand2 className="w-3.5 h-3.5" />
                        <span>Magic AI</span>
                    </button>
                </div>

                {/* Right: Zoom + Save */}
                <div className="flex items-center gap-2">
                    {/* Zoom controls */}
                    <div className="flex items-center bg-surface-dark rounded-lg border border-border-dark overflow-hidden">
                        <button
                            onClick={() => setZoom(Math.max(0.1, state.zoom - 0.1))}
                            className="w-7 h-7 flex items-center justify-center hover:bg-white/5 text-slate-400 hover:text-white transition-all"
                            title="Diminuir zoom"
                        >
                            <ZoomOut className="w-3.5 h-3.5" />
                        </button>
                        <input
                            type="number"
                            value={Math.round(state.zoom * 100)}
                            onChange={(e) => setZoom(Number(e.target.value) / 100)}
                            className="bg-transparent border-none text-xs text-slate-200 font-medium w-10 p-0 text-center focus:ring-0"
                            title="Zoom (10–300%)"
                        />
                        <span className="text-xs text-slate-500 pr-1">%</span>
                        <button
                            onClick={() => setZoom(Math.min(3, state.zoom + 0.1))}
                            className="w-7 h-7 flex items-center justify-center hover:bg-white/5 text-slate-400 hover:text-white transition-all"
                            title="Aumentar zoom"
                        >
                            <ZoomIn className="w-3.5 h-3.5" />
                        </button>
                    </div>

                    {/* Save */}
                    <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="flex items-center gap-2 h-9 px-4 bg-primary hover:bg-primary/90 text-white text-sm font-bold rounded-lg transition-all shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Salvar e Voltar (Ctrl+S)"
                    >
                        {isSaving ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                <span>Salvando...</span>
                            </>
                        ) : (
                            <>
                                <Check className="w-4 h-4" />
                                <span>Salvar</span>
                            </>
                        )}
                    </button>
                </div>
            </header>

            <div className="flex flex-1 overflow-hidden">
                {/* Left Sidebar: Toolbar */}
                <aside className="w-16 border-r border-border-dark bg-background-dark flex flex-col items-center py-4 gap-4 z-40 shrink-0">
                    <button className="w-10 h-10 flex items-center justify-center rounded-lg bg-primary/20 text-primary transition-all group relative" title="Mover">
                        <Move className="w-5 h-5" />
                        <div className="absolute left-14 bg-surface-dark border border-border-dark text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">Mover (V)</div>
                    </button>
                    <button
                        onClick={() => addLayer()}
                        className="w-10 h-10 flex items-center justify-center rounded-lg text-slate-400 hover:bg-surface-dark hover:text-white transition-all group relative"
                        title="Texto"
                    >
                        <Type className="w-5 h-5" />
                        <div className="absolute left-14 bg-surface-dark border border-border-dark text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">Texto (T)</div>
                    </button>
                    <button
                        onClick={() => toggleMode('crop')}
                        className={`w-10 h-10 flex items-center justify-center rounded-lg transition-all group relative ${activeMode === 'crop' ? 'bg-primary/20 text-primary' : 'text-slate-400 hover:bg-surface-dark hover:text-white'}`}
                        title="Cortar"
                    >
                        <Crop className="w-5 h-5" />
                        <div className="absolute left-14 bg-surface-dark border border-border-dark text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">Cortar (C)</div>
                    </button>
                    <button
                        onClick={() => {
                            setSelectedCategory('templates');
                            setIsPresetsOpen(true);
                        }}
                        className={`w-10 h-10 flex items-center justify-center rounded-lg transition-all group relative ${isPresetsOpen && selectedCategory === 'templates' ? 'bg-primary/20 text-primary' : 'text-slate-400 hover:bg-surface-dark hover:text-white'}`}
                        title="Templates"
                    >
                        <Layout className="w-5 h-5" />
                        <div className="absolute left-14 bg-surface-dark border border-border-dark text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">Templates (L)</div>
                    </button>
                    <button
                        onClick={handleMagicClick}
                        className="w-10 h-10 flex items-center justify-center rounded-lg text-slate-400 hover:bg-surface-dark hover:text-white transition-all group relative"
                        title="Magic AI"
                    >
                        <Wand2 className="w-5 h-5" />
                        <div className="absolute left-14 bg-surface-dark border border-border-dark text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">Magic AI (A)</div>
                    </button>
                    <button
                        onClick={() => state.selectedLayerId && deleteLayer(state.selectedLayerId)}
                        className="w-10 h-10 flex items-center justify-center rounded-lg text-slate-400 hover:bg-surface-dark hover:text-white transition-all group relative"
                        title="Borracha"
                    >
                        <Eraser className="w-5 h-5" />
                        <div className="absolute left-14 bg-surface-dark border border-border-dark text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">Borracha (E)</div>
                    </button>
                    <button
                        onClick={handleEyedropper}
                        className="w-10 h-10 flex items-center justify-center rounded-lg text-slate-400 hover:bg-surface-dark hover:text-white transition-all group relative"
                        title="Conta-gotas"
                    >
                        <Pipette className="w-5 h-5" />
                        <div className="absolute left-14 bg-surface-dark border border-border-dark text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">Conta-gotas (I)</div>
                    </button>
                    <div className="mt-auto border-t border-border-dark pt-4 flex flex-col gap-4">
                        <button className="w-10 h-10 flex items-center justify-center rounded-lg text-slate-500 hover:text-white transition-all">
                            <Settings className="w-5 h-5" />
                        </button>
                    </div>
                </aside>

                {/* Center Canvas */}
                <main className="flex-1 bg-background-dark flex flex-col overflow-hidden relative">
                    <div
                        className="flex-1 flex items-center justify-center p-8 canvas-checkerboard relative overflow-hidden"
                        ref={containerRef}
                        onMouseDown={handleMouseDown}
                        onMouseMove={handleMouseMove}
                        onMouseUp={handleMouseUp}
                        onMouseLeave={handleMouseUp}
                    >
                        {/* Canvas Container */}
                        <div
                            className="relative max-w-4xl shadow-2xl shadow-black overflow-hidden ring-1 ring-border-dark duration-200"
                            style={{
                                transform: `translate(${state.pan.x}px, ${state.pan.y}px) scale(${state.zoom})`,
                                transition: isPanning ? 'none' : 'transform 0.1s ease-out',
                                transformOrigin: 'center'
                            }}
                        >
                            <Canvas
                                ref={canvasRef}
                                layers={state.layers}
                                selectedLayerId={state.selectedLayerId}
                                backgroundImage={state.backgroundImage}
                                canvasSize={state.canvasSize}
                                onSelectLayer={selectLayer}
                                onUpdateLayer={updateLayer}
                                layoutKey="neon-nights"
                            />
                        </div>
                    </div>

                    {/* Bottom Bar: Presets */}
                    <div className={`${isPresetsOpen ? 'h-64' : 'h-10'} border-t border-border-dark bg-[#0a0a0a]/95 backdrop-blur-xl flex flex-col shrink-0 z-30 transition-all duration-500 cubic-bezier(0.4, 0, 0.2, 1) relative`}>
                        <button
                            onClick={() => setIsPresetsOpen(!isPresetsOpen)}
                            className="absolute left-1/2 -top-3 -translate-x-1/2 bg-surface-dark border border-border-dark rounded-full p-1 text-slate-400 hover:text-white hover:border-primary transition-all z-50 shadow-sm"
                            title={isPresetsOpen ? "Recolher Painel" : "Expandir Painel"}
                        >
                            {isPresetsOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
                        </button>

                        <div className={`flex flex-col gap-3 p-4 h-full ${isPresetsOpen ? 'opacity-100' : 'opacity-0 invisible'} transition-all duration-200`}>
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Presets Rápidos</span>
                                <button className="text-xs text-primary hover:underline font-medium">Ver todos</button>
                            </div>
                            <div className="flex-1 overflow-hidden">
                                <PresetPanel
                                    selectedCategory={selectedCategory}
                                    onCategoryChange={setSelectedCategory}
                                    onAddPreset={(p) => {
                                        let currentMainText = initialText || '';
                                        if (state.selectedLayerId) {
                                            const selected = state.layers.find(l => l.id === state.selectedLayerId);
                                            if (selected) currentMainText = selected.text;
                                        } else if (state.layers.length > 0) {
                                            const main = state.layers.find(l => l.id === 'initial-text-layer') || state.layers[0];
                                            if (main) currentMainText = main.text;
                                        }

                                        if ('layers' in p) {
                                            // Handle CompositionPreset
                                            clearAll();
                                            p.layers.forEach((l, idx) => {
                                                setTimeout(() => {
                                                    addLayer({
                                                        text: (idx === 0 && currentMainText) ? currentMainText : l.text,
                                                        style: l.style,
                                                        x: l.relativeX * state.canvasSize.width,
                                                        y: l.relativeY * state.canvasSize.height,
                                                    } as any);
                                                }, idx * 50 + 50);
                                            });
                                        } else {
                                            // Handle TextPreset
                                            if (state.selectedLayerId) {
                                                updateLayerStyle(state.selectedLayerId, p.style);
                                            } else {
                                                const target = state.layers.find(l => l.id === 'initial-text-layer') || state.layers[0];
                                                if (target) {
                                                    updateLayerStyle(target.id, p.style);
                                                } else {
                                                    addLayer({
                                                        text: currentMainText || p.text,
                                                        style: p.style,
                                                    } as any);
                                                }
                                            }
                                        }
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                </main>

                {/* Right Sidebar: Properties & Layers */}
                <aside className="w-80 border-l border-border-dark bg-background-dark flex flex-col h-full z-40 shrink-0">
                    {/* Properties Panel */}
                    <div className="flex-1 overflow-hidden flex flex-col">
                        {/* Mode-based header */}
                        <div className="px-4 py-2.5 border-b border-border-dark shrink-0 flex items-center gap-2">
                            {activeMode === 'crop' ? (
                                <Crop className="text-primary w-3.5 h-3.5" />
                            ) : (
                                <SlidersHorizontal className="text-primary w-3.5 h-3.5" />
                            )}
                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                                {activeMode === 'crop' ? 'Formato da Tela' : 'Propriedades'}
                            </h3>
                        </div>

                        {/* Content area */}
                        {activeMode === 'crop' ? (
                            <div className="overflow-y-auto custom-scrollbar p-3 grid gap-2">
                                {CANVAS_PRESETS.map((preset) => (
                                    <button
                                        key={preset.name}
                                        onClick={() => {
                                            setCanvasSize(preset);
                                            setTimeout(fitToScreen, 100);
                                        }}
                                        className={`w-full flex items-center justify-between p-3 rounded-lg text-xs font-medium border transition-all ${state.canvasSize.name === preset.name
                                            ? 'bg-primary/20 border-primary text-white'
                                            : 'bg-surface-dark border-border-dark text-slate-400 hover:border-primary/50 hover:text-white'
                                            }`}
                                    >
                                        <span>{preset.name}</span>
                                        <span className="opacity-50 font-mono text-[10px]">{preset.width}x{preset.height}</span>
                                    </button>
                                ))}
                            </div>
                        ) : selectedLayer ? (
                            <StylePanel
                                layer={selectedLayer}
                                onUpdateStyle={(updates) => updateLayerStyle(selectedLayer.id, updates)}
                                onUpdateLayer={(updates) => updateLayer(selectedLayer.id, updates)}
                            />
                        ) : (
                            <div className="overflow-y-auto custom-scrollbar p-4">
                                <div className="flex flex-col items-center gap-4 mt-8 px-2">
                                    <div className="w-14 h-14 rounded-2xl bg-surface-dark border border-border-dark flex items-center justify-center">
                                        <SlidersHorizontal className="w-6 h-6 text-slate-600" />
                                    </div>
                                    <div className="text-center">
                                        <p className="text-slate-400 text-sm font-medium">Nenhuma camada selecionada</p>
                                        <p className="text-slate-600 text-xs mt-1">Adicione um texto ou escolha um preset para começar</p>
                                    </div>
                                    <div className="flex flex-col gap-2 w-full">
                                        <button
                                            onClick={() => addLayer()}
                                            className="w-full flex items-center gap-2 h-9 px-3 bg-primary/10 hover:bg-primary/20 border border-primary/30 text-primary rounded-lg text-xs font-medium transition-all"
                                        >
                                            <Type className="w-4 h-4" />
                                            Adicionar Texto
                                        </button>
                                        <button
                                            onClick={() => { setSelectedCategory('templates'); setIsPresetsOpen(true); }}
                                            className="w-full flex items-center gap-2 h-9 px-3 bg-surface-dark hover:bg-white/5 border border-border-dark text-slate-400 hover:text-white rounded-lg text-xs font-medium transition-all"
                                        >
                                            <Layout className="w-4 h-4" />
                                            Usar Preset
                                        </button>
                                        <button
                                            onClick={handleMagicClick}
                                            className="w-full flex items-center gap-2 h-9 px-3 bg-surface-dark hover:bg-white/5 border border-border-dark text-slate-400 hover:text-white rounded-lg text-xs font-medium transition-all"
                                        >
                                            <Wand2 className="w-4 h-4" />
                                            Gerar com Magic AI
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Layers Panel */}
                    <div className="h-48 border-t border-border-dark flex flex-col bg-background-dark shrink-0">
                        <div className="p-3 border-b border-border-dark flex items-center justify-between">
                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <Layers className="text-sm w-4 h-4" />
                                Camadas
                            </h3>
                            <div className="flex gap-2">
                                <button className="text-slate-500 hover:text-white" title="Adicionar"><Plus className="w-5 h-5" /></button>
                                <button
                                    onClick={() => state.selectedLayerId && deleteLayer(state.selectedLayerId)}
                                    className="text-slate-500 hover:text-white"
                                    title="Deletar"
                                >
                                    <Trash2 className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                        <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
                            <LayerPanel
                                layers={state.layers}
                                selectedLayerId={state.selectedLayerId}
                                onSelectLayer={selectLayer}
                                onDeleteLayer={deleteLayer}
                                onDuplicateLayer={duplicateLayer}
                                onToggleVisibility={(id, visible) => updateLayer(id, { visible })}
                                onToggleLock={(id, locked) => updateLayer(id, { locked })}
                                onMoveUp={moveLayerUp}
                                onMoveDown={moveLayerDown}
                            />
                        </div>
                    </div>
                </aside>
            </div>

            <MagicWizard
                isOpen={showWizard}
                onClose={() => setShowWizard(false)}
                initialPrompt={wizardPrompt}
                onCreate={(layers, backgroundUrl) => {
                    if (backgroundUrl) setBackgroundImage(backgroundUrl);
                    layers.forEach((layer, index) => {
                        setTimeout(() => {
                            addLayer({ ...layer, id: layer.id } as any);
                        }, index * 100);
                    });
                }}
            />

            {/* Toast Notification */}
            {toast && (
                <div className={`fixed bottom-24 left-1/2 -translate-x-1/2 px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom-5 duration-300 z-[9999] border ${toast.type === 'success' ? 'bg-emerald-500/90 border-emerald-400 text-white' : 'bg-red-500/90 border-red-400 text-white'
                    }`}>
                    {toast.type === 'success' ? <Check className="w-5 h-5" /> : <X className="w-5 h-5" />}
                    <span className="font-bold text-sm tracking-wide">{toast.message}</span>
                </div>
            )}
        </div>,
        document.body
    );
}
