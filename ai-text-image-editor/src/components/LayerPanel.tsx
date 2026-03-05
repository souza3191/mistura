import {
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Trash2,
  Copy,
  ChevronUp,
  ChevronDown,
  Type,
} from 'lucide-react';
import { TextLayer } from '../types';

interface LayerPanelProps {
  layers: TextLayer[];
  selectedLayerId: string | null;
  onSelectLayer: (id: string | null) => void;
  onDeleteLayer: (id: string) => void;
  onDuplicateLayer: (id: string) => void;
  onToggleVisibility: (id: string, visible: boolean) => void;
  onToggleLock: (id: string, locked: boolean) => void;
  onMoveUp: (id: string) => void;
  onMoveDown: (id: string) => void;
}

export function LayerPanel({
  layers,
  selectedLayerId,
  onSelectLayer,
  onDeleteLayer,
  onDuplicateLayer,
  onToggleVisibility,
  onToggleLock,
  onMoveUp,
  onMoveDown,
}: LayerPanelProps) {
  const sortedLayers = [...layers].sort((a, b) => b.zIndex - a.zIndex);

  return (
    <div className="bg-[#1e1e2e] rounded-xl border border-gray-700/50 overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-700/50">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <Type className="w-4 h-4" />
          Camadas ({layers.length})
        </h3>
      </div>

      <div className="max-h-60 overflow-y-auto">
        {sortedLayers.length === 0 ? (
          <div className="p-4 text-center text-gray-500 text-sm">
            Nenhuma camada. Adicione um preset para começar.
          </div>
        ) : (
          sortedLayers.map((layer, index) => (
            <div
              key={layer.id}
              className={`group px-3 py-2 flex items-center gap-2 cursor-pointer transition-colors border-b border-gray-800/50 last:border-b-0 ${
                selectedLayerId === layer.id
                  ? 'bg-blue-600/20 border-l-2 border-l-blue-500'
                  : 'hover:bg-gray-800/50'
              }`}
              onClick={() => onSelectLayer(layer.id)}
            >
              <div className="flex-1 min-w-0">
                <div className="text-sm text-white truncate">
                  {layer.text.split('\n')[0]}
                </div>
                <div className="text-xs text-gray-500">
                  {layer.style.fontFamily.split(',')[0].replace(/"/g, '')}
                </div>
              </div>

              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onMoveUp(layer.id);
                  }}
                  className="p-1 hover:bg-gray-700 rounded transition-colors"
                  title="Mover para cima"
                  disabled={index === 0}
                >
                  <ChevronUp className="w-3 h-3 text-gray-400" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onMoveDown(layer.id);
                  }}
                  className="p-1 hover:bg-gray-700 rounded transition-colors"
                  title="Mover para baixo"
                  disabled={index === sortedLayers.length - 1}
                >
                  <ChevronDown className="w-3 h-3 text-gray-400" />
                </button>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleVisibility(layer.id, !layer.visible);
                }}
                className="p-1 hover:bg-gray-700 rounded transition-colors"
                title={layer.visible ? 'Ocultar' : 'Mostrar'}
              >
                {layer.visible ? (
                  <Eye className="w-4 h-4 text-gray-400" />
                ) : (
                  <EyeOff className="w-4 h-4 text-gray-600" />
                )}
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleLock(layer.id, !layer.locked);
                }}
                className="p-1 hover:bg-gray-700 rounded transition-colors"
                title={layer.locked ? 'Destravar' : 'Travar'}
              >
                {layer.locked ? (
                  <Lock className="w-4 h-4 text-yellow-500" />
                ) : (
                  <Unlock className="w-4 h-4 text-gray-400" />
                )}
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDuplicateLayer(layer.id);
                }}
                className="p-1 hover:bg-gray-700 rounded transition-colors"
                title="Duplicar"
              >
                <Copy className="w-4 h-4 text-gray-400" />
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteLayer(layer.id);
                }}
                className="p-1 hover:bg-red-600/20 rounded transition-colors"
                title="Excluir"
              >
                <Trash2 className="w-4 h-4 text-red-400" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
