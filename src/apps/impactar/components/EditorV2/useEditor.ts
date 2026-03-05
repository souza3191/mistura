import { useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { EditorState, TextLayer, TextPreset, CANVAS_PRESETS } from './types';

const defaultStyle: TextLayer['style'] = {
    fontFamily: 'Inter, sans-serif',
    fontSize: 48,
    fontWeight: 600,
    color: '#FFFFFF',
    gradient: {
        enabled: false,
        colors: ['#FFFFFF', '#E0E0E0'],
        type: 'linear',
        angle: 90,
    },
    backgroundColor: 'transparent',
    backgroundOpacity: 1,
    opacity: 1,
    textShadow: {
        enabled: true,
        x: 2,
        y: 4,
        blur: 8,
        color: 'rgba(0,0,0,0.5)',
    },
    letterSpacing: 0,
    lineHeight: 1.2,
    textAlign: 'center',
    textTransform: 'none',
    textStroke: {
        enabled: false,
        width: 2,
        color: '#000000',
    },
    rotation: 0,
};

export function useEditor() {
    const [state, setState] = useState<EditorState>({
        layers: [],
        selectedLayerId: null,
        backgroundImage: null,
        canvasSize: CANVAS_PRESETS[0],
        zoom: 1,
        pan: { x: 0, y: 0 },
        history: [[]],
        historyIndex: 0,
    });

    const selectedLayer = state.layers.find(l => l.id === state.selectedLayerId) || null;

    const saveToHistory = useCallback((layers: TextLayer[]) => {
        setState(prev => {
            const newHistory = prev.history.slice(0, prev.historyIndex + 1);
            newHistory.push(JSON.parse(JSON.stringify(layers)));
            return {
                ...prev,
                history: newHistory,
                historyIndex: newHistory.length - 1,
            };
        });
    }, []);

    const setZoom = useCallback((zoom: number) => {
        setState(prev => ({ ...prev, zoom: Math.max(0.1, Math.min(3, zoom)) }));
    }, []);

    const setPan = useCallback((pan: { x: number; y: number }) => {
        setState(prev => ({ ...prev, pan }));
    }, []);
    // ... (rest of the file remains same, adding setters to return)

    const addLayer = useCallback((preset?: TextPreset) => {
        const presetStyle = preset?.style || {};

        // Garantir que o fundo seja transparente para não ocultar a imagem de fundo
        const safeStyle: TextLayer['style'] = {
            ...defaultStyle,
            ...presetStyle,
            backgroundColor: 'transparent',
            backgroundOpacity: 1,
        };

        const newLayer: TextLayer = {
            id: preset?.id || uuidv4(),
            text: preset?.text || 'Novo Texto',
            x: (preset as any)?.x !== undefined ? (preset as any).x : 100,
            y: (preset as any)?.y !== undefined ? (preset as any).y : (100 + state.layers.length * 50),
            width: (preset as any)?.width || 400,
            height: (preset as any)?.height || 100,
            style: safeStyle,
            zIndex: state.layers.length + 1,
            locked: false,
            visible: true,
        };

        setState(prev => ({
            ...prev,
            layers: [...prev.layers, newLayer],
            selectedLayerId: newLayer.id,
        }));

        saveToHistory([...state.layers, newLayer]);
    }, [state.layers, saveToHistory]);

    const updateLayer = useCallback((id: string, updates: Partial<TextLayer>) => {
        setState(prev => {
            const newLayers = prev.layers.map(layer =>
                layer.id === id ? { ...layer, ...updates } : layer
            );
            return { ...prev, layers: newLayers };
        });
    }, []);

    const updateLayerStyle = useCallback((id: string, styleUpdates: Partial<TextLayer['style']>) => {
        setState(prev => {
            const newLayers = prev.layers.map(layer =>
                layer.id === id && !layer.locked
                    ? {
                        ...layer,
                        style: {
                            ...layer.style,
                            ...styleUpdates,
                        }
                    }
                    : layer
            );
            return { ...prev, layers: newLayers };
        });
    }, []);

    const deleteLayer = useCallback((id: string) => {
        setState(prev => {
            const newLayers = prev.layers.filter(layer => layer.id !== id);
            const newSelectedId = prev.selectedLayerId === id
                ? newLayers[newLayers.length - 1]?.id || null
                : prev.selectedLayerId;
            return { ...prev, layers: newLayers, selectedLayerId: newSelectedId };
        });
        saveToHistory(state.layers.filter(l => l.id !== id));
    }, [state.layers, saveToHistory]);

    const selectLayer = useCallback((id: string | null) => {
        setState(prev => ({ ...prev, selectedLayerId: id }));
    }, []);

    const duplicateLayer = useCallback((id: string) => {
        const layer = state.layers.find(l => l.id === id);
        if (!layer) return;

        const newLayer: TextLayer = {
            ...JSON.parse(JSON.stringify(layer)),
            id: uuidv4(),
            x: layer.x + 20,
            y: layer.y + 20,
            zIndex: Math.max(...state.layers.map(l => l.zIndex)) + 1,
        };

        const newLayers = [...state.layers, newLayer];
        setState(prev => ({
            ...prev,
            layers: newLayers,
            selectedLayerId: newLayer.id,
        }));
        saveToHistory(newLayers);
    }, [state.layers, saveToHistory]);

    const moveLayerUp = useCallback((id: string) => {
        setState(prev => {
            const index = prev.layers.findIndex(l => l.id === id);
            if (index >= prev.layers.length - 1) return prev;

            const newLayers = [...prev.layers];
            [newLayers[index], newLayers[index + 1]] = [newLayers[index + 1], newLayers[index]];

            // Update z-index
            newLayers.forEach((layer, i) => {
                layer.zIndex = i + 1;
            });

            return { ...prev, layers: newLayers };
        });
    }, []);

    const moveLayerDown = useCallback((id: string) => {
        setState(prev => {
            const index = prev.layers.findIndex(l => l.id === id);
            if (index <= 0) return prev;

            const newLayers = [...prev.layers];
            [newLayers[index], newLayers[index - 1]] = [newLayers[index - 1], newLayers[index]];

            newLayers.forEach((layer, i) => {
                layer.zIndex = i + 1;
            });

            return { ...prev, layers: newLayers };
        });
    }, []);

    const setBackgroundImage = useCallback((imageUrl: string | null) => {
        setState(prev => ({ ...prev, backgroundImage: imageUrl }));
    }, []);

    const setCanvasSize = useCallback((size: { width: number; height: number; name: string }) => {
        setState(prev => {
            const oldWidth = prev.canvasSize.width;
            const oldHeight = prev.canvasSize.height;
            const newWidth = size.width;
            const newHeight = size.height;

            if (oldWidth === newWidth && oldHeight === newHeight) {
                return { ...prev, canvasSize: size };
            }

            const scaleX = newWidth / oldWidth;
            const scaleY = newHeight / oldHeight;

            const newLayers = prev.layers.map(layer => ({
                ...layer,
                x: layer.x * scaleX,
                y: layer.y * scaleY,
            }));

            return {
                ...prev,
                canvasSize: size,
                layers: newLayers
            };
        });
    }, []);

    const undo = useCallback(() => {
        setState(prev => {
            if (prev.historyIndex <= 0) return prev;
            const newIndex = prev.historyIndex - 1;
            return {
                ...prev,
                layers: JSON.parse(JSON.stringify(prev.history[newIndex])),
                historyIndex: newIndex,
            };
        });
    }, []);

    const redo = useCallback(() => {
        setState(prev => {
            if (prev.historyIndex >= prev.history.length - 1) return prev;
            const newIndex = prev.historyIndex + 1;
            return {
                ...prev,
                layers: JSON.parse(JSON.stringify(prev.history[newIndex])),
                historyIndex: newIndex,
            };
        });
    }, []);

    const clearAll = useCallback(() => {
        setState(prev => ({
            ...prev,
            layers: [],
            selectedLayerId: null,
        }));
        saveToHistory([]);
    }, [saveToHistory]);

    return {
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
        setZoom,
        setPan,
    };
}
