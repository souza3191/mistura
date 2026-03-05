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
} from 'lucide-react';
import { CanvasRef } from './Canvas';
import { CANVAS_PRESETS, CanvasSize } from '../types';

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
        link.download = 'textcraft-export.png';
        link.href = dataUrl;
        link.click();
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
    <div className="bg-[#16161e] border-b border-gray-700/50 px-4 py-2">
      <div className="flex items-center justify-between gap-4">
        {/* Left Section */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 mr-4">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">T</span>
            </div>
            <span className="text-white font-semibold">TextCraft</span>
          </div>

          <button
            onClick={onAddLayer}
            className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            Novo Texto
          </button>

          <div className="h-6 w-px bg-gray-700 mx-2" />

          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg text-sm transition-colors"
          >
            <ImagePlus className="w-4 h-4" />
            Imagem de Fundo
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />

          <div className="h-6 w-px bg-gray-700 mx-2" />

          <button
            onClick={onUndo}
            disabled={!canUndo}
            className="p-1.5 hover:bg-gray-800 disabled:opacity-30 disabled:cursor-not-allowed rounded-lg transition-colors"
            title="Desfazer"
          >
            <Undo2 className="w-4 h-4 text-gray-400" />
          </button>
          <button
            onClick={onRedo}
            disabled={!canRedo}
            className="p-1.5 hover:bg-gray-800 disabled:opacity-30 disabled:cursor-not-allowed rounded-lg transition-colors"
            title="Refazer"
          >
            <Redo2 className="w-4 h-4 text-gray-400" />
          </button>

          <button
            onClick={onClear}
            className="p-1.5 hover:bg-red-600/20 rounded-lg transition-colors group"
            title="Limpar tudo"
          >
            <Trash2 className="w-4 h-4 text-gray-400 group-hover:text-red-400" />
          </button>
        </div>

        {/* Center - Canvas Size */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">Tamanho:</span>
          <div className="flex gap-1">
            {CANVAS_PRESETS.slice(0, 5).map((preset) => (
              <button
                key={preset.name}
                onClick={() => onSetCanvasSize(preset)}
                className={`flex items-center gap-1.5 px-2 py-1 rounded text-xs transition-colors ${
                  canvasSize.width === preset.width && canvasSize.height === preset.height
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-800/50 text-gray-400 hover:bg-gray-700 hover:text-white'
                }`}
                title={`${preset.name} (${preset.width}x${preset.height})`}
              >
                {preset.name.includes('Instagram') ? (
                  <Instagram className="w-3 h-3" />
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
          <div className="text-xs text-gray-500">
            {canvasSize.width} × {canvasSize.height}
          </div>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white rounded-lg text-sm font-medium transition-all shadow-lg shadow-green-600/20"
          >
            <Download className="w-4 h-4" />
            Exportar PNG
          </button>
        </div>
      </div>
    </div>
  );
}
