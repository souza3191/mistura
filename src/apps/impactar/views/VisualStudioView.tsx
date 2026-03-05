import React, { useState, useEffect, useRef, useCallback, CSSProperties, MouseEvent } from 'react';
import { TextOverlay, ImageFilter, TextShadow } from '../types';
import {
    IconDownload, IconPlus, IconTrash, IconSparkles, IconArrowUturnLeft, IconArrowUturnRight,
    IconPencil, IconPalette, IconAdjustmentsHorizontal, IconLetterSpacing, IconLineHeight, IconShadow, IconArrowPath,
    IconAlignLeft, IconAlignCenter, IconAlignRight
} from '../components/Icon';
import { generateTextStyles } from '../services/apiService';
import { generateId } from '../utils/uuidUtils';

// --- STATE & TYPES ---
interface VisualStudioViewProps {
    imageUrl: string | null;
    onFinish: () => void;
}

type StudioState = {
    overlays: TextOverlay[];
    filters: ImageFilter;
};
type InteractionMode = 'move' | 'resize-br' | 'resize-bl' | 'resize-tr' | 'resize-tl' | 'rotate' | 'idle';

const fonts = ['Sora', 'Montserrat', 'Lato', 'Playfair Display'];

// --- HELPERS ---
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

const radiansToDegrees = (rad: number) => (rad * 180) / Math.PI;
const degreesToRadians = (deg: number) => (deg * Math.PI) / 180;

// --- DRAGGABLE COMPONENT ---
interface DraggableTextProps {
    overlay: TextOverlay;
    isSelected: boolean;
    onSelect: (id: string) => void;
    onUpdate: (id: string, newProps: Partial<TextOverlay>) => void;
    canvasScale: number;
}

