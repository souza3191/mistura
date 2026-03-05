import React, { useRef, useState, useCallback, forwardRef, useImperativeHandle } from 'react';
import { TextLayer, CanvasSize } from './types';
import { TextLayerComponent } from './TextLayerComponent';

interface CanvasProps {
    layers: TextLayer[];
    selectedLayerId: string | null;
    backgroundImage: string | null;
    canvasSize: CanvasSize;
    onSelectLayer: (id: string | null) => void;
    onUpdateLayer: (id: string, updates: Partial<TextLayer>) => void;
    layoutKey?: string;
}

export interface CanvasRef {
    exportImage: () => Promise<string | null>;
}

export const Canvas = forwardRef<CanvasRef, CanvasProps>(
    ({ layers, selectedLayerId, backgroundImage, canvasSize, onSelectLayer, onUpdateLayer, layoutKey }, ref) => {
        const canvasRef = useRef<HTMLDivElement>(null);
        const containerRef = useRef<HTMLDivElement>(null);
        const [scale, setScale] = useState(1);

        const updateScale = useCallback(() => {
            if (!containerRef.current) return;
            const containerWidth = Math.max(0, containerRef.current.clientWidth - 40);
            const containerHeight = Math.max(0, containerRef.current.clientHeight - 40);

            if (containerWidth <= 0 || containerHeight <= 0) return;

            const scaleX = containerWidth / Math.max(1, canvasSize.width);
            const scaleY = containerHeight / Math.max(1, canvasSize.height);
            // Garantir que a imagem sempre caiba na área disponível
            const newScale = Math.min(scaleX, scaleY);

            if (isFinite(newScale) && newScale > 0) {
                setScale(newScale);
            }
        }, [canvasSize]);

        React.useLayoutEffect(() => {
            updateScale();
            // Force a second update to handle potential flex layout settling
            const timer = setTimeout(updateScale, 50);

            const container = containerRef.current;
            if (!container) return;

            const resizeObserver = new ResizeObserver(() => {
                requestAnimationFrame(updateScale);
            });

            resizeObserver.observe(container);

            return () => {
                resizeObserver.disconnect();
                clearTimeout(timer);
            };
        }, [updateScale, layoutKey]);

        const handleCanvasClick = (e: React.MouseEvent) => {
            if (e.target === canvasRef.current || e.target === e.currentTarget) {
                onSelectLayer(null);
            }
        };

        useImperativeHandle(ref, () => ({
            exportImage: async () => {
                if (!canvasRef.current) return null;

                try {
                    // Garantir que todas as fontes usadas nas camadas estejam carregadas
                    const usedFonts = Array.from(new Set(layers.map(l => l.style.fontFamily.split(',')[0].trim())));
                    if (document.fonts) {
                        try {
                            const fontLoadingPromises = usedFonts.map(font =>
                                document.fonts.load(`1em "${font}"`)
                            );
                            await Promise.all(fontLoadingPromises);
                            // Pequeno delay adicional para garantir renderização correta de gradientes e sombras
                            await new Promise(resolve => setTimeout(resolve, 100));
                        } catch (err) {
                            console.warn('Algumas fontes podem não ter carregado a tempo:', err);
                        }
                    }

                    const htmlToImage = await import('html-to-image');
                    const dataUrl = await htmlToImage.toPng(canvasRef.current, {
                        quality: 1,
                        pixelRatio: 2, // Resolução 2x para garantir nitidez profissional
                        backgroundColor: backgroundImage ? undefined : '#ffffff',
                    });
                    return dataUrl;
                } catch (error) {
                    console.error('Error exporting image:', error);
                    return null;
                }
            }
        }));

        return (
            <div
                ref={containerRef}
                className="w-full h-full flex-1 overflow-auto bg-[#0a0a0a] p-10 flex items-start justify-center custom-scrollbar"
                onClick={handleCanvasClick}
            >
                <div
                    className="relative shadow-2xl transition-transform duration-300 ease-out origin-center"
                    style={{
                        width: canvasSize.width,
                        height: canvasSize.height,
                        transform: `scale(${scale})`,
                        marginTop: (canvasSize.height * scale < containerRef.current?.clientHeight! - 80) ? '0' : '20px'
                    }}
                >
                    <div
                        ref={canvasRef}
                        className="absolute inset-0 bg-white overflow-hidden"
                        style={{
                            width: canvasSize.width,
                            height: canvasSize.height,
                            backgroundImage: backgroundImage ? `url(${backgroundImage})` : undefined,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                            backgroundRepeat: 'no-repeat',
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Grid pattern for empty background */}
                        {!backgroundImage && (
                            <div
                                className="absolute inset-0 opacity-30"
                                style={{
                                    backgroundImage: `
                      linear-gradient(45deg, #f0f0f0 25%, transparent 25%),
                      linear-gradient(-45deg, #f0f0f0 25%, transparent 25%),
                      linear-gradient(45deg, transparent 75%, #f0f0f0 75%),
                      linear-gradient(-45deg, transparent 75%, #f0f0f0 75%)
                    `,
                                    backgroundSize: '20px 20px',
                                    backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
                                }}
                            />
                        )}

                        {/* Text Layers */}
                        {layers
                            .filter(layer => layer.visible)
                            .sort((a, b) => a.zIndex - b.zIndex)
                            .map(layer => (
                                <TextLayerComponent
                                    key={layer.id}
                                    layer={layer}
                                    isSelected={layer.id === selectedLayerId}
                                    scale={1} // Agora sempre 1 dentro do canvas real
                                    onSelect={() => onSelectLayer(layer.id)}
                                    onUpdate={(updates) => onUpdateLayer(layer.id, updates)}
                                />
                            ))}
                    </div>
                </div>
            </div>
        );
    }
);

Canvas.displayName = 'Canvas';