import React, { useRef, useState, useCallback, forwardRef, useImperativeHandle } from 'react';
import { TextLayer } from '../types';
import { TextLayerComponent } from './TextLayerComponent';

import { CanvasSize } from '../types';

interface CanvasProps {
  layers: TextLayer[];
  selectedLayerId: string | null;
  backgroundImage: string | null;
  canvasSize: CanvasSize;
  onSelectLayer: (id: string | null) => void;
  onUpdateLayer: (id: string, updates: Partial<TextLayer>) => void;
}

export interface CanvasRef {
  exportImage: () => Promise<string | null>;
}

export const Canvas = forwardRef<CanvasRef, CanvasProps>(
  ({ layers, selectedLayerId, backgroundImage, canvasSize, onSelectLayer, onUpdateLayer }, ref) => {
    const canvasRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [scale, setScale] = useState(1);

    const updateScale = useCallback(() => {
      if (!containerRef.current) return;
      const containerWidth = containerRef.current.clientWidth - 40;
      const containerHeight = containerRef.current.clientHeight - 40;

      // Safeguard: ensure we have valid dimensions
      if (containerWidth <= 0 || containerHeight <= 0) {
        console.warn('Canvas container has invalid dimensions:', { containerWidth, containerHeight });
        return;
      }

      const scaleX = containerWidth / canvasSize.width;
      const scaleY = containerHeight / canvasSize.height;
      // Garantir que o scale seja sempre suficiente para que a imagem seja visível
      const newScale = Math.min(scaleX, scaleY);

      if (newScale > 0) {
        setScale(newScale);
      }
    }, [canvasSize]);

    React.useEffect(() => {
      updateScale();
      window.addEventListener('resize', updateScale);
      
      // Monitor container size changes (for sidebar toggle)
      const resizeObserver = new ResizeObserver(() => {
        updateScale();
      });
      
      if (containerRef.current) {
        resizeObserver.observe(containerRef.current);
      }
      
      return () => {
        window.removeEventListener('resize', updateScale);
        resizeObserver.disconnect();
      };
    }, [updateScale]);

    const handleCanvasClick = (e: React.MouseEvent) => {
      if (e.target === canvasRef.current || e.target === e.currentTarget) {
        onSelectLayer(null);
      }
    };

    useImperativeHandle(ref, () => ({
      exportImage: async () => {
        if (!canvasRef.current) return null;

        const htmlToImage = await import('html-to-image');

        try {
          const dataUrl = await htmlToImage.toPng(canvasRef.current, {
            quality: 1,
            pixelRatio: 2,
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
        className="bg-[#1a1a2e] p-5 flex items-center justify-center"
        style={{
          flex: '1',
          overflow: 'hidden',
          display: 'flex',
          width: '100%',
          height: '100%',
        }}
        onClick={handleCanvasClick}
      >
        <div
          ref={canvasRef}
          className="relative bg-white shadow-2xl overflow-hidden"
          style={{
            width: canvasSize.width * scale,
            height: canvasSize.height * scale,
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
                scale={scale}
                onSelect={() => onSelectLayer(layer.id)}
                onUpdate={(updates) => onUpdateLayer(layer.id, updates)}
              />
            ))}
        </div>
      </div>
    );
  }
);

Canvas.displayName = 'Canvas';
