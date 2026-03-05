import { useRef } from 'react';
import {
    Undo2,
    Redo2,
    Download,
    ImagePlus,
    Trash2,
    Plus,
    Monitor,
    Smartphone,
    Tablet,
    Instagram,
    Check,
    X
} from 'lucide-react';
import { CanvasRef } from './Canvas';
import { CANVAS_PRESETS, CanvasSize } from './types';

interface ToolbarProps {
    canvasRef: React.RefObject<CanvasRef | null>;
    canvasSize: CanvasSize;
    onAddLayer: () => void;
    onUndo: () => void;
    onRedo: () => void;
    onClear: () => void;
    onSetBackground: (imageUrl: string | null) => void;
    onSetCanvasSize: (size: CanvasSize) => void;
    hasSelectedLayer: boolean;
    canUndo: boolean;
    canRedo: boolean;
    onSave?: (dataUrl: string) => void;
    onCancel?: () => void;
}

export function Toolbar({
    canvasRef,
    canvasSize,
    onAddLayer,
    onUndo,
    onRedo,
    onClear,
    onSetBackground,
    onSetCanvasSize,
    canUndo,
    canRedo,
    onSave,
    onCancel
}: ToolbarProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                onSetBackground(event.target?.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleExport = async () => {
        if (canvasRef.current) {
            const dataUrl = await canvasRef.current.exportImage();
            if (dataUrl) {
                const link = document.createElement('a');
                link.download = 'impactar-export.png';
                link.href = dataUrl;
                link.click();
            }
        }
    };

    const handleSaveInternal = async () => {
        if (canvasRef.current && onSave) {
            const dataUrl = await canvasRef.current.exportImage();
            if (dataUrl) {
                onSave(dataUrl);
            }
        }
    };

    const getSizeIcon = (size: { width: number; height: number }) => {
        const ratio = size.width / size.height;
        if (ratio > 1.3) return <Monitor className="w-4 h-4" />;
        if (ratio < 0.8) return <Smartphone className="w-4 h-4" />;
        return <Tablet className="w-4 h-4" />;
    };

    return (
        <div className="bg-slate-900/90 border-b border-slate-800/50 px-4 py-2.5 backdrop-blur-sm">
            <div className="flex items-center justify-between gap-4">
                {/* Left Section */}
                <div className="flex items-center gap-3">
                    {onCancel && (
                        <button
                            onClick={onCancel}
                            className="p-2 hover:bg-gray-800 rounded-lg transition-all hover:scale-105 mr-2 group"
                            title="Cancelar edição (Esc)"
                        >
                            <X className="w-5 h-5 text-gray-400 group-hover:text-red-400" />
                        </button>
                    )}

                    <div className="flex items-center gap-2 mr-4 px-3 py-1.5 bg-gradient-to-r from-slate-800 to-slate-900 rounded-lg border border-slate-700/50">
                        <div className="w-7 h-7 bg-gradient-to-br from-brand-trgOrange to-orange-600 rounded-lg flex items-center justify-center shadow-lg shadow-orange-500/20">
                            <span className="text-white font-bold text-sm">T</span>
                        </div>
                        <span className="text-white font-semibold hidden md:inline text-sm">TextCraft</span>
                    </div>

                    {/* Edição */}
                    <div className="flex items-center gap-1.5 bg-slate-800/50 rounded-lg p-1">
                        <button
                            onClick={onAddLayer}
                            className="flex items-center gap-2 px-3 py-1.5 bg-brand-trgOrange hover:bg-orange-600 text-white rounded-md text-sm font-medium transition-all hover:shadow-lg shadow-orange-500/20 hover:scale-105"
                            title="Adicionar camada de texto"
                        >
                            <Plus className="w-4 h-4" />
                            <span className="hidden sm:inline">Texto</span>
                        </button>

                        <button
                            onClick={() => fileInputRef.current?.click()}
                            className="flex items-center gap-2 px-3 py-1.5 hover:bg-gray-700 text-gray-300 rounded-md text-sm transition-all hover:scale-105"
                            title="Alterar imagem de fundo"
                        >
                            <ImagePlus className="w-4 h-4" />
                            <span className="hidden sm:inline">Fundo</span>
                        </button>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="hidden"
                        />
                    </div>

                    <div className="h-7 w-px bg-gradient-to-b from-transparent via-gray-700 to-transparent" />

                    {/* Histórico */}
                    <div className="flex items-center gap-0.5 bg-slate-800/50 rounded-lg p-1">
                        <button
                            onClick={onUndo}
                            disabled={!canUndo}
                            className="p-2 hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed rounded-md transition-all hover:scale-110 group"
                            title="Desfazer (Ctrl+Z)"
                        >
                            <Undo2 className="w-4 h-4 text-gray-400 group-hover:text-blue-400" />
                        </button>
                        <button
                            onClick={onRedo}
                            disabled={!canRedo}
                            className="p-2 hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed rounded-md transition-all hover:scale-110 group"
                            title="Refazer (Ctrl+Y)"
                        >
                            <Redo2 className="w-4 h-4 text-gray-400 group-hover:text-blue-400" />
                        </button>
                    </div>

                    <button
                        onClick={onClear}
                        className="p-2 hover:bg-red-600/20 rounded-lg transition-all hover:scale-110 group"
                        title="Limpar tudo"
                    >
                        <Trash2 className="w-4 h-4 text-gray-400 group-hover:text-red-400 transition-colors" />
                    </button>
                </div>

                {/* Center - Canvas Size (Visible on Desktop) */}
                <div className="hidden lg:flex items-center gap-3 px-4 py-2 bg-slate-800/30 rounded-lg border border-slate-700/30">
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Tamanho:</span>
                    <div className="flex gap-1.5">
                        {CANVAS_PRESETS.slice(0, 5).map((preset) => (
                            <button
                                key={preset.name}
                                onClick={() => onSetCanvasSize(preset)}
                                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-all ${canvasSize.width === preset.width && canvasSize.height === preset.height
                                    ? 'bg-brand-trgWine text-white shadow-lg shadow-red-900/30 scale-105'
                                    : 'bg-slate-700/50 text-gray-300 hover:bg-slate-600 hover:text-white hover:scale-105'
                                    }`}
                                title={`${preset.name} (${preset.width}x${preset.height})`}
                            >
                                {preset.name.includes('Instagram') ? (
                                    <Instagram className="w-3.5 h-3.5" />
                                ) : (
                                    getSizeIcon(preset)
                                )}
                                <span className="hidden xl:inline">{preset.name.replace('Instagram ', '')}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Right Section */}
                <div className="flex items-center gap-2">
                    <button
                        onClick={handleExport}
                        className="hidden sm:flex items-center gap-2 px-4 py-2 bg-slate-800/50 hover:bg-slate-700 text-gray-300 hover:text-white rounded-lg text-sm border border-slate-700/50 transition-all hover:scale-105 hover:shadow-lg"
                        title="Exportar como PNG"
                    >
                        <Download className="w-4 h-4" />
                        <span>Exportar PNG</span>
                    </button>

                    {onSave && (
                        <button
                            onClick={handleSaveInternal}
                            className="flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-brand-trgWine to-red-800 hover:from-red-700 hover:to-red-900 text-white rounded-lg text-sm font-bold transition-all shadow-lg shadow-red-900/30 hover:shadow-red-900/50 hover:scale-105"
                            title="Salvar e concluir edição (Ctrl+S)"
                        >
                            <Check className="w-5 h-5" />
                            <span>Concluir</span>
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
