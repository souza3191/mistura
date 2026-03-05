import React, { useState, useEffect, useRef, useCallback, CSSProperties, MouseEvent } from 'react';
import { TextOverlay, ImageFilter, TextShadow, ShapeOverlay, ShapeType, CanvasElement, ImageOverlay } from '../types';
import {
    IconDownload, IconPlus, IconTrash, IconSparkles, IconArrowUturnLeft, IconArrowUturnRight,
    IconPencil, IconPalette, IconAdjustmentsHorizontal, IconArrowPath,
    IconAlignLeft, IconAlignCenter, IconAlignRight, IconImage, IconXMark, IconCopy
} from '../components/Icon';
import { generateTextStyles } from '../services/apiService';
import { PREMIUM_SOCIAL_PRESETS, PRESET_CATEGORIES_PREMIUM } from '../data/premiumPresetsTherapy';
import { PRESET_COMBOS, COMBO_CATEGORIES } from '../data/presetCombos';

// --- CONFIGURAÇÃO ---
interface EditorProps {
    imageUrl: string | null;
    initialText?: string;
    carouselImageUrls?: string[];
    carouselTexts?: string[];
    initialLogoUrl?: string;
    initialHandle?: string;
    onFinish: () => void;
    onSave?: (editedImageDataUrl: string, carouselIndex?: number) => void;
}

type InteractionMode = 'move' | 'resize-br' | 'resize-bl' | 'resize-tr' | 'resize-tl' | 'rotate' | 'idle';
type ActiveTool = 'select' | 'text' | 'shape' | 'image' | 'draw';
type InspectorTab = 'design' | 'filters' | 'layers' | 'ai' | 'presets' | 'combos';

type LayerRef = { id: string; type: 'text' | 'shape' | 'image' };

const FONTS = [
    'Sora', 'Inter', 'Montserrat', 'Poppins', 'Oswald',
    'Playfair Display', 'Bebas Neue', 'Roboto Slab', 'Pacifico',
    'Righteous', 'Lato', 'Open Sans'
];

// Presets Profissionais de Alto Nível para Terapia & Marketing
const TEXT_PRESETS = PREMIUM_SOCIAL_PRESETS;

const PRESET_COLORS = [
    '#FFFFFF', '#000000', '#FF6B6B', '#4ECDC4', '#45B7D1',
    '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F'
];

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

const degreesToRadians = (deg: number) => (deg * Math.PI) / 180;
const radiansToDegrees = (rad: number) => (rad * 180) / Math.PI;

// --- ÍCONES PERSONALIZADOS ---
const IconShape = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 7.5A2.25 2.25 0 017.5 5.25h9a2.25 2.25 0 012.25 2.25v9a2.25 2.25 0 01-2.25 2.25h-9a2.25 2.25 0 01-2.25-2.25v-9z" />
    </svg>
);

const IconText = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
    </svg>
);

const IconLayers = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.429 9.75L2.25 12l4.179 2.25m0-4.5l5.571 3 5.571-3m-11.142 0L2.25 7.5 12 2.25l9.75 5.25-4.179 2.25m0 0L21.75 12l-4.179 2.25m0 0l4.179 2.25L12 21.75l-9.75-5.25 4.179-2.25m11.142 0l-5.571 3-5.571-3" />
    </svg>
);

const IconCrop = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 3.75H6A2.25 2.25 0 003.75 6v1.5M16.5 3.75H18A2.25 2.25 0 0120.25 6v1.5m0 9V18A2.25 2.25 0 0118 20.25h-1.5m-9 0H6A2.25 2.25 0 013.75 18v-1.5M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
);

const IconEye = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12s3.75-7.5 9.75-7.5S21.75 12 21.75 12s-3.75 7.5-9.75 7.5S2.25 12 2.25 12z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z" />
    </svg>
);

const IconEyeSlash = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 10.677A2.25 2.25 0 0 0 12 15a2.25 2.25 0 0 0 2.323-1.5" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.228 6.228C3.94 7.832 2.25 12 2.25 12s3.75 7.5 9.75 7.5c1.642 0 3.133-.35 4.435-.942" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.88 4.818A9.12 9.12 0 0 1 12 4.5c6 0 9.75 7.5 9.75 7.5s-1.327 2.654-3.75 4.687" />
    </svg>
);

const IconLockClosed = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V8.25a4.5 4.5 0 1 0-9 0V10.5" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 10.5h10.5A1.5 1.5 0 0 1 18.75 12v7.5A1.5 1.5 0 0 1 17.25 21H6.75A1.5 1.5 0 0 1 5.25 19.5V12A1.5 1.5 0 0 1 6.75 10.5z" />
    </svg>
);

const IconLockOpen = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 10.5V8.25a4.5 4.5 0 0 1 8.738-1.5" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 10.5h10.5A1.5 1.5 0 0 1 18.75 12v7.5A1.5 1.5 0 0 1 17.25 21H6.75A1.5 1.5 0 0 1 5.25 19.5V12A1.5 1.5 0 0 1 6.75 10.5z" />
    </svg>
);

// --- COMPONENTES UI ---
const ToolButton: React.FC<{ Icon: React.FC<any>, label: string, isActive: boolean, onClick: () => void }> =
    ({ Icon, label, isActive, onClick }) => (
        <button
            onClick={onClick}
            title={label}
            className={`p-3 rounded-xl transition-all ${isActive
                ? 'bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-lg shadow-sky-500/30'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'}`}
        >
            <Icon className="w-5 h-5" />
        </button>
    );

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
                        className="w-10 h-10 rounded-lg cursor-pointer border-2 border-slate-600 bg-transparent"
                    />
                    <input
                        type="range"
                        min="0" max="1" step="0.05"
                        value={alpha}
                        onChange={e => onChange(toRgbaString(hex, parseFloat(e.target.value)))}
                        className="flex-1"
                    />
                    <span className="text-xs text-slate-500 w-8">{Math.round(alpha * 100)}%</span>
                </div>
                <div className="flex gap-1 flex-wrap">
                    {PRESET_COLORS.map(c => (
                        <button
                            key={c}
                            onClick={() => onChange(toRgbaString(c, alpha))}
                            className="w-6 h-6 rounded-md border border-slate-600 transition-transform hover:scale-110"
                            style={{ backgroundColor: c }}
                        />
                    ))}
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
            className="w-full accent-sky-500"
        />
    </div>
);

// --- ELEMENTO ARRASTÁVEL ---
interface DraggableElementProps {
    element: TextOverlay | ShapeOverlay | ImageOverlay;
    isSelected: boolean;
    onSelect: () => void;
    onUpdate: (props: Partial<TextOverlay | ShapeOverlay | ImageOverlay>) => void;
    onCommit?: () => void;
    canvasScale: number;
    type: 'text' | 'shape' | 'image';
    isLocked?: boolean;
    isVisible?: boolean;
    canvasWidth: number;
    canvasHeight: number;
}

