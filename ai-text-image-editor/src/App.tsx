import React, { useRef, useState } from 'react';
import { useEditor } from './hooks/useEditor';
import { Canvas, CanvasRef } from './components/Canvas';
import { Toolbar } from './components/Toolbar';
import { PresetPanel } from './components/PresetPanel';
import { LayerPanel } from './components/LayerPanel';
import { StylePanel } from './components/StylePanel';
import { MagicWizard } from './components/MagicWizard';
import { TextPreset } from './types';
import { Layers, Palette, LayoutGrid, X } from 'lucide-react';

export function App() {
  const canvasRef = useRef<CanvasRef>(null);
  const [activeTab, setActiveTab] = useState<'presets' | 'layers' | 'style'>('presets');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showWizard, setShowWizard] = useState(false);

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
    setCanvasSize,
    undo,
    redo,
    clearAll,
  } = useEditor();

  const handleAddPreset = (preset: TextPreset) => {
    if (state.selectedLayerId) {
      updateLayerStyle(state.selectedLayerId, preset.style);
    } else {
      addLayer(preset);
    }
  };

  const handleToggleVisibility = (id: string, visible: boolean) => {
    updateLayer(id, { visible });
  };

  const handleToggleLock = (id: string, locked: boolean) => {
    updateLayer(id, { locked });
  };

  // Force canvas recalculation when sidebar opens/closes
  React.useEffect(() => {
    // Wait for transition to complete before recalculating
    const timer = setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
    }, 300);
    
    return () => clearTimeout(timer);
  }, [sidebarOpen]);

  // Keyboard shortcuts
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in an input or textarea
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }

      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (state.selectedLayerId) {
          deleteLayer(state.selectedLayerId);
        }
      }

      if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
        e.preventDefault();
        if (state.selectedLayerId) {
          duplicateLayer(state.selectedLayerId);
        }
      }

      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
      }

      if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
        e.preventDefault();
        redo();
      }

      // Arrow keys for movement
      if (state.selectedLayerId) {
        const layer = state.layers.find((l) => l.id === state.selectedLayerId);
        if (layer && !layer.locked) {
          const shift = e.shiftKey ? 10 : 1;
          if (e.key === 'ArrowUp') {
            e.preventDefault();
            updateLayer(layer.id, { y: layer.y - shift });
          } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            updateLayer(layer.id, { y: layer.y + shift });
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            updateLayer(layer.id, { x: layer.x - shift });
          } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            updateLayer(layer.id, { x: layer.x + shift });
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [state.selectedLayerId, state.layers, deleteLayer, duplicateLayer, undo, redo, updateLayer]);

  return (
    <div className="h-screen flex flex-col bg-[#0d0d14] text-white overflow-hidden">
      {/* Google Fonts */}
      <link
        href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Poppins:wght@300;400;500;600;700;800;900&family=Montserrat:wght@300;400;500;600;700;800;900&family=Playfair+Display:wght@400;500;600;700&family=Roboto:wght@300;400;500;700&family=Open+Sans:wght@300;400;500;600;700&family=Lato:wght@300;400;700;900&family=Oswald:wght@300;400;500;600;700&family=Raleway:wght@300;400;500;600;700&family=Bebas+Neue&family=Pacifico&family=Dancing+Script:wght@400;500;600;700&display=swap"
        rel="stylesheet"
      />

      {/* Toolbar */}
      <Toolbar
        canvasRef={canvasRef}
        canvasSize={state.canvasSize}
        onAddLayer={() => addLayer()}
        onUndo={undo}
        onRedo={redo}
        onClear={clearAll}
        onSetBackground={setBackgroundImage}
        onSetCanvasSize={setCanvasSize}
        hasSelectedLayer={!!selectedLayer}
        canUndo={state.historyIndex > 0}
        canRedo={state.historyIndex < state.history.length - 1}
      />

      {/* Main Content */}
      <div style={{ display: 'flex', overflow: 'hidden', flex: '1', width: '100%', position: 'relative' }}>
        {/* Left Sidebar - Presets */}
        <div
          className={`${sidebarOpen ? 'w-80' : 'w-0'
            } bg-[#12121a] border-r border-gray-700/50 flex flex-col overflow-hidden shrink-0 relative`}
          style={{
            transition: 'width 300ms ease-in-out',
          }}
        >
          {/* Tab Navigation */}
          <div className="flex border-b border-gray-700/50">
            <button
              onClick={() => setActiveTab('presets')}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition-colors ${activeTab === 'presets'
                ? 'text-blue-400 border-b-2 border-blue-500 bg-blue-500/10'
                : 'text-gray-400 hover:text-white'
                }`}
            >
              <LayoutGrid className="w-4 h-4" />
              Presets
            </button>
            <button
              onClick={() => setActiveTab('layers')}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition-colors ${activeTab === 'layers'
                ? 'text-blue-400 border-b-2 border-blue-500 bg-blue-500/10'
                : 'text-gray-400 hover:text-white'
                }`}
            >
              <Layers className="w-4 h-4" />
              Camadas
            </button>
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-hidden">
            {activeTab === 'presets' && (
              <PresetPanel
                onAddPreset={handleAddPreset}
                onOpenWizard={() => setShowWizard(true)}
              />
            )}
            {activeTab === 'layers' && (
              <div className="p-4 h-full overflow-y-auto">
                <LayerPanel
                  layers={state.layers}
                  selectedLayerId={state.selectedLayerId}
                  onSelectLayer={selectLayer}
                  onDeleteLayer={deleteLayer}
                  onDuplicateLayer={duplicateLayer}
                  onToggleVisibility={handleToggleVisibility}
                  onToggleLock={handleToggleLock}
                  onMoveUp={moveLayerUp}
                  onMoveDown={moveLayerDown}
                />
              </div>
            )}
          </div>

          {/* Toggle Sidebar Button */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="w-full px-4 py-2 bg-gray-800/50 hover:bg-gray-700 border-t border-gray-700/50 flex items-center justify-center gap-2 text-xs text-gray-400 hover:text-white transition-colors"
          >
            {sidebarOpen ? (
              <>
                <X className="w-4 h-4" />
                <span>Fechar</span>
              </>
            ) : (
              <>
                <LayoutGrid className="w-4 h-4" />
                <span>Menu</span>
              </>
            )}
          </button>
        </div>

        {/* Toggle Sidebar Button - When Sidebar Closed */}
        {!sidebarOpen && (
          <button
            onClick={() => setSidebarOpen(true)}
            className="w-12 flex-shrink-0 bg-gray-800 hover:bg-gray-700 border-r border-gray-700/50 flex items-center justify-center transition-colors flex-col gap-1 group"
            title="Abrir menu"
          >
            <LayoutGrid className="w-4 h-4 text-gray-400 group-hover:text-white" />
            <span className="text-[8px] text-gray-500 group-hover:text-gray-300">Menu</span>
          </button>
        )}

        {/* Canvas */}
        <div style={{ display: 'flex', flexDirection: 'column', flex: '1', overflow: 'hidden', minWidth: '0', height: '100%', width: '100%' }}>
          <Canvas
            ref={canvasRef}
            layers={state.layers}
            selectedLayerId={state.selectedLayerId}
            backgroundImage={state.backgroundImage}
            canvasSize={state.canvasSize}
            onSelectLayer={selectLayer}
            onUpdateLayer={updateLayer}
          />
        </div>

        {/* Right Sidebar - Style Panel */}
        {selectedLayer && (
          <div className="w-80 bg-[#12121a] border-l border-gray-700/50 flex flex-col overflow-hidden shrink-0">
            <div className="px-4 py-3 border-b border-gray-700/50 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Palette className="w-4 h-4" />
                Editar Estilo
              </h3>
              <button
                onClick={() => selectLayer(null)}
                className="p-1 hover:bg-gray-700 rounded transition-colors"
              >
                <X className="w-4 h-4 text-gray-400" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <StylePanel
                layer={selectedLayer}
                onUpdateStyle={(updates) => updateLayerStyle(selectedLayer.id, updates)}
                onUpdateLayer={(updates) => updateLayer(selectedLayer.id, updates)}
              />
            </div>
          </div>
        )}
      </div>

      {/* Status Bar */}
      <div className="bg-[#0a0a0f] border-t border-gray-700/50 px-4 py-1.5 flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center gap-4">
          <span>{state.layers.length} camada(s)</span>
          {selectedLayer && (
            <span className="text-blue-400">
              Selecionada: {selectedLayer.text.split('\n')[0].slice(0, 30)}...
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span>TextCraft Editor</span>
          <span>•</span>
          <span>Duplo clique para editar texto</span>
        </div>
      </div>

      {/* Magic Wizard Modal */}
      <MagicWizard
        isOpen={showWizard}
        onClose={() => setShowWizard(false)}
        onCreate={(layers, backgroundUrl) => {
          // Adiciona todas as camadas do wizard
          layers.forEach((layer, index) => {
            setTimeout(() => {
              addLayer({
                id: layer.id,
                name: layer.text.slice(0, 20),
                category: 'motivacional' as any,
                preview: layer.text.slice(0, 30),
                text: layer.text,
                style: layer.style,
                tags: [],
                // Passando as coordenadas e dimensões calculadas
                x: layer.x,
                y: layer.y,
                width: layer.width,
                height: layer.height,
              } as any);
            }, index * 100);
          });
          // Define o background se fornecido
          if (backgroundUrl) {
            setBackgroundImage(backgroundUrl);
          }
        }}
      />
    </div>
  );
}