const DraggableText: React.FC<DraggableTextProps> = ({ overlay, isSelected, onSelect, onUpdate, canvasScale }) => {
    const ref = useRef<HTMLDivElement>(null);
    const interaction = useRef<{
        mode: InteractionMode;
        startX: number;
        startY: number;
        originalOverlay: TextOverlay;
        elementRect: DOMRect;
    } | null>(null);

    const handleMouseDown = (e: MouseEvent<HTMLDivElement>, mode: InteractionMode) => {
        e.preventDefault();
        e.stopPropagation();
        onSelect(overlay.id);

        if (ref.current) {
            interaction.current = {
                mode,
                startX: e.clientX,
                startY: e.clientY,
                originalOverlay: { ...overlay },
                elementRect: ref.current.getBoundingClientRect(),
            };
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
        }
    };

    const handleMouseMove = useCallback((e: globalThis.MouseEvent) => {
        if (!interaction.current) return;
        const { mode, startX, startY, originalOverlay } = interaction.current;

        const dx = (e.clientX - startX) / canvasScale;
        const dy = (e.clientY - startY) / canvasScale;

        let newProps: Partial<TextOverlay> = {};

        if (mode === 'move') {
            newProps = { x: originalOverlay.x + dx, y: originalOverlay.y + dy };
        } else if (mode === 'rotate') {
            const centerX = originalOverlay.x + originalOverlay.width / 2;
            const centerY = originalOverlay.y + originalOverlay.height / 2;
            const startAngle = Math.atan2(startY - (interaction.current?.elementRect.top ?? 0) - (originalOverlay.height / 2 * canvasScale), startX - (interaction.current?.elementRect.left ?? 0) - (originalOverlay.width / 2 * canvasScale));
            const currentAngle = Math.atan2(e.clientY - (interaction.current?.elementRect.top ?? 0) - (originalOverlay.height / 2 * canvasScale), e.clientX - (interaction.current?.elementRect.left ?? 0) - (originalOverlay.width / 2 * canvasScale));
            const angleDiff = currentAngle - startAngle;
            newProps.rotation = originalOverlay.rotation + radiansToDegrees(angleDiff);

        } else if (mode.startsWith('resize')) {
            const rad = degreesToRadians(originalOverlay.rotation);
            const cos = Math.cos(rad);
            const sin = Math.sin(rad);

            // Rotate mouse delta into the element's coordinate system
            const rotatedDx = dx * cos + dy * sin;
            const rotatedDy = -dx * sin + dy * cos;

            let newWidth = originalOverlay.width;
            let newHeight = originalOverlay.height;
            let dxPos = 0;
            let dyPos = 0;

            if (mode.includes('r')) { newWidth = originalOverlay.width + rotatedDx; }
            if (mode.includes('l')) { newWidth = originalOverlay.width - rotatedDx; dxPos = rotatedDx; }
            if (mode.includes('b')) { newHeight = originalOverlay.height + rotatedDy; }
            if (mode.includes('t')) { newHeight = originalOverlay.height - rotatedDy; dyPos = rotatedDy; }

            // Prevent negative dimensions
            if (newWidth < 20) newWidth = 20;
            if (newHeight < 20) newHeight = 20;

            // Adjust position based on which corner is being dragged
            const xShift = dxPos * cos - dyPos * sin;
            const yShift = dxPos * sin + dyPos * cos;

            newProps = { width: newWidth, height: newHeight, x: originalOverlay.x + xShift, y: originalOverlay.y + yShift };
        }

        if (Object.keys(newProps).length > 0) {
            onUpdate(overlay.id, newProps);
        }

    }, [canvasScale, onUpdate, overlay.id]);

    const handleMouseUp = useCallback(() => {
        interaction.current = null;
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
    }, [handleMouseMove]);

    useEffect(() => {
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [handleMouseMove, handleMouseUp]);


    const style: CSSProperties = {
        position: 'absolute',
        left: overlay.x,
        top: overlay.y,
        width: overlay.width,
        height: overlay.height,
        transform: `rotate(${overlay.rotation}deg)`,
        cursor: 'move',
        border: isSelected ? '2px solid #38bdf8' : '2px solid transparent',
        transition: 'border-color 0.2s',
    };

    const textStyle: CSSProperties = {
        width: '100%',
        height: '100%',
        fontFamily: overlay.fontFamily,
        fontSize: overlay.fontSize,
        fontWeight: overlay.fontWeight,
        color: overlay.color,
        backgroundColor: overlay.backgroundColor,
        padding: overlay.padding,
        lineHeight: overlay.lineHeight,
        letterSpacing: overlay.letterSpacing,
        textAlign: overlay.align,
        textShadow: overlay.shadow ? `${overlay.shadow.offsetX}px ${overlay.shadow.offsetY}px ${overlay.shadow.blur}px ${overlay.shadow.color}` : 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: overlay.align,
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
    };

    const handleStyle: CSSProperties = { position: 'absolute', width: 10, height: 10, border: '1px solid white', backgroundColor: '#38bdf8', borderRadius: '50%' };

    return (
        <div ref={ref} style={style} onMouseDown={e => handleMouseDown(e, 'move')}>
            <div style={textStyle}>{overlay.text}</div>
            {isSelected && <>
                <div onMouseDown={e => handleMouseDown(e, 'resize-tl')} style={{ ...handleStyle, top: -5, left: -5, cursor: 'nwse-resize' }}></div>
                <div onMouseDown={e => handleMouseDown(e, 'resize-tr')} style={{ ...handleStyle, top: -5, right: -5, cursor: 'nesw-resize' }}></div>
                <div onMouseDown={e => handleMouseDown(e, 'resize-bl')} style={{ ...handleStyle, bottom: -5, left: -5, cursor: 'nesw-resize' }}></div>
                <div onMouseDown={e => handleMouseDown(e, 'resize-br')} style={{ ...handleStyle, bottom: -5, right: -5, cursor: 'nwse-resize' }}></div>
                <div onMouseDown={e => handleMouseDown(e, 'rotate')} style={{ ...handleStyle, top: -20, left: '50%', transform: 'translateX(-50%)', cursor: 'grab', width: 12, height: 12 }}></div>
            </>}
        </div>
    );
};


// --- CHILD COMPONENTS ---
const InspectorTabButton: React.FC<{ Icon: React.FC<any>, label: string, isActive: boolean, onClick: () => void }> = ({ Icon, label, isActive, onClick }) => (
    <button onClick={onClick} className={`flex-1 flex flex-col items-center justify-center gap-1 p-2 border-b-2 text-xs transition-colors ${isActive ? 'border-sky-400 text-sky-300' : 'border-transparent text-slate-400 hover:text-white'}`}>
        <Icon className="w-5 h-5" />
        {label}
    </button>
);

const NumberInput: React.FC<{ label: string, value: number, onChange: (val: number) => void, step?: number, min?: number, max?: number, unit?: string, onCommit?: () => void }> = ({ label, value, onChange, onCommit, ...props }) => (
    <div className="flex items-center">
        <label className="text-xs text-slate-400 w-24">{label}</label>
        <input type="number" value={value} onChange={e => onChange(parseFloat(e.target.value) || 0)} onBlur={onCommit} {...props} className="w-full bg-slate-700 border border-slate-600 rounded-md p-1 text-xs text-center text-white focus:ring-1 focus:ring-blue-500" />
    </div>
);

const RangeInput: React.FC<{ label: string, value: number, onChange: (val: number) => void, onCommit?: () => void, min: number, max: number, step?: number }> = ({ label, value, onChange, onCommit, ...props }) => (
    <div>
        <label className="text-xs text-slate-400 flex justify-between"><span>{label}</span><span>{value}</span></label>
        <input type="range" value={value} onChange={e => onChange(parseFloat(e.target.value))} onMouseUp={onCommit} onTouchEnd={onCommit} {...props} className="w-full" />
    </div>
);

const ColorInput: React.FC<{ label: string, color: string, onColorChange: (color: string) => void }> = ({ label, color, onColorChange }) => {
    const { hex, alpha } = fromRgbaString(color);
    return (
        <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-400">{label}</label>
            <div className="flex items-center gap-2">
                <input type="color" value={hex} onChange={e => onColorChange(toRgbaString(e.target.value, alpha))} className="w-8 h-8 p-0 bg-transparent border-none cursor-pointer rounded-md overflow-hidden [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:border-none" />
                <input type="range" min="0" max="1" step="0.05" value={alpha} onChange={e => onColorChange(toRgbaString(hex, parseFloat(e.target.value)))} className="w-full" />
            </div>
        </div>
    );
};

// --- MAIN VIEW ---
const VisualStudioView: React.FC<VisualStudioViewProps> = ({ imageUrl, onFinish }) => {
    const imageRef = useRef<HTMLImageElement>(null);
    const canvasContainerRef = useRef<HTMLDivElement>(null);

    const [history, setHistory] = useState<StudioState[]>([]);
    const [historyIndex, setHistoryIndex] = useState(-1);
    const [selectedTextId, setSelectedTextId] = useState<string | null>(null);
    const [canvasSize, setCanvasSize] = useState({ width: 512, height: 512, scale: 1 });
    const [activeInspectorTab, setActiveInspectorTab] = useState<'style' | 'ai'>('style');
    const [aiStyles, setAiStyles] = useState<Partial<TextOverlay>[]>([]);
    const [isGeneratingStyles, setIsGeneratingStyles] = useState(false);

    const currentState = history[historyIndex];
    const overlays = currentState?.overlays || [];
    const filters = currentState?.filters || { brightness: 100, contrast: 100, saturate: 100, overlayColor: 'rgba(0,0,0,0)' };

    const commit = useCallback((newState: Partial<StudioState>) => {
        const nextState = { ...currentState, ...newState };
        const newHistory = history.slice(0, historyIndex + 1);
        newHistory.push(nextState);
        setHistory(newHistory);
        setHistoryIndex(newHistory.length - 1);
    }, [history, historyIndex, currentState]);

    const updateAndCommit = (id: string, newProps: Partial<TextOverlay>) => {
        commit({ overlays: overlays.map(o => o.id === id ? { ...o, ...newProps } : o) });
    };

    const handleUndo = () => { if (historyIndex > 0) setHistoryIndex(historyIndex - 1); };
    const handleRedo = () => { if (historyIndex < history.length - 1) setHistoryIndex(historyIndex + 1); };

    const updateFilters = (newFilters: Partial<ImageFilter>) => commit({ filters: { ...filters, ...newFilters } });

    useEffect(() => {
        if (imageUrl) {
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.src = imageUrl;
            img.onload = () => {
                const containerWidth = canvasContainerRef.current?.clientWidth || 800;
                const containerHeight = canvasContainerRef.current?.clientHeight || 800;
                const scaleX = containerWidth / img.naturalWidth;
                const scaleY = containerHeight / img.naturalHeight;
                const scale = Math.min(scaleX, scaleY, 1);
                setCanvasSize({ width: img.naturalWidth * scale, height: img.naturalHeight * scale, scale });

                const initialState: StudioState = {
                    overlays: [],
                    filters: { brightness: 100, contrast: 100, saturate: 100, overlayColor: 'rgba(0,0,0,0)' }
                };
                setHistory([initialState]);
                setHistoryIndex(0);
                setSelectedTextId(null);
            };
        }
    }, [imageUrl]);

    const handleAddText = () => {
        const newText: TextOverlay = {
            id: generateId(), text: 'Novo Texto',
            x: canvasSize.width / 2 - 125, y: canvasSize.height / 2 - 40,
            width: 250, height: 80, rotation: 0,
            fontFamily: 'Sora', fontSize: 32, fontWeight: 700,
            lineHeight: 1.2, letterSpacing: 0,
            color: 'rgba(255,255,255,1)', backgroundColor: 'rgba(0,0,0,0)',
            padding: 10, align: 'center',
            shadow: { offsetX: 2, offsetY: 2, blur: 4, color: 'rgba(0,0,0,0.5)' }
        };
        commit({ overlays: [...overlays, newText] });
        setSelectedTextId(newText.id);
    };

    const handleDeleteText = (id: string) => {
        commit({ overlays: overlays.filter(o => o.id !== id) });
        if (selectedTextId === id) setSelectedTextId(null);
    };

    const handleGenerateStyles = useCallback(async (text: TextOverlay) => {
        setIsGeneratingStyles(true); setAiStyles([]);
        try {
            const styles = await generateTextStyles(text.text, "Estilo de post para terapeuta emocional, com foco em calma e profissionalismo.");
            setAiStyles(styles);
        } catch (e) { console.error("Failed to generate styles", e); }
        finally { setIsGeneratingStyles(false); }
    }, []);

    const handleDownload = () => {
        if (!imageRef.current) return;
        const originalImage = imageRef.current;
        const { naturalWidth, naturalHeight } = originalImage;

        const canvas = document.createElement('canvas');
        canvas.width = naturalWidth;
        canvas.height = naturalHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.filter = `brightness(${filters.brightness}%) contrast(${filters.contrast}%) saturate(${filters.saturate}%)`;
        ctx.drawImage(originalImage, 0, 0, naturalWidth, naturalHeight);
        ctx.filter = 'none'; // Reset filter

        if (filters.overlayColor !== 'rgba(0,0,0,0)') {
            ctx.fillStyle = filters.overlayColor;
            ctx.fillRect(0, 0, naturalWidth, naturalHeight);
        }

        overlays.forEach(overlay => {
            ctx.save();
            const scale = naturalWidth / canvasSize.width;
            const scaledX = overlay.x * scale;
            const scaledY = overlay.y * scale;
            const scaledWidth = overlay.width * scale;
            const scaledHeight = overlay.height * scale;
            const scaledFontSize = overlay.fontSize * scale;

            const centerX = scaledX + scaledWidth / 2;
            const centerY = scaledY + scaledHeight / 2;

            ctx.translate(centerX, centerY);
            ctx.rotate(degreesToRadians(overlay.rotation));
            ctx.translate(-centerX, -centerY);

            if (overlay.backgroundColor !== 'rgba(0,0,0,0)') {
                ctx.fillStyle = overlay.backgroundColor;
                ctx.fillRect(scaledX, scaledY, scaledWidth, scaledHeight);
            }

            if (overlay.shadow) {
                ctx.shadowColor = overlay.shadow.color;
                ctx.shadowOffsetX = overlay.shadow.offsetX * scale;
                ctx.shadowOffsetY = overlay.shadow.offsetY * scale;
                ctx.shadowBlur = overlay.shadow.blur * scale;
            }

            ctx.fillStyle = overlay.color;
            ctx.font = `${overlay.fontWeight} ${scaledFontSize}px ${overlay.fontFamily}`;
            ctx.textAlign = overlay.align;
            ctx.textBaseline = 'middle';

            const lines = overlay.text.split('\n');
            const lineHeight = scaledFontSize * overlay.lineHeight;
            const totalTextHeight = lines.length * lineHeight;
            let startY = scaledY + scaledHeight / 2 - totalTextHeight / 2 + lineHeight / 2;

            let textX = 0;
            if (overlay.align === 'left') textX = scaledX + overlay.padding * scale;
            else if (overlay.align === 'center') textX = scaledX + scaledWidth / 2;
            else if (overlay.align === 'right') textX = scaledX + scaledWidth - overlay.padding * scale;

            lines.forEach((line, index) => {
                ctx.fillText(line, textX, startY + (index * lineHeight));
            });

            ctx.restore();
        });

        const link = document.createElement('a');
        link.download = 'impactar-pro-edit.jpg';
        link.href = canvas.toDataURL('image/jpeg', 0.9);
        link.click();
    };

    if (!imageUrl) { return <div className="text-center p-8">Nenhuma imagem selecionada para editar.</div> }

    const selectedText = overlays.find(o => o.id === selectedTextId);

    return (
        <div className="h-[calc(100vh-80px)] flex flex-col gap-4 max-w-full">
            <div className="flex-shrink-0 bg-[#162233] p-2 rounded-xl border border-slate-700 flex justify-between items-center">
                <div className="flex items-center gap-2">
                    <button onClick={onFinish} className="text-sm bg-slate-700 hover:bg-slate-600 font-semibold py-2 px-4 rounded-lg">Voltar</button>
                    <button onClick={handleUndo} disabled={historyIndex <= 0} className="p-2 bg-slate-700 rounded-lg disabled:opacity-50 hover:bg-slate-600"><IconArrowUturnLeft className="w-5 h-5" /></button>
                    <button onClick={handleRedo} disabled={historyIndex >= history.length - 1} className="p-2 bg-slate-700 rounded-lg disabled:opacity-50 hover:bg-slate-600"><IconArrowUturnRight className="w-5 h-5" /></button>
                    <button onClick={handleAddText} className="flex items-center gap-2 text-sm bg-slate-700 hover:bg-slate-600 font-semibold py-2 px-4 rounded-lg"><IconPlus className="w-4 h-4" />Texto</button>
                </div>
                <button onClick={handleDownload} className="flex items-center gap-2 bg-[#F37A1D] hover:bg-[#d96815] text-white font-bold py-2 px-4 rounded-lg"><IconDownload className="w-5 h-5" />Baixar</button>
            </div>

            <div className="flex-grow flex gap-4 overflow-hidden">
                <div className="flex-grow flex items-center justify-center bg-black/20 rounded-xl overflow-hidden p-4" ref={canvasContainerRef}>
                    <div style={{ width: canvasSize.width, height: canvasSize.height, position: 'relative', userSelect: 'none' }} onClick={() => setSelectedTextId(null)}>
                        <img ref={imageRef} src={imageUrl} className="absolute inset-0 w-full h-full object-contain pointer-events-none" style={{ filter: `brightness(${filters.brightness}%) contrast(${filters.contrast}%) saturate(${filters.saturate}%)` }} alt="Editor Preview" />
                        <div className="absolute inset-0 pointer-events-none" style={{ backgroundColor: filters.overlayColor }}></div>
                        {overlays.map(text => (
                            <DraggableText key={text.id} overlay={text} isSelected={text.id === selectedTextId} onSelect={setSelectedTextId} onUpdate={(id, props) => updateAndCommit(id, props)} canvasScale={canvasSize.scale} />
                        ))}
                    </div>
                </div>

                <aside className="w-80 flex-shrink-0 bg-[#162233] rounded-xl border border-slate-700 overflow-y-auto">
                    {!selectedText ? (
                        <div className="p-4 space-y-4">
                            <h3 className="font-bold text-slate-200">Ajustes da Imagem</h3>
                            <RangeInput label="Brilho" value={filters.brightness} onChange={v => updateFilters({ brightness: v })} onCommit={() => commit({})} min={0} max={200} />
                            <RangeInput label="Contraste" value={filters.contrast} onChange={v => updateFilters({ contrast: v })} onCommit={() => commit({})} min={0} max={200} />
                            <RangeInput label="Saturação" value={filters.saturate} onChange={v => updateFilters({ saturate: v })} onCommit={() => commit({})} min={0} max={200} />
                            <ColorInput label="Cor de Sobreposição" color={filters.overlayColor} onColorChange={c => updateFilters({ overlayColor: c })} />
                        </div>
                    ) : (
                        <div className="flex flex-col h-full">
                            <div className="flex-shrink-0 flex border-b border-slate-700">
                                <InspectorTabButton Icon={IconPencil} label="Estilo" isActive={activeInspectorTab === 'style'} onClick={() => setActiveInspectorTab('style')} />
                                <InspectorTabButton Icon={IconSparkles} label="Mágica IA" isActive={activeInspectorTab === 'ai'} onClick={() => setActiveInspectorTab('ai')} />
                            </div>
                            <div className="flex-grow overflow-y-auto p-4">
                                {activeInspectorTab === 'style' && (
                                    <div className="space-y-3">
                                        <textarea value={selectedText.text} onChange={e => updateAndCommit(selectedTextId!, { text: e.target.value })} rows={3} className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 text-sm text-white" />
                                        <select value={selectedText.fontFamily} onChange={e => updateAndCommit(selectedTextId!, { fontFamily: e.target.value })} className="w-full bg-slate-700 border border-slate-600 rounded-md p-1.5 text-xs text-white">
                                            {fonts.map(f => <option key={f}>{f}</option>)}
                                        </select>
                                        <div className="grid grid-cols-2 gap-2">
                                            <NumberInput label="Tamanho" value={selectedText.fontSize} onChange={v => updateAndCommit(selectedTextId!, { fontSize: v })} />
                                            <NumberInput label="Peso" value={selectedText.fontWeight} onChange={v => updateAndCommit(selectedTextId!, { fontWeight: v })} step={100} min={100} max={900} />
                                            <NumberInput label="Letra" value={selectedText.letterSpacing} onChange={v => updateAndCommit(selectedTextId!, { letterSpacing: v })} unit="px" />
                                            <NumberInput label="Linha" value={selectedText.lineHeight} onChange={v => updateAndCommit(selectedTextId!, { lineHeight: v })} step={0.1} />
                                            <NumberInput label="Padding" value={selectedText.padding} onChange={v => updateAndCommit(selectedTextId!, { padding: v })} unit="px" />
                                        </div>
                                        <div className="flex items-center justify-around bg-slate-700 rounded-md p-1">
                                            <button onClick={() => updateAndCommit(selectedTextId!, { align: 'left' })} className={`p-1 rounded ${selectedText.align === 'left' ? 'bg-sky-500' : ''}`}><IconAlignLeft className="w-5 h-5" /></button>
                                            <button onClick={() => updateAndCommit(selectedTextId!, { align: 'center' })} className={`p-1 rounded ${selectedText.align === 'center' ? 'bg-sky-500' : ''}`}><IconAlignCenter className="w-5 h-5" /></button>
                                            <button onClick={() => updateAndCommit(selectedTextId!, { align: 'right' })} className={`p-1 rounded ${selectedText.align === 'right' ? 'bg-sky-500' : ''}`}><IconAlignRight className="w-5 h-5" /></button>
                                        </div>
                                        <ColorInput label="Cor do Texto" color={selectedText.color} onColorChange={c => updateAndCommit(selectedTextId!, { color: c })} />
                                        <ColorInput label="Cor do Fundo" color={selectedText.backgroundColor} onColorChange={c => updateAndCommit(selectedTextId!, { backgroundColor: c })} />
                                        <h4 className="text-sm font-semibold text-slate-300 pt-2 border-t border-slate-700">Sombra</h4>
                                        <div className="grid grid-cols-2 gap-2">
                                            <NumberInput label="Offset X" value={selectedText.shadow?.offsetX || 0} onChange={v => updateAndCommit(selectedTextId!, { shadow: { ...selectedText.shadow!, offsetX: v } })} />
                                            <NumberInput label="Offset Y" value={selectedText.shadow?.offsetY || 0} onChange={v => updateAndCommit(selectedTextId!, { shadow: { ...selectedText.shadow!, offsetY: v } })} />
                                            <NumberInput label="Blur" value={selectedText.shadow?.blur || 0} onChange={v => updateAndCommit(selectedTextId!, { shadow: { ...selectedText.shadow!, blur: v } })} min={0} />
                                        </div>
                                        <ColorInput label="Cor da Sombra" color={selectedText.shadow?.color || 'rgba(0,0,0,0.5)'} onColorChange={c => updateAndCommit(selectedTextId!, { shadow: { ...selectedText.shadow!, color: c } })} />
                                        <button onClick={() => handleDeleteText(selectedTextId!)} className="w-full mt-4 flex items-center justify-center gap-2 text-sm bg-red-900/50 text-red-300 font-semibold py-2 rounded-lg hover:bg-red-800"><IconTrash className="w-4 h-4" /> Deletar</button>
                                    </div>
                                )}
                                {activeInspectorTab === 'ai' && (
                                    <div className="space-y-4">
                                        <h3 className="font-bold text-slate-200">Estilos Sugeridos pela IA</h3>
                                        <button onClick={() => handleGenerateStyles(selectedText)} disabled={isGeneratingStyles} className="w-full flex items-center justify-center gap-2 text-sm bg-slate-700 hover:bg-slate-600 font-semibold py-2 px-4 rounded-lg disabled:opacity-50">
                                            {isGeneratingStyles ? <IconArrowPath className="w-4 h-4 animate-spin" /> : <IconSparkles className="w-4 h-4" />}
                                            {isGeneratingStyles ? 'Gerando...' : 'Gerar Estilos'}
                                        </button>
                                        {aiStyles.length > 0 && <div className="grid grid-cols-2 gap-2">
                                            {aiStyles.map((style, i) => (
                                                <button key={i} onClick={() => updateAndCommit(selectedTextId!, style)} className="aspect-square bg-slate-800 rounded-lg p-2 text-xs border border-slate-700 hover:border-sky-400 overflow-hidden" style={{
                                                    fontFamily: style.fontFamily, fontSize: '10px', fontWeight: style.fontWeight, color: style.color, backgroundColor: style.backgroundColor
                                                }}>
                                                    {selectedText.text.substring(0, 40)}...
                                                </button>
                                            ))}
                                        </div>}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </aside>
            </div>
        </div>
    );
};

export default VisualStudioView;