const DraggableElement: React.FC<DraggableElementProps> = ({
    element, isSelected, onSelect, onUpdate, onCommit, canvasScale, type, isLocked = false, isVisible = true, canvasWidth, canvasHeight
}) => {
    const ref = useRef<HTMLDivElement>(null);

    // Refs to hold latest values without triggering re-renders of handlers
    const propsRef = useRef({ element, onUpdate, onCommit, canvasScale, isLocked, canvasWidth, canvasHeight });

    // Update refs on every render
    useEffect(() => {
        propsRef.current = { element, onUpdate, onCommit, canvasScale, isLocked, canvasWidth, canvasHeight };
    }, [element, onUpdate, onCommit, canvasScale, isLocked, canvasWidth, canvasHeight]);

    const interactionRef = useRef<{
        mode: InteractionMode;
        startX: number;
        startY: number;
        original: typeof element;
        rect: DOMRect;
    } | null>(null);

    const handleMouseMove = useCallback((e: globalThis.MouseEvent) => {
        if (!interactionRef.current) return;

        const { mode, startX, startY, original } = interactionRef.current;
        const { canvasScale, onUpdate, canvasWidth, canvasHeight } = propsRef.current; // Read from ref

        const dx = (e.clientX - startX) / canvasScale;
        const dy = (e.clientY - startY) / canvasScale;

        if (mode === 'move') {
            let nextX = original.x + dx;
            let nextY = original.y + dy;

            const snap = (value: number, target: number, threshold: number) => (Math.abs(value - target) <= threshold ? target : value);
            const threshold = 6;
            const w = original.width;
            const h = original.height;

            nextX = snap(nextX, 0, threshold);
            nextX = snap(nextX, canvasWidth - w, threshold);
            nextX = snap(nextX, (canvasWidth - w) / 2, threshold);

            nextY = snap(nextY, 0, threshold);
            nextY = snap(nextY, canvasHeight - h, threshold);
            nextY = snap(nextY, (canvasHeight - h) / 2, threshold);

            onUpdate({ x: nextX, y: nextY });
        } else if (mode === 'rotate') {
            const rect = interactionRef.current.rect;
            // Recalculate center based on current rect to be safer, though original center logic is fine
            // Using original dimensions/positions relative to initial click
            const startAngle = Math.atan2(
                startY - rect.top - (original.height / 2 * canvasScale),
                startX - rect.left - (original.width / 2 * canvasScale)
            );
            const currentAngle = Math.atan2(
                e.clientY - rect.top - (original.height / 2 * canvasScale),
                e.clientX - rect.left - (original.width / 2 * canvasScale)
            );
            onUpdate({ rotation: original.rotation + radiansToDegrees(currentAngle - startAngle) });
        } else if (mode.startsWith('resize')) {
            const rad = degreesToRadians(original.rotation);
            const cos = Math.cos(rad);
            const sin = Math.sin(rad);
            // Rotate the delta vector into the element's local coordinate system
            const rotatedDx = dx * cos + dy * sin;
            const rotatedDy = -dx * sin + dy * cos;

            let newWidth = original.width;
            let newHeight = original.height;
            let dxPos = 0; // Local shift x
            let dyPos = 0; // Local shift y

            // Logic: 
            // - Resize Right: width changes, x stays (relative to center, width growth moves right edge)
            // But wait, x/y is usually top-left.
            // Simplified logic: Assume anchors affect width/height and position simultaneously to keep opposite side fixed.

            if (mode.includes('r')) {
                newWidth = Math.max(20, original.width + rotatedDx);
            }
            if (mode.includes('l')) {
                const deltaW = Math.min(original.width - 20, rotatedDx); // Limit shrinking
                newWidth = original.width - deltaW;
                dxPos = deltaW; // Shift x by the amount we shrank purely in local space? No.
                // If we drag left, rotatedDx is negative. width increases.
                // If we drag right, rotatedDx is positive. width decreases.

                // Correction:
                // Dragging Left Handle to the Left (-dx): Width increases.
                // Dragging Left Handle to the Right (+dx): Width decreases.
                // Change in width = -rotatedDx

                const changeX = -rotatedDx;
                newWidth = Math.max(20, original.width + changeX);
                // Position shift needs to account for the width change in the rotated space
                dxPos = -changeX;
            }

            if (mode.includes('b')) {
                newHeight = Math.max(20, original.height + rotatedDy);
            }
            if (mode.includes('t')) {
                const changeY = -rotatedDy;
                newHeight = Math.max(20, original.height + changeY);
                dyPos = -changeY;
            }

            // Convert local position shift (dxPos, dyPos) back to global coordinates
            // Global Shift = (dxPos * cos - dyPos * sin, dxPos * sin + dyPos * cos) - wait, this is rotation matrix
            // But we actually need to rotate the "top-left shift" vector.

            // Standard rotation:
            // x' = x cos - y sin
            // y' = x sin + y cos

            // However, this simple resize logic is often tricky with rotation. 
            // Let's stick to the previous simple approximation or refine if needed. 
            // Restoring previous simple logic which seemed to work acceptably, but fixing the ref usage.

            if (mode.includes('l')) dxPos = rotatedDx;
            if (mode.includes('t')) dyPos = rotatedDy;

            // Re-applying original logic exactly as it was but with refs:
            if (mode.includes('r')) newWidth = Math.max(20, original.width + rotatedDx);
            if (mode.includes('l')) { newWidth = Math.max(20, original.width - rotatedDx); dxPos = rotatedDx; }
            if (mode.includes('b')) newHeight = Math.max(20, original.height + rotatedDy);
            if (mode.includes('t')) { newHeight = Math.max(20, original.height - rotatedDy); dyPos = rotatedDy; }

            const xShift = dxPos * cos - dyPos * sin;
            const yShift = dxPos * sin + dyPos * cos;

            onUpdate({ width: newWidth, height: newHeight, x: original.x + xShift, y: original.y + yShift });
        }
    }, []); // Empty dependency array = stable function

    const handleMouseUp = useCallback(() => {
        interactionRef.current = null;
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
        propsRef.current.onCommit?.();
    }, [handleMouseMove]); // handleMouseMove is stable now

    const handleMouseDown = (e: MouseEvent<HTMLDivElement>, mode: InteractionMode) => {
        e.preventDefault();
        e.stopPropagation();
        onSelect();

        // Permite selecionar, mas não mover/redimensionar se estiver travado
        if (propsRef.current.isLocked) return;

        if (ref.current) {
            interactionRef.current = {
                mode,
                startX: e.clientX,
                startY: e.clientY,
                original: { ...propsRef.current.element },
                rect: ref.current.getBoundingClientRect(),
            };
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
        }
    };

    // Cleanup on unmount or if handleMouseMove changes (it won't)
    useEffect(() => {
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [handleMouseMove, handleMouseUp]);

    const style: CSSProperties = {
        position: 'absolute',
        left: element.x,
        top: element.y,
        width: element.width,
        height: element.height,
        transform: `rotate(${element.rotation}deg)`,
        cursor: isLocked ? 'default' : 'move',
        border: isSelected ? '2px solid #38bdf8' : '2px solid transparent',
        boxShadow: isSelected ? '0 0 0 1px rgba(56, 189, 248, 0.3)' : 'none',
        display: isVisible ? 'block' : 'none',
    };

    const handleStyle: CSSProperties = {
        position: 'absolute', width: 12, height: 12,
        border: '2px solid white', backgroundColor: '#38bdf8',
        borderRadius: '50%', boxShadow: '0 2px 4px rgba(0,0,0,0.3)'
    };

    const renderContent = () => {
        if (type === 'text') {
            const t = element as TextOverlay;
            return (
                <div style={{
                    width: '100%', height: '100%',
                    fontFamily: t.fontFamily, fontSize: t.fontSize, fontWeight: t.fontWeight,
                    color: t.color, backgroundColor: t.backgroundColor,
                    padding: t.padding, lineHeight: t.lineHeight, letterSpacing: t.letterSpacing,
                    textAlign: t.align, display: 'flex', alignItems: 'center', justifyContent: t.align,
                    textShadow: t.shadow ? `${t.shadow.offsetX}px ${t.shadow.offsetY}px ${t.shadow.blur}px ${t.shadow.color}` : 'none',
                    WebkitTextStroke: t.strokeWidth && t.strokeWidth > 0 ? `${t.strokeWidth}px ${t.strokeColor || '#000'}` : 'none',
                    whiteSpace: 'pre-wrap', wordBreak: 'break-word',
                }}>
                    {t.text}
                </div>
            );
        } else if (type === 'shape') {
            const s = element as ShapeOverlay;
            if (s.type === 'rectangle') {
                return (
                    <div style={{
                        width: '100%', height: '100%',
                        backgroundColor: s.fillColor,
                        border: `${s.strokeWidth}px solid ${s.strokeColor}`,
                        borderRadius: s.borderRadius || 0,
                        opacity: s.opacity,
                    }} />
                );
            } else if (s.type === 'circle') {
                return (
                    <div style={{
                        width: '100%', height: '100%',
                        backgroundColor: s.fillColor,
                        border: `${s.strokeWidth}px solid ${s.strokeColor}`,
                        borderRadius: '50%',
                        opacity: s.opacity,
                    }} />
                );
            }
        } else if (type === 'image') {
            const img = element as ImageOverlay;
            return (
                <img
                    src={img.src}
                    alt="layer"
                    style={{
                        width: '100%', height: '100%',
                        objectFit: 'contain',
                        opacity: img.opacity,
                        pointerEvents: 'none' // Interação é no div pai
                    }}
                    draggable={false}
                />
            );
        }
        return null;
    };

    return (
        <div ref={ref} style={style} onMouseDown={e => handleMouseDown(e, 'move')}>
            {renderContent()}
            {isSelected && !isLocked && <>
                <div onMouseDown={e => handleMouseDown(e, 'resize-tl')} style={{ ...handleStyle, top: -6, left: -6, cursor: 'nwse-resize' }} />
                <div onMouseDown={e => handleMouseDown(e, 'resize-tr')} style={{ ...handleStyle, top: -6, right: -6, cursor: 'nesw-resize' }} />
                <div onMouseDown={e => handleMouseDown(e, 'resize-bl')} style={{ ...handleStyle, bottom: -6, left: -6, cursor: 'nesw-resize' }} />
                <div onMouseDown={e => handleMouseDown(e, 'resize-br')} style={{ ...handleStyle, bottom: -6, right: -6, cursor: 'nwse-resize' }} />
                <div onMouseDown={e => handleMouseDown(e, 'rotate')} style={{ ...handleStyle, top: -25, left: '50%', transform: 'translateX(-50%)', cursor: 'grab' }} />
            </>}
        </div>
    );
};

// --- EDITOR PRINCIPAL ---
const CanvaEditor: React.FC<EditorProps> = ({ imageUrl, initialText, carouselImageUrls, carouselTexts, initialLogoUrl, initialHandle, onFinish, onSave }) => {
    const canvasRef = useRef<HTMLDivElement>(null);
    const imageRef = useRef<HTMLImageElement>(null);

    // Estado do canvas
    const [canvasSize, setCanvasSize] = useState({ width: 800, height: 800, scale: 1 });
    const [activeTool, setActiveTool] = useState<ActiveTool>('select');
    const [activeTab, setActiveTab] = useState<InspectorTab>('design');

    // Elementos
    const [textOverlays, setTextOverlays] = useState<TextOverlay[]>([]);
    const [shapeOverlays, setShapeOverlays] = useState<ShapeOverlay[]>([]);
    const [imageOverlays, setImageOverlays] = useState<ImageOverlay[]>([]); // New state for images
    const [layerOrder, setLayerOrder] = useState<LayerRef[]>([]); // bottom -> top
    const [layerVisible, setLayerVisible] = useState<Record<string, boolean>>({}); // false = hidden (default true)
    const [layerLocked, setLayerLocked] = useState<Record<string, boolean>>({}); // true = locked (default false)
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [selectedType, setSelectedType] = useState<'text' | 'shape' | 'image' | null>(null);

    // Filtros
    const [filters, setFilters] = useState<ImageFilter>({
        brightness: 100, contrast: 100, saturate: 100,
        blur: 0, grayscale: 0, sepia: 0, hueRotate: 0,
        overlayColor: 'rgba(0,0,0,0)'
    });

    // Histórico
    type HistoryState = {
        texts: TextOverlay[];
        shapes: ShapeOverlay[];
        images: ImageOverlay[];
        filters: ImageFilter;
        layerOrder: LayerRef[];
        layerVisible: Record<string, boolean>;
        layerLocked: Record<string, boolean>;
    };
    const [history, setHistory] = useState<HistoryState[]>([]);
    const [historyIndex, setHistoryIndex] = useState(-1);
    const [historyPending, setHistoryPending] = useState(0);

    // IA
    const [aiStyles, setAiStyles] = useState<Partial<TextOverlay>[]>([]);
    const [isGeneratingAI, setIsGeneratingAI] = useState(false);

    // Zoom
    const [zoom, setZoom] = useState(100);

    // Presets UI state
    const [presetSearch, setPresetSearch] = useState('');
    const [presetCategory, setPresetCategory] = useState<string | null>(null);
    const [comboCategory, setComboCategory] = useState<string | null>(null);

    // Carousel mode
    const hasCarouselImages = !!carouselImageUrls && carouselImageUrls.length > 0;
    const [isCarouselMode, setIsCarouselMode] = useState(hasCarouselImages);
    const [carouselCurrentIndex, setCarouselCurrentIndex] = useState(0);
    const [carouselImages, setCarouselImages] = useState<string[]>(carouselImageUrls || []);
    const currentEditingImage = hasCarouselImages && carouselImages.length > 0 ? carouselImages[carouselCurrentIndex] : imageUrl;
    const currentEditingText = hasCarouselImages && carouselTexts && carouselTexts.length > 0 ? carouselTexts[carouselCurrentIndex] : initialText;

    // Ref to prevent double initialization in StrictMode
    const initializationRef = useRef<string | null>(null);

    // Inicializar Fontes
    useEffect(() => {
        const link = document.createElement('link');
        link.href = `https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Inter:wght@400;500;600;700;800;900&family=Lato:wght@400;500;700&family=Montserrat:wght@400;600;700;800;900&family=Open+Sans:wght@400;500;600;700&family=Oswald:wght@400;700&family=Pacifico&family=Playfair+Display:wght@400;700&family=Poppins:wght@400;600;700;800;900&family=Righteous&family=Roboto:wght@400;500;700&family=Roboto+Slab:wght@400;700&display=swap`;
        link.rel = 'stylesheet';
        document.head.appendChild(link);
        return () => { document.head.removeChild(link); }
    }, []);

    const requestHistorySave = useCallback(() => setHistoryPending(v => v + 1), []);

    useEffect(() => {
        if (historyPending <= 0) return;
        saveToHistory();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [historyPending]);

    // Atalhos de Teclado
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            const isMac = navigator.platform.toLowerCase().includes('mac');
            const mod = isMac ? e.metaKey : e.ctrlKey;

            // Undo/Redo
            if (mod && e.key.toLowerCase() === 'z') {
                e.preventDefault();
                if (e.shiftKey) redo();
                else undo();
                return;
            }
            if (mod && e.key.toLowerCase() === 'y') {
                e.preventDefault();
                redo();
                return;
            }

            if (!selectedId) return;

            const locked = layerLocked[selectedId] === true;

            // Delete / Backspace - but NOT if user is typing in a textarea/input
            if (e.key === 'Delete' || e.key === 'Backspace') {
                // Check if the focus is on an input or textarea element
                const activeElement = document.activeElement;
                const isEditingText = activeElement instanceof HTMLTextAreaElement || 
                                     activeElement instanceof HTMLInputElement;
                
                // If editing text in a field, allow default behavior (don't delete the layer)
                if (isEditingText) {
                    return;
                }
                
                if (locked) return;
                if (selectedType === 'text') setTextOverlays(prev => prev.filter(t => t.id !== selectedId));
                else if (selectedType === 'shape') setShapeOverlays(prev => prev.filter(s => s.id !== selectedId));
                else if (selectedType === 'image') setImageOverlays(prev => prev.filter(i => i.id !== selectedId));

                setLayerOrder(prev => prev.filter(l => l.id !== selectedId));
                setLayerVisible(prev => {
                    const next = { ...prev };
                    delete next[selectedId];
                    return next;
                });
                setLayerLocked(prev => {
                    const next = { ...prev };
                    delete next[selectedId];
                    return next;
                });

                setSelectedId(null);
                setSelectedType(null);
                requestHistorySave();
                return;
            }

            // Escape
            if (e.key === 'Escape') {
                setSelectedId(null);
                setSelectedType(null);
                return;
            }

            // Duplicar
            if (mod && e.key.toLowerCase() === 'd') {
                e.preventDefault();
                if (locked) return;
                duplicateSelected();
                return;
            }

            // Ordem (Ctrl/Cmd + [ / ])
            if (mod && (e.key === '[' || e.key === ']')) {
                e.preventDefault();
                if (locked) return;
                if (e.shiftKey) {
                    if (e.key === ']') bringToFront();
                    else sendToBack();
                } else {
                    if (e.key === ']') bringForward();
                    else sendBackward();
                }
                return;
            }

            // Setas (Nudge)
            const nudgeData = { x: 0, y: 0 };
            const shift = e.shiftKey ? 10 : 1;
            if (e.key === 'ArrowUp') nudgeData.y = -shift;
            if (e.key === 'ArrowDown') nudgeData.y = shift;
            if (e.key === 'ArrowLeft') nudgeData.x = -shift;
            if (e.key === 'ArrowRight') nudgeData.x = shift;

            if (nudgeData.x !== 0 || nudgeData.y !== 0) {
                if (locked) return;
                if (selectedType === 'text') {
                    setTextOverlays(prev => prev.map(t => t.id === selectedId ? { ...t, x: t.x + nudgeData.x, y: t.y + nudgeData.y } : t));
                } else if (selectedType === 'shape') {
                    setShapeOverlays(prev => prev.map(s => s.id === selectedId ? { ...s, x: s.x + nudgeData.x, y: s.y + nudgeData.y } : s));
                } else if (selectedType === 'image') {
                    setImageOverlays(prev => prev.map(i => i.id === selectedId ? { ...i, x: i.x + nudgeData.x, y: i.y + nudgeData.y } : i));
                }
                requestHistorySave();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [selectedId, selectedType, layerLocked, requestHistorySave]);

    // Inicialização
    useEffect(() => {
        if (currentEditingImage) {
            // Prevent double initialization
            const initKey = `${currentEditingImage}-${currentEditingText || ''}`;
            
            // Se já inicializamos com esta imagem e texto, abortar para evitar duplicatas, 
            // a menos que o editor esteja vazio (ex: usuário deletou tudo e queremos restaurar?)
            // Melhor: Apenas previne a execução dupla do useEffect no mount.
            // Se o usuário limpar a tela, não queremos re-adicionar magicamente, então a verificação de hasText abaixo protege isso.
            // Mas o StrictMode roda o effect 2x com hasText=false em ambas. O ref protege isso.
            if (initializationRef.current === initKey) {
                // Already initialized for this image/text combo
                return;
            } else {
                 initializationRef.current = initKey;
            }
            
            console.log('🎨 [CanvaEditor] Initializing...', { currentEditingImage, currentEditingText });
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.src = currentEditingImage;
            img.onload = () => {
                const container = canvasRef.current;
                if (!container) return;
                const containerW = container.clientWidth - 40;
                const containerH = container.clientHeight - 40;
                const scaleX = containerW / img.naturalWidth;
                const scaleY = containerH / img.naturalHeight;
                const scale = Math.min(scaleX, scaleY, 1);
                setCanvasSize({
                    width: img.naturalWidth * scale,
                    height: img.naturalHeight * scale,
                    scale
                });
                
                // --- SETUP INICIAL DE CAMADAS ---
                // Verifica se temos camadas. Se não tivermos (ou se tivermos apenas imagens e logo, mas nenhum texto),
                // podemos querer inicializar o texto.
                const hasText = textOverlays.length > 0;
                const hasShapes = shapeOverlays.length > 0;
                const hasImages = imageOverlays.length > 0;
                
                // Lógica refinada: Adicionar texto se ele existir E (não temos camadas OU temos camadas mas nenhum texto ainda)
                const shouldAddInitialContent = (!hasText && !hasShapes && !hasImages) || (!hasText && !!currentEditingText);

                // Proteção adicional contra StrictMode: verificar se o setup já foi feito via state callback? 
                // Não, o ref acima é melhor. Mas como o onload é async, o ref deve ser setado FORA do onload?
                // Sim, o ref acima já foi setado.
                
                // PROBLEMA: Se fizéssemos a verificação do ref apenas no início do effect, bloqueariamos o redimensionamento do canvas (setCanvasSize)
                // que deve acontecer sempre que a imagem carrega?
                // O setCanvasSize é seguro de rodar 2x (idempotente visualmente).
                // A adição de camadas que não é.
                
                if (shouldAddInitialContent) {
                   // Double check inside the closure just in case, though usually hasText catches it if not rigorous strict mode
                   // Mas para garantir zero duplicatas na carga inicial, vamos limpar camadas duplicadas? 
                   // Melhor: evitar adicionar.
                   
                   // Se o ref já marcou que inicializamos, mas estamos dentro do callback async (onload), 
                   // na verdade precisamos de um flag ESPECÍFICO para "conteúdo inicial adicionado".
                   
                   // Vamos usar uma verificação extra nos setters.
                }

                if (shouldAddInitialContent) {
                    console.log('✍️ [CanvaEditor] Adding initial content...');
                    const newTexts: TextOverlay[] = [];
                    const newImages: ImageOverlay[] = [];

                    // 1. Título Principal
                    if (currentEditingText && !hasText) { // Avoid duplicating text
                        console.log('📝 [CanvaEditor] Adding Text:', currentEditingText);
                        newTexts.push({
                            id: crypto.randomUUID(),
                            text: currentEditingText,
                            x: (img.naturalWidth * scale / 2) - 200, // Centralizado no canvas escalado
                            y: (img.naturalHeight * scale * 0.8), // Parte inferior
                            width: 400, height: 100, rotation: 0,
                            fontFamily: 'Sora', fontSize: 48, fontWeight: 700,
                            lineHeight: 1.1, letterSpacing: 0,
                            color: 'rgba(255,255,255,1)',
                            backgroundColor: 'rgba(0,0,0,0)',
                            padding: 0, align: 'center',
                            shadow: { offsetX: 0, offsetY: 2, blur: 4, color: 'rgba(0,0,0,0.5)' }
                        });
                    }

                    // 2. Handle Social (Se houver e não tivermos texto ainda)
                    if (initialHandle && !hasText) {
                        newTexts.push({
                            id: crypto.randomUUID(),
                            text: initialHandle, 
                            x: (img.naturalWidth * scale / 2) - 100,
                            y: (img.naturalHeight * scale * 0.95), // Rodapé
                            width: 200, height: 40, rotation: 0,
                            fontFamily: 'Roboto', fontSize: 24, fontWeight: 500,
                            lineHeight: 1, letterSpacing: 1,
                            color: 'rgba(255,255,255,0.8)',
                            backgroundColor: 'rgba(0,0,0,0)',
                            padding: 0, align: 'center',
                            shadow: { offsetX: 0, offsetY: 1, blur: 2, color: 'rgba(0,0,0,0.5)' }
                        });
                    }

                    // 3. Logo
                    if (initialLogoUrl && !hasImages) {
                         // Corrigir URL de data se necessário
                        const safeLogoUrl = initialLogoUrl.trim().startsWith('data') && !initialLogoUrl.includes(',') 
                            ? `data:image/png;base64,${initialLogoUrl}` 
                            : initialLogoUrl;

                        const logoImg = new Image();
                        logoImg.src = safeLogoUrl;
                        
                        console.log('🖼️ [CanvaEditor] Adding Logo');
                        newImages.push({
                            id: crypto.randomUUID(),
                            src: safeLogoUrl,
                            x: (img.naturalWidth * scale * 0.85), 
                            y: (img.naturalHeight * scale * 0.05),
                            width: 100, height: 100,
                            rotation: 0, opacity: 1
                        });
                    }

                    // ATUALIZAÇÃO SEGURA: Verificar duplicatas antes de adicionar
                    if (newTexts.length > 0) {
                        setTextOverlays(prev => {
                            // Filter out new texts that have identical content to existing ones (heuristic for duplication)
                            const uniqueNew = newTexts.filter(nt => !prev.some(pt => pt.text === nt.text));
                            if (uniqueNew.length === 0) return prev;
                            return [...prev, ...uniqueNew];
                        });
                    }
                    
                    if (newImages.length > 0) {
                        setImageOverlays(prev => {
                            // Filter out new images that have same source
                             const uniqueNew = newImages.filter(ni => !prev.some(pi => pi.src === ni.src));
                             if (uniqueNew.length === 0) return prev;
                             return [...prev, ...uniqueNew];
                        });
                    }

                    // IMPORTANT: We only add to LayerOrder what we actually added to the specific arrays?
                    // The async nature of setState makes this tricky. We should assume if setTextOverlays filters, setLayerOrder might desync.
                    // BUT: prev state in setTextOverlays block above is not accessible here.
                    // However, preventing double execution is the best root cause fix.
                    // Since we can't easily sync the "uniqueness check" across 3 setStates calls, 
                    // AND the `initializationRef` check at top of effect prevents double *entry* to the logic block...
                    
                    // IF initializationRef check works, we don't need the complex filtering below.
                    // Let's implement the refined initializationRef check.
                    
                    const newLayerOrder: LayerRef[] = [
                        ...newImages.map(i => ({ id: i.id, type: 'image' as const })),
                        ...newTexts.map(t => ({ id: t.id, type: 'text' as const })),
                    ];
                    
                    // Só atualiza layer order se passarmos no filtro de duplicidade? 
                    // Vamos confiar no initializationRef para prevenir a dupla chamada.
                    // Mas para segurança extra, verificamos se o layerID já existe? Não, pq geramos UUID novo.
                    
                    if (newLayerOrder.length > 0) {
                        setLayerOrder(prev => [...prev, ...newLayerOrder]);
                        setLayerVisible(prev => {
                            const next = { ...prev };
                            newLayerOrder.forEach(l => { if (next[l.id] === undefined) next[l.id] = true; });
                            return next;
                        });
                        setLayerLocked(prev => {
                            const next = { ...prev };
                            newLayerOrder.forEach(l => { if (next[l.id] === undefined) next[l.id] = false; });
                            return next;
                        });
                    }

                    requestHistorySave();
                }
            };
        }
    }, [currentEditingImage, currentEditingText, initialLogoUrl, initialHandle]); // Adicionado dependências

    // Carousel index change handler
    useEffect(() => {
        if (isCarouselMode && carouselImages.length > carouselCurrentIndex) {
            const newImage = carouselImages[carouselCurrentIndex];
            const newText = carouselTexts && carouselTexts.length > carouselCurrentIndex 
                ? carouselTexts[carouselCurrentIndex] 
                : undefined;
            
            // Load new image into canvas
            if (newImage) {
                const img = new Image();
                img.crossOrigin = "anonymous";
                img.src = newImage;
                img.onload = () => {
                    const container = canvasRef.current;
                    if (!container) return;
                    const containerW = container.clientWidth - 40;
                    const containerH = container.clientHeight - 40;
                    const scaleX = containerW / img.naturalWidth;
                    const scaleY = containerH / img.naturalHeight;
                    const scale = Math.min(scaleX, scaleY, 1);
                    setCanvasSize({
                        width: img.naturalWidth * scale,
                        height: img.naturalHeight * scale,
                        scale
                    });
                    requestHistorySave();
                };
            }
        }
    }, [isCarouselMode, carouselCurrentIndex, carouselImages, carouselTexts, requestHistorySave]);


    const saveToHistory = () => {
        const newState: HistoryState = {
            texts: [...textOverlays],
            shapes: [...shapeOverlays],
            images: [...imageOverlays],
            filters: { ...filters },
            layerOrder: [...layerOrder],
            layerVisible: { ...layerVisible },
            layerLocked: { ...layerLocked },
        };
        const newHistory = history.slice(0, historyIndex + 1);
        newHistory.push(newState);
        setHistory(newHistory);
        setHistoryIndex(newHistory.length - 1);
    };

    const undo = () => {
        if (historyIndex > 0) {
            const prev = history[historyIndex - 1];
            setTextOverlays(prev.texts);
            setShapeOverlays(prev.shapes);
            setImageOverlays(prev.images);
            setFilters(prev.filters);
            setLayerOrder(prev.layerOrder);
            setLayerVisible(prev.layerVisible);
            setLayerLocked(prev.layerLocked);
            setHistoryIndex(historyIndex - 1);
        }
    };

    const redo = () => {
        if (historyIndex < history.length - 1) {
            const next = history[historyIndex + 1];
            setTextOverlays(next.texts);
            setShapeOverlays(next.shapes);
            setImageOverlays(next.images);
            setFilters(next.filters);
            setLayerOrder(next.layerOrder);
            setLayerVisible(next.layerVisible);
            setLayerLocked(next.layerLocked);
            setHistoryIndex(historyIndex + 1);
        }
    };

    // Adicionar elementos
    const addText = () => {
        const newText: TextOverlay = {
            id: crypto.randomUUID(),
            text: 'Novo Texto',
            x: canvasSize.width / 2 - 100,
            y: canvasSize.height / 2 - 30,
            width: 200, height: 60, rotation: 0,
            fontFamily: 'Sora', fontSize: 28, fontWeight: 700,
            lineHeight: 1.2, letterSpacing: 0,
            color: 'rgba(255,255,255,1)',
            backgroundColor: 'rgba(0,0,0,0)',
            padding: 8, align: 'center',
            shadow: { offsetX: 2, offsetY: 2, blur: 4, color: 'rgba(0,0,0,0.5)' }
        };
        setTextOverlays(prev => [...prev, newText]);
        setLayerOrder(prev => [...prev, { id: newText.id, type: 'text' }]);
        setLayerVisible(prev => ({ ...prev, [newText.id]: prev[newText.id] ?? true }));
        setLayerLocked(prev => ({ ...prev, [newText.id]: prev[newText.id] ?? false }));
        setSelectedId(newText.id);
        setSelectedType('text');
        requestHistorySave();
    };

    const addShape = (shapeType: ShapeType) => {
        const newShape: ShapeOverlay = {
            id: crypto.randomUUID(),
            type: shapeType,
            x: canvasSize.width / 2 - 50,
            y: canvasSize.height / 2 - 50,
            width: 100, height: 100, rotation: 0,
            fillColor: 'rgba(56, 189, 248, 0.8)',
            strokeColor: 'rgba(255,255,255,1)',
            strokeWidth: 2,
            opacity: 1,
            borderRadius: shapeType === 'rectangle' ? 8 : 0
        };
        setShapeOverlays(prev => [...prev, newShape]);
        setLayerOrder(prev => [...prev, { id: newShape.id, type: 'shape' }]);
        setLayerVisible(prev => ({ ...prev, [newShape.id]: prev[newShape.id] ?? true }));
        setLayerLocked(prev => ({ ...prev, [newShape.id]: prev[newShape.id] ?? false }));
        setSelectedId(newShape.id);
        setSelectedType('shape');
        requestHistorySave();
    };

    const addImageFromDataUrl = (dataUrl: string) => {
        const newImg: ImageOverlay = {
            id: crypto.randomUUID(),
            src: dataUrl,
            x: canvasSize.width / 2 - 150,
            y: canvasSize.height / 2 - 150,
            width: 300,
            height: 300,
            rotation: 0,
            opacity: 1,
            flipX: false,
            flipY: false,
        };
        setImageOverlays(prev => [...prev, newImg]);
        setLayerOrder(prev => [...prev, { id: newImg.id, type: 'image' }]);
        setLayerVisible(prev => ({ ...prev, [newImg.id]: prev[newImg.id] ?? true }));
        setLayerLocked(prev => ({ ...prev, [newImg.id]: prev[newImg.id] ?? false }));
        setSelectedId(newImg.id);
        setSelectedType('image');
        requestHistorySave();
    };

    const addImageFromFile = async (file: File) => {
        const dataUrl = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result));
            reader.onerror = () => reject(new Error('Falha ao ler arquivo'));
            reader.readAsDataURL(file);
        });
        addImageFromDataUrl(dataUrl);
    };

    const deleteSelected = (targetId?: string, targetType?: string) => {
        const id = targetId || selectedId;
        const type = targetType || selectedType;
        
        if (!id) return;
        if (layerLocked[id] === true) return;
        
        if (type === 'text') setTextOverlays(prev => prev.filter(t => t.id !== id));
        else if (type === 'shape') setShapeOverlays(prev => prev.filter(s => s.id !== id));
        else if (type === 'image') setImageOverlays(prev => prev.filter(i => i.id !== id));

        setLayerOrder(prev => prev.filter(l => l.id !== id));
        setLayerVisible(prev => {
            const next = { ...prev };
            delete next[id];
            return next;
        });
        setLayerLocked(prev => {
            const next = { ...prev };
            delete next[id];
            return next;
        });

        if (id === selectedId) {
            setSelectedId(null);
            setSelectedType(null);
        }
        requestHistorySave();
    };


    const updateText = (id: string, props: Partial<TextOverlay>) => {
        setTextOverlays(prev => prev.map(t => t.id === id ? { ...t, ...props } : t));
    };

    const updateShape = (id: string, props: Partial<ShapeOverlay>) => {
        setShapeOverlays(prev => prev.map(s => s.id === id ? { ...s, ...props } : s));
    };

    const isLayerVisible = (id: string) => layerVisible[id] !== false;
    const isLayerLocked = (id: string) => layerLocked[id] === true;

    const toggleLayerVisible = (id: string) => {
        setLayerVisible(prev => ({ ...prev, [id]: !(prev[id] !== false) }));
        requestHistorySave();
    };

    const toggleLayerLocked = (id: string) => {
        setLayerLocked(prev => ({ ...prev, [id]: !(prev[id] === true) }));
        requestHistorySave();
    };

    const bringForward = () => {
        if (!selectedId) return;
        setLayerOrder(prev => {
            const idx = prev.findIndex(l => l.id === selectedId);
            if (idx < 0 || idx === prev.length - 1) return prev;
            const next = [...prev];
            [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
            return next;
        });
        requestHistorySave();
    };

    const sendBackward = () => {
        if (!selectedId) return;
        setLayerOrder(prev => {
            const idx = prev.findIndex(l => l.id === selectedId);
            if (idx <= 0) return prev;
            const next = [...prev];
            [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
            return next;
        });
        requestHistorySave();
    };

    const bringToFront = () => {
        if (!selectedId) return;
        setLayerOrder(prev => {
            const idx = prev.findIndex(l => l.id === selectedId);
            if (idx < 0 || idx === prev.length - 1) return prev;
            const next = [...prev];
            const [item] = next.splice(idx, 1);
            next.push(item);
            return next;
        });
        requestHistorySave();
    };

    const sendToBack = () => {
        if (!selectedId) return;
        setLayerOrder(prev => {
            const idx = prev.findIndex(l => l.id === selectedId);
            if (idx <= 0) return prev;
            const next = [...prev];
            const [item] = next.splice(idx, 1);
            next.unshift(item);
            return next;
        });
        requestHistorySave();
    };

    const duplicateSelected = (targetId?: string, targetType?: string) => {
        const id = targetId || selectedId;
        const type = targetType || selectedType;

        if (!id || !type) return;
        if (layerLocked[id] === true) return;

        const newId = crypto.randomUUID();

        if (type === 'text') {
            const original = textOverlays.find(t => t.id === id);
            if (!original) return;
            const copy: TextOverlay = { ...original, id: newId, x: original.x + 10, y: original.y + 10 };
            setTextOverlays(prev => [...prev, copy]);
            setLayerOrder(prev => {
                const idx = prev.findIndex(l => l.id === id);
                const next = [...prev];
                const insertAt = idx >= 0 ? idx + 1 : next.length;
                next.splice(insertAt, 0, { id: copy.id, type: 'text' });
                return next;
            });
            setLayerVisible(prev => ({ ...prev, [copy.id]: true }));
            setLayerLocked(prev => ({ ...prev, [copy.id]: false }));
            if (!targetId || targetId === selectedId) {
                setSelectedId(copy.id);
                setSelectedType('text');
            }
            requestHistorySave();
            return;
        }

        if (type === 'shape') {
            const original = shapeOverlays.find(s => s.id === id);
            if (!original) return;
            const copy: ShapeOverlay = { ...original, id: newId, x: original.x + 10, y: original.y + 10 };
            setShapeOverlays(prev => [...prev, copy]);
            setLayerOrder(prev => {
                const idx = prev.findIndex(l => l.id === id);
                const next = [...prev];
                const insertAt = idx >= 0 ? idx + 1 : next.length;
                next.splice(insertAt, 0, { id: copy.id, type: 'shape' });
                return next;
            });
            setLayerVisible(prev => ({ ...prev, [copy.id]: true }));
            setLayerLocked(prev => ({ ...prev, [copy.id]: false }));
            if (!targetId || targetId === selectedId) {
                setSelectedId(copy.id);
                setSelectedType('shape');
            }
            requestHistorySave();
            return;
        }

        if (type === 'image') {
            const original = imageOverlays.find(i => i.id === id);
            if (!original) return;
            const copy: ImageOverlay = { ...original, id: newId, x: original.x + 10, y: original.y + 10 };
            setImageOverlays(prev => [...prev, copy]);
            setLayerOrder(prev => {
                const idx = prev.findIndex(l => l.id === id);
                const next = [...prev];
                const insertAt = idx >= 0 ? idx + 1 : next.length;
                next.splice(insertAt, 0, { id: copy.id, type: 'image' });
                return next;
            });
            setLayerVisible(prev => ({ ...prev, [copy.id]: true }));
            setLayerLocked(prev => ({ ...prev, [copy.id]: false }));
            if (!targetId || targetId === selectedId) {
                setSelectedId(copy.id);
                setSelectedType('image');
            }
            requestHistorySave();
        }
    };

    // Gerar estilos com IA
    const generateAIStyles = async () => {
        const selected = textOverlays.find(t => t.id === selectedId);
        if (!selected) return;
        setIsGeneratingAI(true);
        try {
            const styles = await generateTextStyles(selected.text, "Post profissional para terapeuta");
            setAiStyles(styles);
        } catch (e) {
            console.error("Erro ao gerar estilos:", e);
        }
        setIsGeneratingAI(false);
    };

    // Download
    // Função auxiliar para exportar o canvas como Data URL
    const exportCanvasAsDataUrl = async (): Promise<string | null> => {
        if (!imageRef.current) return null;
        const { naturalWidth, naturalHeight } = imageRef.current;

        // Preparar imagens por id (somente camadas visíveis)
        const imageById = new Map<string, ImageOverlay>();
        imageOverlays.forEach(i => imageById.set(i.id, i));
        const loadedImagesById = new Map<string, HTMLImageElement>();

        const imageLayerIds = layerOrder.filter(l => l.type === 'image' && isLayerVisible(l.id)).map(l => l.id);
        await Promise.all(imageLayerIds.map(id => new Promise<void>((resolve) => {
            const overlay = imageById.get(id);
            if (!overlay) return resolve();
            const image = new Image();
            image.crossOrigin = 'anonymous';
            image.onload = () => { loadedImagesById.set(id, image); resolve(); };
            image.onerror = () => resolve();
            image.src = overlay.src;
        })));

        const canvas = document.createElement('canvas');
        canvas.width = naturalWidth;
        canvas.height = naturalHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Aplicar filtros
        ctx.filter = `brightness(${filters.brightness}%) contrast(${filters.contrast}%) saturate(${filters.saturate}%) blur(${filters.blur || 0}px) grayscale(${filters.grayscale || 0}%) sepia(${filters.sepia || 0}%) hue-rotate(${filters.hueRotate || 0}deg)`;
        ctx.drawImage(imageRef.current, 0, 0, naturalWidth, naturalHeight);
        ctx.filter = 'none';

        // Overlay de cor
        if (filters.overlayColor !== 'rgba(0,0,0,0)') {
            ctx.fillStyle = filters.overlayColor;
            ctx.fillRect(0, 0, naturalWidth, naturalHeight);
        }

        const scale = naturalWidth / canvasSize.width;

        const shapesById = new Map<string, ShapeOverlay>();
        shapeOverlays.forEach(s => shapesById.set(s.id, s));
        const textsById = new Map<string, TextOverlay>();
        textOverlays.forEach(t => textsById.set(t.id, t));

        layerOrder.forEach(layer => {
            if (!isLayerVisible(layer.id)) return;

            if (layer.type === 'shape') {
                const shape = shapesById.get(layer.id);
                if (!shape) return;

                ctx.save();
                const cx = (shape.x + shape.width / 2) * scale;
                const cy = (shape.y + shape.height / 2) * scale;
                ctx.translate(cx, cy);
                ctx.rotate(degreesToRadians(shape.rotation));
                ctx.translate(-cx, -cy);
                ctx.globalAlpha = shape.opacity;
                ctx.fillStyle = shape.fillColor;
                ctx.strokeStyle = shape.strokeColor;
                ctx.lineWidth = shape.strokeWidth * scale;

                if (shape.type === 'rectangle') {
                    const r = (shape.borderRadius || 0) * scale;
                    const x = shape.x * scale, y = shape.y * scale;
                    const w = shape.width * scale, h = shape.height * scale;
                    ctx.beginPath();
                    ctx.roundRect(x, y, w, h, r);
                    ctx.fill();
                    ctx.stroke();
                } else if (shape.type === 'circle') {
                    ctx.beginPath();
                    ctx.ellipse(cx, cy, shape.width / 2 * scale, shape.height / 2 * scale, 0, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.stroke();
                }
                ctx.restore();
                return;
            }

            if (layer.type === 'image') {
                const overlay = imageById.get(layer.id);
                const imgEl = loadedImagesById.get(layer.id);
                if (!overlay || !imgEl) return;

                ctx.save();
                const cx = (overlay.x + overlay.width / 2) * scale;
                const cy = (overlay.y + overlay.height / 2) * scale;
                ctx.translate(cx, cy);
                ctx.rotate(degreesToRadians(overlay.rotation));
                ctx.scale(overlay.flipX ? -1 : 1, overlay.flipY ? -1 : 1);
                ctx.translate(-cx, -cy);
                ctx.globalAlpha = overlay.opacity;

                ctx.drawImage(
                    imgEl,
                    overlay.x * scale,
                    overlay.y * scale,
                    overlay.width * scale,
                    overlay.height * scale
                );
                ctx.restore();
                return;
            }

            if (layer.type === 'text') {
                const t = textsById.get(layer.id);
                if (!t) return;

                ctx.save();
                const cx = (t.x + t.width / 2) * scale;
                const cy = (t.y + t.height / 2) * scale;
                ctx.translate(cx, cy);
                ctx.rotate(degreesToRadians(t.rotation));
                ctx.translate(-cx, -cy);

                if (t.backgroundColor !== 'rgba(0,0,0,0)') {
                    ctx.fillStyle = t.backgroundColor;
                    ctx.fillRect(t.x * scale, t.y * scale, t.width * scale, t.height * scale);
                }

                if (t.shadow) {
                    ctx.shadowColor = t.shadow.color;
                    ctx.shadowOffsetX = t.shadow.offsetX * scale;
                    ctx.shadowOffsetY = t.shadow.offsetY * scale;
                    ctx.shadowBlur = t.shadow.blur * scale;
                }

                ctx.fillStyle = t.color;
                ctx.font = `${t.fontWeight} ${t.fontSize * scale}px ${t.fontFamily}`;
                ctx.textAlign = t.align;
                ctx.textBaseline = 'middle';

                if (t.strokeWidth && t.strokeWidth > 0 && t.strokeColor) {
                    ctx.lineWidth = t.strokeWidth * scale;
                    ctx.strokeStyle = t.strokeColor;
                    ctx.lineJoin = 'round';
                    ctx.miterLimit = 2;
                }

                const lines = t.text.split('\n');
                const lineHeight = t.fontSize * t.lineHeight * scale;
                const startY = (t.y + t.height / 2) * scale - (lines.length - 1) * lineHeight / 2;
                const textX = t.align === 'left' ? (t.x + t.padding) * scale
                    : t.align === 'right' ? (t.x + t.width - t.padding) * scale
                        : (t.x + t.width / 2) * scale;

                lines.forEach((line, i) => {
                    const y = startY + i * lineHeight;
                    if (t.strokeWidth && t.strokeWidth > 0) ctx.strokeText(line, textX, y);
                    ctx.fillText(line, textX, y);
                });

                ctx.restore();
            }
        });

        return canvas.toDataURL('image/png');
    };

    const handleDownload = async () => {
        const dataUrl = await exportCanvasAsDataUrl();
        if (!dataUrl) return;

        const link = document.createElement('a');
        link.download = 'impactar-pro-edit.png';
        link.href = dataUrl;
        link.click();
    };

    const handleSaveEdits = async () => {
        console.log('🔍 [handleSaveEdits] Iniciando salvamento...');
        console.log('🔍 [handleSaveEdits] hasCarouselImages:', hasCarouselImages);
        console.log('🔍 [handleSaveEdits] carouselCurrentIndex:', carouselCurrentIndex);
        
        const dataUrl = await exportCanvasAsDataUrl();
        if (!dataUrl) {
            console.error('❌ [handleSaveEdits] Falha ao exportar canvas');
            return;
        }
        
        console.log('✅ [handleSaveEdits] Canvas exportado com sucesso');
        console.log('🔍 [handleSaveEdits] dataUrl length:', dataUrl.length);

        // Chamar callback onSave se fornecido
        if (onSave) {
            // Se estiver no modo carousel, passar o índice atual
            if (hasCarouselImages) {
                console.log('🔍 [handleSaveEdits] Salvando carousel image no índice:', carouselCurrentIndex);
                onSave(dataUrl, carouselCurrentIndex);
            } else {
                console.log('🔍 [handleSaveEdits] Salvando imagem única');
                onSave(dataUrl);
            }
        } else {
            console.warn('⚠️ [handleSaveEdits] Callback onSave não fornecido');
        }

        // Mostrar feedback ao usuário
        alert('✅ Edições salvas com sucesso! Voltando para o post...');

        // Voltar para a página anterior
        onFinish();
    };

    const selectedText = textOverlays.find(t => t.id === selectedId);
    const selectedShape = shapeOverlays.find(s => s.id === selectedId);
    const selectedImage = imageOverlays.find(i => i.id === selectedId);

    const updateImage = (id: string, props: Partial<ImageOverlay>) => {
        setImageOverlays(prev => prev.map(img => img.id === id ? { ...img, ...props } : img));
        // Otimização: Debounce history save se for opacidade ou posição contínua? 
        // Por enquanto salvamos no blur/mouseup ou explicitamente.
    };

    const filterStyle = `brightness(${filters.brightness}%) contrast(${filters.contrast}%) saturate(${filters.saturate}%) blur(${filters.blur || 0}px) grayscale(${filters.grayscale || 0}%) sepia(${filters.sepia || 0}%) hue-rotate(${filters.hueRotate || 0}deg)`;

    if (!currentEditingImage) {
        return <div className="flex items-center justify-center h-full text-slate-400">Nenhuma imagem selecionada</div>;
    }

    return (
        <div className="h-[calc(100vh-80px)] flex flex-col bg-slate-950">
            {/* TOOLBAR SUPERIOR */}
            <div className="flex-shrink-0 bg-slate-900 border-b border-slate-800 px-4 py-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <button onClick={onFinish} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm font-medium">
                        ← Voltar
                    </button>
                    <div className="h-6 w-px bg-slate-700 mx-2" />
                    <button onClick={undo} disabled={historyIndex <= 0} className="p-2 hover:bg-slate-800 rounded-lg disabled:opacity-30">
                        <IconArrowUturnLeft className="w-5 h-5" />
                    </button>
                    <button onClick={redo} disabled={historyIndex >= history.length - 1} className="p-2 hover:bg-slate-800 rounded-lg disabled:opacity-30">
                        <IconArrowUturnRight className="w-5 h-5" />
                    </button>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-sm text-slate-400">Zoom: {zoom}%</span>
                    <input type="range" min="50" max="200" value={zoom} onChange={e => setZoom(Number(e.target.value))} className="w-24" />
                    
                    {/* Carousel Navigation */}
                    {isCarouselMode && carouselImages.length > 0 && (
                        <>
                            <div className="h-6 w-px bg-slate-700 mx-2" />
                            <div className="flex items-center gap-2">
                                <button 
                                    onClick={() => {
                                        if (carouselCurrentIndex > 0) {
                                            setCarouselCurrentIndex(carouselCurrentIndex - 1);
                                            setIsCarouselMode(true); // Ensure we stay in carousel mode
                                        }
                                    }}
                                    disabled={carouselCurrentIndex === 0}
                                    className="p-1 hover:bg-slate-800 rounded-lg disabled:opacity-30 text-slate-400"
                                >
                                    ← Anterior
                                </button>
                                <span className="text-sm text-slate-400">
                                    Imagem {carouselCurrentIndex + 1} de {carouselImages.length}
                                </span>
                                <button 
                                    onClick={() => {
                                        if (carouselCurrentIndex < carouselImages.length - 1) {
                                            setCarouselCurrentIndex(carouselCurrentIndex + 1);
                                            setIsCarouselMode(true); // Ensure we stay in carousel mode
                                        }
                                    }}
                                    disabled={carouselCurrentIndex === carouselImages.length - 1}
                                    className="p-1 hover:bg-slate-800 rounded-lg disabled:opacity-30 text-slate-400"
                                >
                                    Próxima →
                                </button>
                            </div>
                        </>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    <button 
                        onClick={handleSaveEdits} 
                        className="px-5 py-2 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 rounded-lg text-white font-bold flex items-center gap-2 shadow-lg transition-all duration-200"
                        title="Salvar edições e voltar para o post"
                    >
                        <IconDownload className="w-5 h-5" /> Salvar Edições
                    </button>
                    <button onClick={handleDownload} className="px-5 py-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 rounded-lg text-white font-bold flex items-center gap-2 shadow-lg">
                        <IconDownload className="w-5 h-5" /> Baixar
                    </button>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden">
                {/* BARRA DE FERRAMENTAS LATERAL */}
                <div className="w-16 bg-slate-900 border-r border-slate-800 flex flex-col items-center py-4 gap-2">
                    <ToolButton Icon={IconPencil} label="Selecionar" isActive={activeTool === 'select'} onClick={() => setActiveTool('select')} />
                    <ToolButton Icon={IconText} label="Texto" isActive={activeTool === 'text'} onClick={() => { setActiveTool('text'); addText(); }} />
                    <ToolButton Icon={IconShape} label="Forma" isActive={activeTool === 'shape'} onClick={() => setActiveTool('shape')} />
                    <ToolButton Icon={IconImage} label="Imagem" isActive={activeTool === 'image'} onClick={() => setActiveTool('image')} />
                    <div className="flex-1" />
                    {selectedId && (
                        <button onClick={deleteSelected} className="p-3 bg-red-900/50 hover:bg-red-800 rounded-xl text-red-400">
                            <IconTrash className="w-5 h-5" />
                        </button>
                    )}
                </div>

                {/* CANVAS PRINCIPAL */}
                <div ref={canvasRef} className="flex-1 bg-slate-950 flex items-center justify-center p-4 overflow-auto"
                    style={{ backgroundImage: 'radial-gradient(circle, #1e293b 1px, transparent 1px)', backgroundSize: '20px 20px' }}
                    onClick={(e) => {
                        // Limpa seleção apenas quando o clique for no fundo do canvas
                        if (e.target === canvasRef.current) {
                            setSelectedId(null);
                            setSelectedType(null);
                        }
                    }}>
                    <div
                        style={{
                            width: canvasSize.width,
                            height: canvasSize.height,
                            position: 'relative',
                            transform: `scale(${zoom / 100})`,
                            transformOrigin: 'center',
                            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
                        }}
                    >
                        <img
                            ref={imageRef}
                            src={currentEditingImage || undefined}
                            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                            style={{ filter: filterStyle }}
                            crossOrigin="anonymous"
                        />
                        <div className="absolute inset-0 pointer-events-none" style={{ backgroundColor: filters.overlayColor }} />

                        {layerOrder.map(layer => {
                            if (!isLayerVisible(layer.id)) return null;

                            if (layer.type === 'shape') {
                                const shape = shapeOverlays.find(s => s.id === layer.id);
                                if (!shape) return null;
                                return (
                                    <DraggableElement
                                        key={shape.id}
                                        element={shape}
                                        type="shape"
                                        isSelected={shape.id === selectedId}
                                        onSelect={() => { setSelectedId(shape.id); setSelectedType('shape'); }}
                                        onUpdate={(props) => updateShape(shape.id, props)}
                                        onCommit={requestHistorySave}
                                        canvasScale={canvasSize.scale}
                                        isLocked={isLayerLocked(shape.id)}
                                        isVisible={isLayerVisible(shape.id)}
                                        canvasWidth={canvasSize.width}
                                        canvasHeight={canvasSize.height}
                                    />
                                );
                            }

                            if (layer.type === 'image') {
                                const img = imageOverlays.find(i => i.id === layer.id);
                                if (!img) return null;
                                return (
                                    <DraggableElement
                                        key={img.id}
                                        element={img}
                                        type="image"
                                        isSelected={img.id === selectedId}
                                        onSelect={() => { setSelectedId(img.id); setSelectedType('image'); }}
                                        onUpdate={(props) => updateImage(img.id, props as Partial<ImageOverlay>)}
                                        onCommit={requestHistorySave}
                                        canvasScale={canvasSize.scale}
                                        isLocked={isLayerLocked(img.id)}
                                        isVisible={isLayerVisible(img.id)}
                                        canvasWidth={canvasSize.width}
                                        canvasHeight={canvasSize.height}
                                    />
                                );
                            }

                            const text = textOverlays.find(t => t.id === layer.id);
                            if (!text) return null;
                            return (
                                <DraggableElement
                                    key={text.id}
                                    element={text}
                                    type="text"
                                    isSelected={text.id === selectedId}
                                    onSelect={() => { setSelectedId(text.id); setSelectedType('text'); }}
                                    onUpdate={(props) => updateText(text.id, props)}
                                    onCommit={requestHistorySave}
                                    canvasScale={canvasSize.scale}
                                    isLocked={isLayerLocked(text.id)}
                                    isVisible={isLayerVisible(text.id)}
                                    canvasWidth={canvasSize.width}
                                    canvasHeight={canvasSize.height}
                                />
                            );
                        })}
                    </div>
                </div>

                {/* PAINEL LATERAL DIREITO */}
                <div className="w-80 bg-slate-900 border-l border-slate-800 flex flex-col overflow-hidden">
                    {/* Tabs */}
                    <div className="flex border-b border-slate-800 overflow-x-auto">
                        {(['design', 'filters', 'layers', 'ai'] as InspectorTab[]).map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`flex-shrink-0 py-3 px-3 text-xs font-medium uppercase tracking-wide transition-colors ${activeTab === tab ? 'text-sky-400 border-b-2 border-sky-400' : 'text-slate-500 hover:text-slate-300'
                                    }`}
                            >
                                {tab === 'design' ? 'Design' : tab === 'filters' ? 'Filtros' : tab === 'layers' ? 'Camadas' : 'IA'}
                            </button>
                        ))}
                        {selectedType === 'text' && (
                            <>
                                <button onClick={() => setActiveTab('presets')} className={`flex-shrink-0 py-3 px-3 text-xs font-medium uppercase tracking-wide transition-colors ${activeTab === 'presets' ? 'text-sky-400 border-b-2 border-sky-400' : 'text-slate-500 hover:text-slate-300'}`}>
                                    PRESETS
                                </button>
                                <button onClick={() => setActiveTab('combos')} className={`flex-shrink-0 py-3 px-3 text-xs font-medium uppercase tracking-wide transition-colors ${activeTab === 'combos' ? 'text-sky-400 border-b-2 border-sky-400' : 'text-slate-500 hover:text-slate-300'}`}>
                                    COMBOS
                                </button>
                            </>
                        )}

                    </div>

                    {/* Conteúdo do painel */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                        {activeTab === 'design' && selectedText && (
                            <>
                                <textarea
                                    value={selectedText.text}
                                    onChange={e => updateText(selectedId!, { text: e.target.value })}
                                    onBlur={saveToHistory}
                                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white text-sm resize-none"
                                    rows={3}
                                />
                                <select
                                    value={selectedText.fontFamily}
                                    onChange={e => { updateText(selectedId!, { fontFamily: e.target.value }); saveToHistory(); }}
                                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-white text-sm"
                                >
                                    {FONTS.map(f => <option key={f}>{f}</option>)}
                                </select>
                                <div className="grid grid-cols-2 gap-2">
                                    <SliderInput label="Tamanho" value={selectedText.fontSize} onChange={v => updateText(selectedId!, { fontSize: v })} min={8} max={120} />
                                    <SliderInput label="Peso" value={selectedText.fontWeight} onChange={v => updateText(selectedId!, { fontWeight: v })} min={100} max={900} step={100} />
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <SliderInput label="Altura Linha" value={Math.round(selectedText.lineHeight * 100) / 100} onChange={v => updateText(selectedId!, { lineHeight: v })} min={0.8} max={2.5} step={0.05} />
                                    <SliderInput label="Espaço Letras" value={selectedText.letterSpacing} onChange={v => updateText(selectedId!, { letterSpacing: v })} min={-5} max={40} step={1} unit="px" />
                                </div>
                                <SliderInput label="Padding" value={selectedText.padding} onChange={v => updateText(selectedId!, { padding: v })} min={0} max={60} unit="px" />
                                <div className="flex gap-1 bg-slate-800 rounded-lg p-1">
                                    {(['left', 'center', 'right'] as const).map(align => (
                                        <button
                                            key={align}
                                            onClick={() => { updateText(selectedId!, { align }); saveToHistory(); }}
                                            className={`flex-1 p-2 rounded ${selectedText.align === align ? 'bg-sky-600' : 'hover:bg-slate-700'}`}
                                        >
                                            {align === 'left' ? <IconAlignLeft className="w-4 h-4 mx-auto" />
                                                : align === 'center' ? <IconAlignCenter className="w-4 h-4 mx-auto" />
                                                    : <IconAlignRight className="w-4 h-4 mx-auto" />}
                                        </button>
                                    ))}
                                </div>
                                <ColorPicker label="Cor do Texto" color={selectedText.color} onChange={c => { updateText(selectedId!, { color: c }); saveToHistory(); }} />
                                <ColorPicker label="Fundo" color={selectedText.backgroundColor} onChange={c => { updateText(selectedId!, { backgroundColor: c }); saveToHistory(); }} />

                                <div className="pt-2 border-t border-slate-800 mt-2 space-y-2">
                                    <div className="flex items-center justify-between">
                                        <h4 className="text-xs font-medium text-slate-400">Sombra</h4>
                                        <button
                                            onClick={() => {
                                                updateText(selectedId!, { shadow: selectedText.shadow ? undefined : { offsetX: 2, offsetY: 2, blur: 6, color: 'rgba(0,0,0,0.6)' } });
                                                saveToHistory();
                                            }}
                                            className="text-xs px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
                                        >
                                            {selectedText.shadow ? 'Remover' : 'Adicionar'}
                                        </button>
                                    </div>
                                    {selectedText.shadow && (
                                        <>
                                            <div className="grid grid-cols-2 gap-2">
                                                <SliderInput label="Offset X" value={selectedText.shadow.offsetX} onChange={v => updateText(selectedId!, { shadow: { ...selectedText.shadow!, offsetX: v } })} min={-30} max={30} step={1} unit="px" />
                                                <SliderInput label="Offset Y" value={selectedText.shadow.offsetY} onChange={v => updateText(selectedId!, { shadow: { ...selectedText.shadow!, offsetY: v } })} min={-30} max={30} step={1} unit="px" />
                                            </div>
                                            <SliderInput label="Blur" value={selectedText.shadow.blur} onChange={v => updateText(selectedId!, { shadow: { ...selectedText.shadow!, blur: v } })} min={0} max={60} step={1} unit="px" />
                                            <ColorPicker label="Cor" color={selectedText.shadow.color} onChange={c => updateText(selectedId!, { shadow: { ...selectedText.shadow!, color: c } })} />
                                            <button onClick={saveToHistory} className="w-full py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm font-medium">Aplicar Sombra</button>
                                        </>
                                    )}
                                </div>

                                <div className="pt-2 border-t border-slate-800 mt-2">
                                    <h4 className="text-xs font-medium text-slate-400 mb-2">Contorno / Stroke</h4>
                                    <div className="grid grid-cols-[1fr,auto] gap-2 items-end">
                                        <ColorPicker label="" color={selectedText.strokeColor || '#000000'} onChange={c => { updateText(selectedId!, { strokeColor: c }); saveToHistory(); }} />
                                        <SliderInput label="" value={selectedText.strokeWidth || 0} onChange={v => updateText(selectedId!, { strokeWidth: v })} min={0} max={10} unit="px" />
                                    </div>
                                </div>
                            </>
                        )}

                        {/* ABA DE PRESETS */}
                        {(activeTab as any) === 'presets' && selectedText && (
                            <div className="space-y-3">
                                {/* Search */}
                                <input
                                    type="text"
                                    placeholder="Buscar presets..."
                                    value={presetSearch}
                                    onChange={e => setPresetSearch(e.target.value.toLowerCase())}
                                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-white text-xs"
                                />

                                {/* Categories */}
                                <div className="flex gap-1 flex-wrap">
                                    <button
                                        onClick={() => setPresetCategory(null)}
                                        className={`px-2 py-1 rounded text-xs font-medium transition-all ${
                                            presetCategory === null
                                                ? 'bg-sky-600 text-white'
                                                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                                        }`}
                                    >
                                        Todos
                                    </button>
                                    {Object.entries(PRESET_CATEGORIES_PREMIUM).map(([catKey, catInfo]) => (
                                        <button
                                            key={catKey}
                                            onClick={() => setPresetCategory(catKey)}
                                            className={`px-2 py-1 rounded text-xs font-medium transition-all ${
                                                presetCategory === catKey
                                                    ? 'bg-sky-600 text-white'
                                                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                                            }`}
                                        >
                                            {catInfo.icon} {catInfo.label}
                                        </button>
                                    ))}
                                </div>

                                {/* Grid de Presets */}
                                <div className="grid grid-cols-3 gap-2 max-h-96 overflow-y-auto">
                                    {TEXT_PRESETS.filter(preset => {
                                        const matchesSearch =
                                            preset.name.toLowerCase().includes(presetSearch) ||
                                            (preset.tags && preset.tags.some(tag => tag.includes(presetSearch)));
                                        const matchesCategory = presetCategory === null || preset.category === presetCategory;
                                        return matchesSearch && matchesCategory;
                                    }).map(preset => (
                                        <button
                                            key={preset.id}
                                            onClick={() => { updateText(selectedId!, preset.style); saveToHistory(); }}
                                            className="p-2 rounded-lg border border-slate-700 hover:border-sky-500 hover:bg-slate-700/50 transition-all text-center relative overflow-hidden group"
                                            style={{ backgroundColor: '#0f172a' }}
                                            title={preset.name}
                                        >
                                            <span style={{
                                                fontFamily: preset.style.fontFamily,
                                                color: preset.style.color,
                                                fontWeight: preset.style.fontWeight || 700,
                                                fontSize: '14px',
                                                textShadow: preset.style.shadow ? `${preset.style.shadow.offsetX}px ${preset.style.shadow.offsetY}px ${preset.style.shadow.blur}px ${preset.style.shadow.color}` : 'none',
                                                WebkitTextStroke: preset.style.strokeWidth ? `${preset.style.strokeWidth}px ${preset.style.strokeColor || '#000'}` : 'none'
                                            }} className="block">
                                                Abc
                                            </span>
                                            <div className="text-[9px] text-slate-500 mt-1 uppercase tracking-wider truncate">{preset.name}</div>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* ABA DE COMBOS */}
                        {(activeTab as any) === 'combos' && selectedText && (
                            <div className="space-y-3">
                                {/* Categories */}
                                <div className="flex gap-1 flex-wrap">
                                    <button
                                        onClick={() => setComboCategory(null)}
                                        className={`px-2 py-1 rounded text-xs font-medium transition-all ${
                                            comboCategory === null
                                                ? 'bg-sky-600 text-white'
                                                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                                        }`}
                                    >
                                        Todos
                                    </button>
                                    {Object.entries(COMBO_CATEGORIES).map(([catKey, catInfo]) => (
                                        <button
                                            key={catKey}
                                            onClick={() => setComboCategory(catKey)}
                                            className={`px-2 py-1 rounded text-xs font-medium transition-all ${
                                                comboCategory === catKey
                                                    ? 'bg-sky-600 text-white'
                                                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                                            }`}
                                            title={catInfo.description}
                                        >
                                            {catInfo.icon} {catInfo.label}
                                        </button>
                                    ))}
                                </div>

                                {/* Grid de Combos */}
                                <div className="space-y-2 max-h-96 overflow-y-auto">
                                    {PRESET_COMBOS.filter(combo => 
                                        comboCategory === null || combo.category === comboCategory
                                    ).map(combo => (
                                        <button
                                            key={combo.id}
                                            onClick={() => {
                                                // Apply all layers from combo
                                                const comboLayers = combo.layers;
                                                const firstTitle = comboLayers.find(l => l.type === 'title');
                                                if (firstTitle && selectedId) {
                                                    updateText(selectedId, firstTitle.style);
                                                    saveToHistory();
                                                }
                                            }}
                                            className="w-full p-3 rounded-lg border border-slate-700 hover:border-sky-500 hover:bg-slate-700/50 transition-all text-left relative overflow-hidden group"
                                            style={{ backgroundColor: '#0f172a' }}
                                            title={combo.description}
                                        >
                                            <div className="flex items-start gap-3">
                                                {/* Color Preview */}
                                                <div 
                                                    className="w-12 h-12 rounded-lg flex-shrink-0"
                                                    style={{ backgroundColor: combo.thumbnail }}
                                                />
                                                {/* Combo Info */}
                                                <div className="flex-1 min-w-0">
                                                    <div className="font-medium text-slate-200 text-sm truncate">{combo.name}</div>
                                                    <div className="text-[11px] text-slate-400 mt-0.5">{combo.description}</div>
                                                    <div className="text-[10px] text-slate-500 mt-1 flex gap-1 flex-wrap">
                                                        {combo.layers.map(layer => (
                                                            <span key={layer.type} className="bg-slate-800 px-1.5 py-0.5 rounded">
                                                                {layer.type === 'title' ? 'Título' : layer.type === 'subtitle' ? 'Subtítulo' : 'CTA'}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                        </button>
                                    ))}
                                </div>

                                <div className="text-[11px] text-slate-500 mt-4 p-2 bg-slate-800/50 rounded">
                                    💡 Dica: Clique em um combo para aplicar seu estilo de título. Você pode criar múltiplas camadas de texto e aplicar diferentes estilos do combo a cada uma.
                                </div>
                            </div>
                        )}

                        {activeTab === 'design' && selectedShape && (
                            <>
                                <ColorPicker label="Cor de Preenchimento" color={selectedShape.fillColor} onChange={c => { updateShape(selectedId!, { fillColor: c }); saveToHistory(); }} />
                                <ColorPicker label="Cor da Borda" color={selectedShape.strokeColor} onChange={c => { updateShape(selectedId!, { strokeColor: c }); saveToHistory(); }} />
                                <SliderInput label="Espessura da Borda" value={selectedShape.strokeWidth} onChange={v => updateShape(selectedId!, { strokeWidth: v })} min={0} max={20} />
                                <SliderInput label="Opacidade" value={selectedShape.opacity * 100} onChange={v => updateShape(selectedId!, { opacity: v / 100 })} min={0} max={100} unit="%" />
                                {selectedShape.type === 'rectangle' && (
                                    <SliderInput label="Arredondamento" value={selectedShape.borderRadius || 0} onChange={v => updateShape(selectedId!, { borderRadius: v })} min={0} max={50} />
                                )}
                            </>
                        )}

                        {activeTab === 'design' && selectedImage && (
                            <>
                                <h3 className="text-sm font-medium text-slate-300 mb-2">Imagem</h3>
                                <SliderInput
                                    label="Opacidade"
                                    value={selectedImage.opacity * 100}
                                    onChange={v => updateImage(selectedId!, { opacity: v / 100 })}
                                    min={0} max={100} unit="%"
                                />
                                <div className="grid grid-cols-2 gap-2">
                                    <button
                                        onClick={() => { updateImage(selectedId!, { flipX: !selectedImage.flipX }); requestHistorySave(); }}
                                        className="py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm"
                                    >
                                        Inverter X
                                    </button>
                                    <button
                                        onClick={() => { updateImage(selectedId!, { flipY: !selectedImage.flipY }); requestHistorySave(); }}
                                        className="py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm"
                                    >
                                        Inverter Y
                                    </button>
                                </div>
                                <button onClick={requestHistorySave} className="w-full py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm font-medium">
                                    Aplicar
                                </button>
                            </>
                        )}

                        {activeTab === 'design' && !selectedId && activeTool === 'shape' && (
                            <div className="space-y-3">
                                <h3 className="text-sm font-semibold text-slate-300">Adicionar Forma</h3>
                                <div className="grid grid-cols-3 gap-2">
                                    <button onClick={() => addShape('rectangle')} className="aspect-square bg-slate-800 hover:bg-slate-700 rounded-lg flex items-center justify-center">
                                        <div className="w-8 h-8 border-2 border-sky-400 rounded" />
                                    </button>
                                    <button onClick={() => addShape('circle')} className="aspect-square bg-slate-800 hover:bg-slate-700 rounded-lg flex items-center justify-center">
                                        <div className="w-8 h-8 border-2 border-sky-400 rounded-full" />
                                    </button>
                                </div>
                            </div>
                        )}

                        {activeTab === 'filters' && (
                            <>
                                <SliderInput label="Brilho" value={filters.brightness} onChange={v => setFilters({ ...filters, brightness: v })} min={0} max={200} unit="%" />
                                <SliderInput label="Contraste" value={filters.contrast} onChange={v => setFilters({ ...filters, contrast: v })} min={0} max={200} unit="%" />
                                <SliderInput label="Saturação" value={filters.saturate} onChange={v => setFilters({ ...filters, saturate: v })} min={0} max={200} unit="%" />
                                <SliderInput label="Desfoque" value={filters.blur || 0} onChange={v => setFilters({ ...filters, blur: v })} min={0} max={20} unit="px" />
                                <SliderInput label="Escala de Cinza" value={filters.grayscale || 0} onChange={v => setFilters({ ...filters, grayscale: v })} min={0} max={100} unit="%" />
                                <SliderInput label="Sépia" value={filters.sepia || 0} onChange={v => setFilters({ ...filters, sepia: v })} min={0} max={100} unit="%" />
                                <SliderInput label="Matiz" value={filters.hueRotate || 0} onChange={v => setFilters({ ...filters, hueRotate: v })} min={0} max={360} unit="°" />
                                <ColorPicker label="Sobreposição de Cor" color={filters.overlayColor} onChange={c => setFilters({ ...filters, overlayColor: c })} />
                                <button onClick={saveToHistory} className="w-full py-2 bg-sky-600 hover:bg-sky-700 rounded-lg text-sm font-medium">
                                    Aplicar Filtros
                                </button>
                            </>
                        )}

                        {activeTab === 'layers' && (
                            <div className="space-y-2">
                                <h3 className="text-sm font-semibold text-slate-300 mb-3">Camadas ({layerOrder.length})</h3>
                                <div className="space-y-1">
                                    {[...layerOrder].reverse().map((layer, idx) => {
                                        const isSelected = layer.id === selectedId;
                                        const isVis = isLayerVisible(layer.id);
                                        const isLock = isLayerLocked(layer.id);
                                        let icon = <IconText className="w-4 h-4 text-slate-400" />;
                                        let label = '';
                                        if (layer.type === 'text') {
                                            const t = textOverlays.find(x => x.id === layer.id);
                                            label = t ? t.text.substring(0, 20) : 'Texto';
                                            icon = <IconText className="w-4 h-4 text-slate-400" />;
                                        } else if (layer.type === 'shape') {
                                            const s = shapeOverlays.find(x => x.id === layer.id);
                                            label = s ? s.type : 'Forma';
                                            icon = <IconShape className="w-4 h-4 text-slate-400" />;
                                        } else if (layer.type === 'image') {
                                            label = 'Imagem';
                                            icon = <IconImage className="w-4 h-4 text-slate-400" />;
                                        }
                                        return (
                                            <div
                                                key={layer.id}
                                                draggable
                                                onDragStart={e => {
                                                    e.dataTransfer.effectAllowed = 'move';
                                                    e.dataTransfer.setData('text/plain', String(layerOrder.length - 1 - idx));
                                                }}
                                                onDragOver={e => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; }}
                                                onDrop={e => {
                                                    e.preventDefault();
                                                    const fromIdx = parseInt(e.dataTransfer.getData('text/plain'), 10);
                                                    const toIdx = layerOrder.length - 1 - idx;
                                                    if (fromIdx === toIdx) return;
                                                    const newOrder = [...layerOrder];
                                                    const [moved] = newOrder.splice(fromIdx, 1);
                                                    newOrder.splice(toIdx, 0, moved);
                                                    setLayerOrder(newOrder);
                                                    requestHistorySave();
                                                }}
                                                onClick={() => { setSelectedId(layer.id); setSelectedType(layer.type); }}
                                                className={`p-2 rounded-lg cursor-move flex items-center gap-2 ${isSelected ? 'bg-sky-900/50 border border-sky-500' : 'bg-slate-800 hover:bg-slate-700'}`}
                                            >
                                                {icon}
                                                <span className="text-xs truncate flex-1">{label}</span>
                                                <button onClick={e => { e.stopPropagation(); toggleLayerVisible(layer.id); }} className="p-1 hover:bg-slate-600 rounded" title={isVis ? 'Ocultar' : 'Mostrar'}>
                                                    {isVis ? <IconEye className="w-4 h-4" /> : <IconEyeSlash className="w-4 h-4" />}
                                                </button>
                                                <button onClick={e => { e.stopPropagation(); toggleLayerLocked(layer.id); }} className="p-1 hover:bg-slate-600 rounded" title={isLock ? 'Desbloquear' : 'Bloquear'}>
                                                    {isLock ? <IconLockClosed className="w-4 h-4" /> : <IconLockOpen className="w-4 h-4" />}
                                                </button>
                                                <button onClick={e => { e.stopPropagation(); duplicateSelected(layer.id, layer.type); }} className="p-1 hover:bg-slate-600 rounded" title="Duplicar">
                                                    <IconCopy className="w-4 h-4" />
                                                </button>
                                                <button onClick={e => { e.stopPropagation(); deleteSelected(layer.id, layer.type); }} className="p-1 hover:bg-slate-600 rounded text-red-400" title="Excluir">
                                                    <IconTrash className="w-4 h-4" />
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                                {selectedId && (
                                    <div className="pt-2 border-t border-slate-700 space-y-1">
                                        <button onClick={() => { bringToFront(); requestHistorySave(); }} className="w-full py-1.5 bg-slate-800 hover:bg-slate-700 rounded text-xs">Trazer para Frente</button>
                                        <button onClick={() => { bringForward(); requestHistorySave(); }} className="w-full py-1.5 bg-slate-800 hover:bg-slate-700 rounded text-xs">Avançar</button>
                                        <button onClick={() => { sendBackward(); requestHistorySave(); }} className="w-full py-1.5 bg-slate-800 hover:bg-slate-700 rounded text-xs">Recuar</button>
                                        <button onClick={() => { sendToBack(); requestHistorySave(); }} className="w-full py-1.5 bg-slate-800 hover:bg-slate-700 rounded text-xs">Enviar para Trás</button>
                                    </div>
                                )}
                            </div>
                        )}

                        {activeTab === 'ai' && selectedText && (
                            <div className="space-y-4">
                                <button
                                    onClick={generateAIStyles}
                                    disabled={isGeneratingAI}
                                    className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-lg text-white font-medium flex items-center justify-center gap-2 disabled:opacity-50"
                                >
                                    {isGeneratingAI ? <IconArrowPath className="w-5 h-5 animate-spin" /> : <IconSparkles className="w-5 h-5" />}
                                    {isGeneratingAI ? 'Gerando...' : 'Gerar Estilos com IA'}
                                </button>
                                {aiStyles.length > 0 && (
                                    <div className="grid grid-cols-2 gap-2">
                                        {aiStyles.map((style, i) => (
                                            <button
                                                key={i}
                                                onClick={() => { updateText(selectedId!, style); saveToHistory(); }}
                                                className="p-3 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs border border-slate-700 overflow-hidden"
                                                style={{ fontFamily: style.fontFamily, color: style.color, backgroundColor: style.backgroundColor }}
                                            >
                                                Estilo {i + 1}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div >
    );
};

export default CanvaEditor;
