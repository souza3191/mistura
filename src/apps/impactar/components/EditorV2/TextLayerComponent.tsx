import React, { useState, useRef, useEffect } from 'react';
import { TextLayer } from './types';

interface TextLayerComponentProps {
    key?: React.Key;
    layer: TextLayer;
    isSelected: boolean;
    scale: number;
    onSelect: () => void;
    onUpdate: (updates: Partial<TextLayer>) => void;
}

export function TextLayerComponent({
    layer,
    isSelected,
    scale,
    onSelect,
    onUpdate,
}: TextLayerComponentProps) {
    const [isDragging, setIsDragging] = useState(false);
    const [isResizing, setIsResizing] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    const [isEditing, setIsEditing] = useState(false);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const layerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isEditing && textareaRef.current) {
            textareaRef.current.focus();
            textareaRef.current.select();
        }
    }, [isEditing]);

    const handleMouseDown = (e: React.MouseEvent) => {
        if (layer.locked || isEditing) return;
        e.stopPropagation();
        onSelect();
        setIsDragging(true);
        setDragStart({
            x: e.clientX - layer.x * scale,
            y: e.clientY - layer.y * scale,
        });
    };

    const handleResizeMouseDown = (e: React.MouseEvent) => {
        if (layer.locked) return;
        e.stopPropagation();
        setIsResizing(true);
        setDragStart({
            x: e.clientX,
            y: e.clientY,
        });
    };

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (isDragging) {
                const newX = Math.max(0, (e.clientX - dragStart.x) / scale);
                const newY = Math.max(0, (e.clientY - dragStart.y) / scale);
                onUpdate({ x: newX, y: newY });
            } else if (isResizing) {
                const deltaX = (e.clientX - dragStart.x) / scale;
                const deltaY = (e.clientY - dragStart.y) / scale;
                onUpdate({
                    width: Math.max(100, layer.width + deltaX),
                    height: Math.max(30, layer.height + deltaY),
                });
                setDragStart({ x: e.clientX, y: e.clientY });
            }
        };

        const handleMouseUp = () => {
            setIsDragging(false);
            setIsResizing(false);
        };

        if (isDragging || isResizing) {
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
        }

        return () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isDragging, isResizing, dragStart, scale, layer.width, layer.height, onUpdate]);

    const handleDoubleClick = () => {
        if (!layer.locked) {
            setIsEditing(true);
        }
    };

    const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        onUpdate({ text: e.target.value });
    };

    const handleTextBlur = () => {
        setIsEditing(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Escape') {
            setIsEditing(false);
        }
    };

    const hexToRgba = (hex: string, alpha: number): string => {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    };

    const getTextStyle = (): React.CSSProperties => {
        const { style } = layer;

        // Aplicar opacidade na cor de fundo
        let backgroundColor: string | undefined = undefined;
        if (style.backgroundColor !== 'transparent') {
            const opacity = style.backgroundOpacity ?? 1;
            backgroundColor = hexToRgba(style.backgroundColor, opacity);
        }

        // Suporte a gradientes
        let color = style.color;
        let backgroundImageValue: string | undefined = undefined;
        let backgroundClip: string | undefined = undefined;
        let webkitBackgroundClip: string | undefined = undefined;
        let webkitTextFillColor: string | undefined = undefined;

        if (style.gradient?.enabled && style.gradient.colors.length >= 2) {
            const { colors, type, angle } = style.gradient;
            if (type === 'linear') {
                backgroundImageValue = `linear-gradient(${angle}deg, ${colors.join(', ')})`;
            } else {
                backgroundImageValue = `radial-gradient(circle, ${colors.join(', ')})`;
            }
            backgroundClip = 'text';
            webkitBackgroundClip = 'text';
            webkitTextFillColor = 'transparent';
            color = 'transparent';
        }

        return {
            fontFamily: style.fontFamily,
            fontSize: style.fontSize * scale,
            fontWeight: style.fontWeight,
            color: color,
            backgroundColor,
            backgroundImage: backgroundImageValue,
            backgroundClip: backgroundClip as any,
            WebkitBackgroundClip: webkitBackgroundClip,
            WebkitTextFillColor: webkitTextFillColor,
            opacity: style.opacity,
            letterSpacing: style.letterSpacing * scale,
            lineHeight: style.lineHeight,
            textAlign: style.textAlign,
            textTransform: style.textTransform,
            transform: `rotate(${style.rotation}deg)`,
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
            padding: style.padding ? `${style.padding * scale}px` : undefined,
            width: style.width ? `${style.width * scale}px` : undefined,
            textShadow: style.textShadow.enabled
                ? `${style.textShadow.x * scale}px ${style.textShadow.y * scale}px ${style.textShadow.blur * scale}px ${style.textShadow.color}`
                : undefined,
            WebkitTextStroke: style.textStroke.enabled
                ? `${style.textStroke.width * scale}px ${style.textStroke.color}`
                : undefined,
        };
    };

    return (
        <div
            ref={layerRef}
            className={`absolute cursor-move select-none ${layer.locked ? 'cursor-not-allowed' : ''}`}
            style={{
                left: layer.x * scale,
                top: layer.y * scale,
                width: layer.width * scale,
                height: layer.height * scale,
                zIndex: layer.zIndex,
            }}
            onMouseDown={handleMouseDown}
            onClick={handleDoubleClick}
        >
            {isEditing ? (
                <textarea
                    ref={textareaRef}
                    value={layer.text}
                    onChange={handleTextChange}
                    onBlur={handleTextBlur}
                    onKeyDown={handleKeyDown}
                    className="w-full h-full bg-transparent border-none outline-none resize-none"
                    style={{
                        ...getTextStyle(),
                        cursor: 'text',
                    }}
                />
            ) : (
                <div className="w-full h-full flex items-center justify-center" style={getTextStyle()}>
                    {layer.text}
                </div>
            )}

            {/* Selection border */}
            {isSelected && !isEditing && (
                <>
                    <div className="absolute inset-0 border-2 border-blue-500 pointer-events-none" />

                    {/* Resize handle */}
                    {!layer.locked && (
                        <div
                            className="absolute w-3 h-3 bg-blue-500 border-2 border-white rounded-sm cursor-se-resize"
                            style={{ right: -6, bottom: -6 }}
                            onMouseDown={handleResizeMouseDown}
                        />
                    )}

                    {/* Corner handles */}
                    <div className="absolute w-2 h-2 bg-blue-500 border border-white rounded-full -top-1 -left-1 pointer-events-none" />
                    <div className="absolute w-2 h-2 bg-blue-500 border border-white rounded-full -top-1 -right-1 pointer-events-none" />
                    <div className="absolute w-2 h-2 bg-blue-500 border border-white rounded-full -bottom-1 -left-1 pointer-events-none" />
                </>
            )}
        </div>
    );
}
