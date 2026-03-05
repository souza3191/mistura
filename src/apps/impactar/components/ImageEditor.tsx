import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
    IconXMark,
    IconArrowPath,
    IconSparkles,
    IconTrash,
    IconPencil,
    IconText,
    IconCheck,
    IconWand,
    IconAlignLeft,
    IconAlignCenter,
    IconAlignRight,
    IconChevronLeft,
    IconChevronRight,
    IconAdjustmentsHorizontal,
    IconCollection
} from './Icon';
import { editImageWithMask, generateTextLayout } from '../services/apiService';
import TextPresetGallery from './TextPresetGallery';
import { TextPreset, TEXT_PRESETS, getPresetById } from '../data/textPresets';
import { getGoogleFontsUrl } from '../data/fontLibrary';

interface ImageEditorProps {
    imageUrl: string;
    isOpen: boolean;
    onClose: () => void;
    onSave: (newImageUrl: string) => void;
    /** Texto sugerido pela IA para adicionar como camada inicial */
    initialText?: string;
}

type Tool = 'remove' | 'fill' | 'text' | 'ai_text';

interface TextElement {
    id: string;
    text: string;
    x: number;
    y: number;
    font: string;
    size: number;
    color: string;
    align: 'left' | 'center' | 'right';
    weight: 'normal' | 'bold' | number | string; // Permitir number para pesos variados (ex: 800)
    isEditing: boolean;

    // Efeitos visuais profissionais
    textTransform?: 'none' | 'uppercase' | 'lowercase';
    shadowEnabled?: boolean;
    shadowColor?: string;
    shadowBlur?: number;
    shadowOffsetX?: number;
    shadowOffsetY?: number;
    shadows?: { offsetX: number, offsetY: number, blur: number, color: string }[]; // Suporte a múltiplas sombras do preset

    outlineEnabled?: boolean;
    outlineColor?: string;
    outlineWidth?: number;

    // Novos recursos "Super Editor"
    rotation: number; // Graus (0-360)
    opacity: number; // 0-1
    letterSpacing: number; // px
    lineHeight: number; // multiplicador (ex: 1.2)

    // Fundo do texto (Highlight)
    backgroundEnabled: boolean;
    backgroundColor: string;
    backgroundPadding: number;
    backgroundRadius: number;
}

// Helper function to generate proper CSS text-shadow for glow effects
// Glow effects need multiple overlapping shadows with varying blur for a nice effect
const generateTextShadowCSS = (t: TextElement): string => {
    if (!t.shadowEnabled) return 'none';

    // If multiple shadows are defined, use them
    if (t.shadows && t.shadows.length > 0) {
        return t.shadows.map(s => `${s.offsetX}px ${s.offsetY}px ${s.blur}px ${s.color}`).join(', ');
    }

    const offsetX = t.shadowOffsetX || 0;
    const offsetY = t.shadowOffsetY || 0;
    const blur = t.shadowBlur || 12;
    const color = t.shadowColor || 'rgba(0,0,0,0.8)';

    // Detect glow effect: no offset and high blur
    const isGlowEffect = offsetX === 0 && offsetY === 0 && blur >= 15;

    if (isGlowEffect) {
        // Generate multiple shadow layers for a proper glow effect
        // This creates a smooth gradient of glow
        const glowLayers = [
            `0 0 ${Math.round(blur * 0.2)}px ${color}`,   // Inner glow (sharp)
            `0 0 ${Math.round(blur * 0.5)}px ${color}`,   // Medium glow
            `0 0 ${blur}px ${color}`,                      // Full glow
            `0 0 ${Math.round(blur * 1.5)}px ${color}`,   // Outer glow
            `0 0 ${Math.round(blur * 2)}px ${color}`,     // Extended glow
        ];
        return glowLayers.join(', ');
    }

    // Regular shadow
    return `${offsetX}px ${offsetY}px ${blur}px ${color}`;
};

const ImageEditor: React.FC<ImageEditorProps> = ({ imageUrl, isOpen, onClose, onSave, initialText }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const maskCanvasRef = useRef<HTMLCanvasElement>(null);
    const imageContainerRef = useRef<HTMLDivElement>(null);

    // Ref para rastrear se a interação atual começou em um elemento de texto
    // Isso evita que o clique no background (que ocorre após drag/release) deselecione o texto
    const isTextInteractionRef = useRef(false);

    const [isDrawing, setIsDrawing] = useState(false);
    const [activeTool, setActiveTool] = useState<Tool>('text');
    const [brushSize, setBrushSize] = useState(40);
    const [fillPrompt, setFillPrompt] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [history, setHistory] = useState<string[]>([]);
    const [currentImageUrl, setCurrentImageUrl] = useState(imageUrl);

    // Text tool state
    const [textElements, setTextElements] = useState<TextElement[]>([]);
    const [activeTextId, setActiveTextId] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState<{ id: string, startX: number, startY: number, originalX: number, originalY: number } | null>(null);
    // AI Text tool state
    const [aiText, setAiText] = useState('');
    const [aiTextStyle, setAiTextStyle] = useState('');
    const [aiRationale, setAiRationale] = useState('');
    const [aiSuggestedPreset, setAiSuggestedPreset] = useState<string | null>(null);

    // Layout control
    const [isPresetGalleryOpen, setIsPresetGalleryOpen] = useState(true);
    const [isRightSidebarOpen, setIsRightSidebarOpen] = useState(true);
    const [leftTab, setLeftTab] = useState<'gallery' | 'layers'>('gallery');
    const [galleryMode, setGalleryMode] = useState<'presets' | 'fonts'>('presets');
    const [selectedPresetId, setSelectedPresetId] = useState<string | null>(null);

    // Ref para rastrear se já inicializamos o texto (evitar re-inicializar ao reabrir)
    const initialTextProcessedRef = useRef(false);

    const activeText = textElements.find(t => t.id === activeTextId);

    // Carregar fontes do Google
    useEffect(() => {
        if (isOpen) {
            const linkId = 'impactar-google-fonts';
            if (!document.getElementById(linkId)) {
                const link = document.createElement('link');
                link.id = linkId;
                link.rel = 'stylesheet';
                link.href = getGoogleFontsUrl();
                document.head.appendChild(link);
            }
        }
    }, [isOpen]);

    const drawImage = useCallback((url: string) => {
        const canvas = canvasRef.current;
        const maskCanvas = maskCanvasRef.current;
        if (!canvas || !maskCanvas) return;

        const ctx = canvas.getContext('2d');
        const maskCtx = maskCanvas.getContext('2d');
        if (!ctx || !maskCtx) return;

        const img = new Image();
        img.crossOrigin = "anonymous";
        img.src = url;
        img.onload = () => {
            canvas.width = img.width;
            canvas.height = img.height;
            maskCanvas.width = img.width;
            maskCanvas.height = img.height;
            ctx.drawImage(img, 0, 0);
            maskCtx.clearRect(0, 0, maskCanvas.width, maskCanvas.height);
        };
    }, []);

    // Efeito para inicializar o editor quando ele é aberto
    useEffect(() => {
        if (isOpen) {
            console.log('🎨 [ImageEditor] Opening editor with initialText:', initialText);
            setHistory([imageUrl]);
            setCurrentImageUrl(imageUrl);
            setTextElements([]);
            drawImage(imageUrl);
            initialTextProcessedRef.current = false; // Reset ao abrir
        }
    }, [isOpen, imageUrl, drawImage, initialText]);

    // Efeito separado para processar o texto inicial APENAS UMA VEZ
    useEffect(() => {
        if (isOpen && !initialTextProcessedRef.current && initialText && initialText.trim()) {
            console.log('✍️ [ImageEditor] Processing initialText:', initialText);
            initialTextProcessedRef.current = true; // Marcar como processado

            // Tentar múltiplas vezes com intervalos crescentes para garantir que o canvas esteja pronto
            const attemptAddText = (attempt = 1, maxAttempts = 5) => {
                const canvas = canvasRef.current;
                console.log(`🔄 [ImageEditor] Attempt ${attempt}/${maxAttempts} - Canvas:`, {
                    exists: !!canvas,
                    width: canvas?.width,
                    height: canvas?.height
                });

                if (canvas && canvas.width > 0 && canvas.height > 0) {
                    const newText: TextElement = {
                        id: `initial-text-${Date.now()}`,
                        text: initialText,
                        x: canvas.width / 2,
                        y: canvas.height * 0.85, // 85% da altura (parte inferior)
                        font: 'Sora',
                        size: Math.max(32, canvas.width * 0.04),
                        color: '#FFFFFF',
                        align: 'center',
                        weight: 'bold',
                        isEditing: false,
                        rotation: 0,
                        opacity: 1,
                        letterSpacing: 0,
                        lineHeight: 1.2,
                        backgroundEnabled: false,
                        backgroundColor: '#000000',
                        backgroundPadding: 10,
                        backgroundRadius: 4,
                        shadowEnabled: true,
                        shadowColor: 'rgba(0,0,0,0.8)',
                        shadowBlur: 8,
                        shadowOffsetX: 2,
                        shadowOffsetY: 2
                    };
                    console.log('✅ [ImageEditor] Text element created:', newText);
                    setTextElements([newText]);
                    setActiveTextId(newText.id);
                    setActiveTool('text');
                    setIsPresetGalleryOpen(true);
                } else if (attempt < maxAttempts) {
                    // Tentar novamente com delay crescente
                    const nextDelay = 100 * attempt;
                    console.log(`⏳ [ImageEditor] Canvas not ready, retrying in ${nextDelay}ms...`);
                    setTimeout(() => attemptAddText(attempt + 1, maxAttempts), nextDelay);
                } else {
                    console.error('❌ [ImageEditor] Failed to add initial text after', maxAttempts, 'attempts');
                }
            };

            // Começar primeira tentativa após 100ms
            setTimeout(() => attemptAddText(), 100);
        }
    }, [isOpen, initialText]);

    useEffect(() => {
        drawImage(currentImageUrl);
    }, [currentImageUrl, drawImage])

    const getCanvasPosition = (e: React.MouseEvent<HTMLDivElement> | MouseEvent) => {
        const container = imageContainerRef.current;
        const canvas = canvasRef.current;
        if (!container || !canvas) return { x: 0, y: 0 };
        const rect = container.getBoundingClientRect();

        // Calcular escala correta considerando object-fit: contain
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;

        // Como o canvas pode estar menor que o container devido ao contain
        // Precisamos ajustar o rect se a imagem não preencher todo o container
        // Mas a implementação visual usa canvas width 100%, então scaleX/Y deve bastar

        return {
            x: (e.clientX - rect.left) * scaleX,
            y: (e.clientY - rect.top) * scaleY,
        };
    };

    const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
        if (activeTool === 'text' || activeTool === 'ai_text') return;
        setIsDrawing(true);
        draw(e);
    };

    const stopDrawing = () => {
        setIsDrawing(false);
        const ctx = maskCanvasRef.current?.getContext('2d');
        if (ctx) {
            ctx.beginPath();
        }
    };

    const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
        if (!isDrawing || activeTool === 'text' || activeTool === 'ai_text') return;
        const canvas = maskCanvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        const pos = {
            x: (e.clientX - rect.left) * scaleX,
            y: (e.clientY - rect.top) * scaleY,
        };

        const ctx = maskCanvasRef.current?.getContext('2d');
        if (!ctx) return;

        ctx.lineWidth = brushSize;
        ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(255, 0, 255, 1)';
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
    };

    const clearMask = () => {
        const canvas = maskCanvasRef.current;
        if (canvas) {
            const ctx = canvas.getContext('2d');
            ctx?.clearRect(0, 0, canvas.width, canvas.height);
        }
    }

    const updateHistory = (newUrl: string) => {
        setHistory(prev => [...prev, newUrl]);
        setCurrentImageUrl(newUrl);
    }

    const undoLastEdit = () => {
        if (history.length <= 1) return;
        setHistory(prev => {
            const newHistory = prev.slice(0, -1);
            setCurrentImageUrl(newHistory[newHistory.length - 1]);
            return newHistory;
        });
    }

    const handleApplyAiEdit = async () => {
        const canvas = canvasRef.current;
        const maskCanvas = maskCanvasRef.current;
        if (!canvas || !maskCanvas) return;

        const maskCtx = maskCanvas.getContext('2d');
        const maskData = maskCtx?.getImageData(0, 0, maskCanvas.width, maskCanvas.height).data;
        let isMaskEmpty = true;
        if (maskData) {
            for (let i = 3; i < maskData.length; i += 4) {
                if (maskData[i] > 0) {
                    isMaskEmpty = false;
                    break;
                }
            }
        }

        if (isMaskEmpty) {
            alert("Por favor, selecione uma área na imagem com o pincel antes de aplicar.");
            return;
        }

        if (activeTool === 'fill' && !fillPrompt.trim()) {
            alert("Por favor, digite o que você quer gerar na área selecionada.");
            return;
        }

        setIsLoading(true);

        try {
            const baseImage = { data: currentImageUrl.split(',')[1], mimeType: currentImageUrl.split(';')[0].split(':')[1] };
            const maskImage = { data: maskCanvas.toDataURL('image/png').split(',')[1], mimeType: 'image/png' };

            let prompt = '';
            if (activeTool === 'remove') {
                prompt = 'Remova a área selecionada e preencha-a de forma plausível, mantendo o estilo original da imagem.';
            } else { // fill
                prompt = `Na área selecionada, adicione de forma realista: ${fillPrompt}`;
            }

            const newImageUrl = await editImageWithMask(baseImage, maskImage, prompt);
            updateHistory(newImageUrl);
            clearMask();

        } catch (e) {
            console.error("Failed to apply AI edit:", e);
            alert(`Erro ao editar imagem: ${(e as Error).message}`);
        } finally {
            setIsLoading(false);
        }
    };

    const handleApplyAiText = async () => {
        if (!aiText.trim()) {
            alert("Por favor, insira o texto que deseja adicionar.");
            return;
        }

        setIsLoading(true);
        try {
            const baseImage = { data: currentImageUrl.split(',')[1], mimeType: currentImageUrl.split(';')[0].split(':')[1] };

            // Chamada para a função que retorna layout em vez de imagem queimada
            const layout = await generateTextLayout(baseImage, { text: aiText, stylePrompt: aiTextStyle || 'moderno e elegante' });

            const canvas = canvasRef.current;
            if (!canvas) return;

            // Tentar encontrar o preset sugerido pela IA
            const suggestedPreset = layout.suggested_preset_id ? getPresetById(layout.suggested_preset_id) : null;
            const presetStyle = suggestedPreset?.style;

            const newTextElement: TextElement = {
                id: `ai-text-${Date.now()}`,
                text: layout.text_transform === 'uppercase' ? aiText.toUpperCase() : layout.text_transform === 'lowercase' ? aiText.toLowerCase() : aiText,
                x: (layout.x_percent / 100) * canvas.width,
                y: (layout.y_percent / 100) * canvas.height,
                color: layout.color_hex || presetStyle?.color || '#FFFFFF',
                font: layout.font_family || presetStyle?.fontFamily || 'Sora',
                size: Math.max(28, (canvas.width * 0.05 * layout.font_size_multiplier)),
                align: layout.alignment as any,
                weight: layout.font_weight || presetStyle?.fontWeight || 'bold',
                isEditing: false,
                textTransform: layout.text_transform as any || presetStyle?.textTransform || 'none',

                // Shadow Logic (Combining AI and Preset)
                shadowEnabled: layout.shadow_enabled || !!presetStyle?.shadow || !!presetStyle?.shadows,
                shadowColor: layout.shadow_color || presetStyle?.shadow?.color || '#000000',
                shadowBlur: layout.shadow_blur || presetStyle?.shadow?.blur || 10,
                shadowOffsetX: layout.shadow_offset_x || presetStyle?.shadow?.offsetX || 2,
                shadowOffsetY: layout.shadow_offset_y || presetStyle?.shadow?.offsetY || 2,
                shadows: presetStyle?.shadows, // Preservar sombras 3D complexas

                // Outline Logic
                outlineEnabled: layout.outline_enabled || !!presetStyle?.strokeWidth,
                outlineColor: layout.outline_color || presetStyle?.strokeColor || '#000000',
                outlineWidth: layout.outline_width || presetStyle?.strokeWidth || 0,

                // Defaults for new props
                rotation: 0,
                opacity: 1,
                letterSpacing: presetStyle?.letterSpacing || 0,
                lineHeight: 1.2,
                backgroundEnabled: !!presetStyle?.backgroundColor,
                backgroundColor: presetStyle?.backgroundColor || '#000000',
                backgroundPadding: presetStyle?.padding || 10,
                backgroundRadius: presetStyle?.borderRadius || 4
            };

            setTextElements(prev => [...prev, newTextElement]);
            setActiveTextId(newTextElement.id);
            setAiRationale(layout.rationale || '');
            setAiSuggestedPreset(layout.suggested_preset_id || null);

            setAiText('');
            setAiTextStyle('');

            // Alterna para ferramenta de texto para permitir edição imediata e mostrar o que foi feito
            setActiveTool('text');

        } catch (e) {
            console.error("Failed to apply AI text:", e);
            alert(`Erro ao adicionar texto com IA: ${(e as Error).message}`);
        } finally {
            setIsLoading(false);
        }
    };


    // --- Text Tool Functions ---
    const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (activeTool !== 'text' || isDragging) return;

        // Se a interação foi com um texto (drag ou clique), não criar novo texto
        // Isso evita que o clique no background (que pode ocorrer ao soltar o drag) crie novo texto
        if (isTextInteractionRef.current) {
            isTextInteractionRef.current = false;
            return;
        }

        const { x, y } = getCanvasPosition(e);

        // Click on background deselects -> Actually creates new text per current logic
        if (e.target !== imageContainerRef.current) {
            // Logic handled by bubbling
        } else {
            const newText: TextElement = {
                id: `text-${Date.now()}`,
                text: 'Edite este texto',
                x, y,
                font: 'Sora',
                size: 50,
                color: '#FFFFFF',
                align: 'center',
                weight: 'bold',
                isEditing: true,
                rotation: 0,
                opacity: 1,
                letterSpacing: 0,
                lineHeight: 1.2,
                backgroundEnabled: false,
                backgroundColor: '#000000',
                backgroundPadding: 10,
                backgroundRadius: 4,
                shadowEnabled: true
            };
            setTextElements(prev => [...prev.map(t => ({ ...t, isEditing: false })), newText]);
            setActiveTextId(newText.id);
        }
    }

    const handleTextChange = (id: string, newText: string) => {
        setTextElements(prev => prev.map(t => t.id === id ? { ...t, text: newText } : t));
    }

    const handleTextStyleChange = <K extends keyof TextElement>(prop: K, value: TextElement[K]) => {
        if (!activeTextId) return;
        setTextElements(prev => prev.map(t => t.id === activeTextId ? { ...t, [prop]: value } : t));
    }

    // --- Text Preset Handling ---
    const handleSelectPreset = (preset: TextPreset) => {
        setSelectedPresetId(preset.id);
        if (!activeTextId) {
            // Se não tem texto selecionado, criar um novo no centro
            const canvas = canvasRef.current;
            if (!canvas) return;

            const newText: TextElement = {
                id: `preset-text-${Date.now()}`,
                text: preset.preview || 'SEU TEXTO',
                x: canvas.width / 2,
                y: canvas.height / 2,
                font: preset.style.fontFamily,
                size: Math.max(50, canvas.width * 0.08),
                color: preset.style.color,
                align: 'center',
                weight: preset.style.fontWeight,
                rotation: 0,
                opacity: 1,
                isEditing: false,
                letterSpacing: preset.style.letterSpacing || 0,
                lineHeight: 1.2,
                textTransform: preset.style.textTransform as any || 'none',

                // Shadow
                shadowEnabled: !!preset.style.shadow || !!preset.style.shadows,
                shadows: preset.style.shadows,
                shadowColor: preset.style.shadow?.color,
                shadowBlur: preset.style.shadow?.blur,
                shadowOffsetX: preset.style.shadow?.offsetX,
                shadowOffsetY: preset.style.shadow?.offsetY,

                // Stroke
                outlineEnabled: !!preset.style.strokeWidth,
                outlineColor: preset.style.strokeColor,
                outlineWidth: preset.style.strokeWidth,

                // Background
                backgroundEnabled: !!preset.style.backgroundColor,
                backgroundColor: preset.style.backgroundColor || '#000000',
                backgroundPadding: preset.style.padding || 10,
                backgroundRadius: preset.style.borderRadius || 4
            };

            setTextElements(prev => [...prev, newText]);
            setActiveTextId(newText.id);
        } else {
            // Aplicar ao texto existente
            setTextElements(prev => prev.map(t => {
                if (t.id !== activeTextId) return t;
                return {
                    ...t,
                    font: preset.style.fontFamily,
                    weight: preset.style.fontWeight,
                    color: preset.style.color,
                    textTransform: preset.style.textTransform as any || 'none',
                    letterSpacing: preset.style.letterSpacing || 0,

                    shadowEnabled: !!preset.style.shadow || !!preset.style.shadows,
                    shadows: preset.style.shadows, // Store full shadows array if present
                    shadowColor: preset.style.shadow?.color || t.shadowColor,
                    shadowBlur: preset.style.shadow?.blur !== undefined ? preset.style.shadow.blur : t.shadowBlur,
                    shadowOffsetX: preset.style.shadow?.offsetX !== undefined ? preset.style.shadow.offsetX : t.shadowOffsetX,
                    shadowOffsetY: preset.style.shadow?.offsetY !== undefined ? preset.style.shadow.offsetY : t.shadowOffsetY,

                    outlineEnabled: !!preset.style.strokeWidth,
                    outlineColor: preset.style.strokeColor || t.outlineColor,
                    outlineWidth: preset.style.strokeWidth || 0,

                    backgroundEnabled: !!preset.style.backgroundColor,
                    backgroundColor: preset.style.backgroundColor || t.backgroundColor,
                    backgroundPadding: preset.style.padding !== undefined ? preset.style.padding : t.backgroundPadding,
                    backgroundRadius: preset.style.borderRadius !== undefined ? preset.style.borderRadius : t.backgroundRadius
                };
            }));
        }
    };

    const handleSelectFont = (fontName: string) => {
        if (activeTextId) {
            handleTextStyleChange('font', fontName);
        }
    };

    const deleteActiveText = () => {
        if (!activeTextId) return;
        setTextElements(prev => prev.filter(t => t.id !== activeTextId));
        setActiveTextId(null);
    }

    const applyTextsToCanvas = () => {
        if (textElements.length === 0) return;

        // Primeiro, garantir que nenhum texto está em modo de edição
        const textsToApply = textElements.map(t => ({ ...t, isEditing: false }));

        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        textsToApply.forEach(t => {
            ctx.save();

            // 1. Posicionamento e Rotação
            ctx.translate(t.x, t.y);
            if (t.rotation) {
                ctx.rotate((t.rotation * Math.PI) / 180);
            }
            ctx.globalAlpha = t.opacity !== undefined ? t.opacity : 1;

            // Converter peso numérico para string se necessário
            const fontWeight = t.weight || 'normal';
            ctx.font = `${fontWeight} ${t.size}px ${t.font}`;
            ctx.textAlign = t.align;
            ctx.textBaseline = 'middle'; // Melhor para centralizar verticalmente

            const textToRender = t.textTransform === 'uppercase' ? t.text.toUpperCase()
                : t.textTransform === 'lowercase' ? t.text.toLowerCase()
                    : t.text;

            // Medir texto para Background
            const metrics = ctx.measureText(textToRender);
            // Altura aproximada baseada no tamanho da fonte (metrics.actualBoundingBoxAscent/Descent seria mais preciso, mas size funciona bem para background simples)
            const textHeight = t.size;
            const textWidth = metrics.width;

            // 2. Background (Highlight)
            if (t.backgroundEnabled) {
                const pad = t.backgroundPadding || 0;
                const rad = t.backgroundRadius || 0;

                // Calcular retângulo do background baseado no alinhamento
                let bgX = 0;
                if (t.align === 'center') bgX = -textWidth / 2;
                else if (t.align === 'right') bgX = -textWidth;
                else bgX = 0;

                const bgY = -textHeight / 2; // Porque usamos textBaseline middle

                const finalX = bgX - pad;
                const finalY = bgY - pad;
                const finalW = textWidth + (pad * 2);
                const finalH = textHeight + (pad * 2);

                ctx.fillStyle = t.backgroundColor || '#000000';

                // Desenhar retângulo arredondado
                ctx.beginPath();
                ctx.roundRect(finalX, finalY, finalW, finalH, rad);
                ctx.fill();
            }

            // 3. Sombras
            if (t.shadowEnabled) {
                if (t.shadows && t.shadows.length > 0) {
                    // Múltiplas sombras (para presets 3D)
                    // Canvas nativo suporta apenas 1 shadow via propriedades.
                    // Para múltiplas, precisamos desenhar o texto várias vezes
                    t.shadows.forEach(shadow => {
                        ctx.shadowColor = shadow.color;
                        ctx.shadowBlur = shadow.blur;
                        ctx.shadowOffsetX = shadow.offsetX;
                        ctx.shadowOffsetY = shadow.offsetY;
                        ctx.fillStyle = t.color;
                        ctx.fillText(textToRender, 0, 0);
                    });
                    // Reset shadow para o desenho principal não somar
                    ctx.shadowColor = 'transparent';
                } else {
                    const offsetX = t.shadowOffsetX || 0;
                    const offsetY = t.shadowOffsetY || 0;
                    const blur = t.shadowBlur || 12;
                    const color = t.shadowColor || 'rgba(0, 0, 0, 0.8)';

                    // Detect glow effect: no offset and high blur
                    const isGlowEffect = offsetX === 0 && offsetY === 0 && blur >= 15;

                    if (isGlowEffect) {
                        // Draw multiple glow layers for a smooth neon effect
                        const glowBlurs = [
                            Math.round(blur * 0.2),
                            Math.round(blur * 0.5),
                            blur,
                            Math.round(blur * 1.5),
                            Math.round(blur * 2),
                        ];

                        glowBlurs.forEach(glowBlur => {
                            ctx.shadowColor = color;
                            ctx.shadowBlur = glowBlur;
                            ctx.shadowOffsetX = 0;
                            ctx.shadowOffsetY = 0;
                            ctx.fillStyle = t.color;
                            ctx.fillText(textToRender, 0, 0);
                        });
                        // Reset shadow
                        ctx.shadowColor = 'transparent';
                    } else {
                        // Sombra simples regular
                        ctx.shadowColor = color;
                        ctx.shadowBlur = blur;
                        ctx.shadowOffsetX = offsetX;
                        ctx.shadowOffsetY = offsetY;
                    }
                }
            } else {
                ctx.shadowColor = 'transparent';
                ctx.shadowBlur = 0;
                ctx.shadowOffsetX = 0;
                ctx.shadowOffsetY = 0;
            }

            // 4. Espaçamento entre letras
            // if ('letterSpacing' in ctx) { -- TS pode reclamar, mas browsers modernos suportam
            //    (ctx as any).letterSpacing = `${t.letterSpacing}px`;
            // } 

            // Polyfill simples para letterSpacing se necessário ou assume suporte moderno do browser
            // Como estamos num ambiente controlado (provavelmente Chrome recente), vamos tentar usar a propriedade CSS font
            // ou canvas letterSpacing se disponível.

            // A melhor forma cross-browser garantida é desenhar letra por letra se letterSpacing > 0,
            // mas simplificaremos assumindo suporte ou ignorando por enquanto para não quebrar a lógica de layout complexa.

            // 5. Stroke / Outline
            if (t.outlineEnabled && t.outlineWidth && t.outlineWidth > 0) {
                ctx.strokeStyle = t.outlineColor || '#000000';
                ctx.lineWidth = t.outlineWidth;
                ctx.lineJoin = 'round';
                ctx.strokeText(textToRender, 0, 0);
            }

            // 6. Preenchimento Principal
            ctx.fillStyle = t.color;
            ctx.fillText(textToRender, 0, 0);

            ctx.restore();
        });

        const newImageUrl = canvas.toDataURL('image/png');
        updateHistory(newImageUrl);
        setTextElements([]);
        setActiveTextId(null);
    }

    const handleTextMouseDown = (e: React.MouseEvent<HTMLDivElement>, id: string) => {
        if (activeTool !== 'text' && activeTool !== 'ai_text') return;

        e.stopPropagation();

        // Marcar que esta interação é com um texto, para prevenir criação acidental no background
        isTextInteractionRef.current = true;

        const { x, y } = getCanvasPosition(e);
        const currentText = textElements.find(t => t.id === id);
        if (currentText) {
            setIsDragging({
                id,
                startX: x,
                startY: y,
                originalX: currentText.x,
                originalY: currentText.y
            });
            setActiveTextId(id);
        }
    };

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        // Dragging Logic
        if (isDragging) {
            const { x, y } = getCanvasPosition(e);

            const deltaX = x - isDragging.startX;
            const deltaY = y - isDragging.startY;

            setTextElements(prev => prev.map(t =>
                t.id === isDragging.id
                    ? { ...t, x: isDragging.originalX + deltaX, y: isDragging.originalY + deltaY }
                    : t
            ));
            return;
        }

        // Drawing Logic for mask
        if (isDrawing) {
            draw(e as any);
        }
    };

    const handleMouseUp = () => setIsDragging(null);

    const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
        if (e.touches.length > 0) {
            const touch = e.touches[0];
            const mouseEvent = {
                clientX: touch.clientX,
                clientY: touch.clientY,
                stopPropagation: () => e.stopPropagation(),
                preventDefault: () => e.preventDefault()
            } as any;
            handleMouseMove(mouseEvent);
        }
    };

    const handleTouchEnd = () => handleMouseUp();

    const handleSaveAndClose = () => {
        // Se há textos pendentes, aplicar primeiro
        if (textElements.length > 0) {
            // Desativar modo de edição em todos os textos antes de aplicar
            setTextElements(prev => prev.map(t => ({ ...t, isEditing: false })));

            // Aguardar um frame para garantir que o estado atualizou
            setTimeout(() => {
                applyTextsToCanvas();

                // Aguardar o canvas atualizar antes de salvar
                setTimeout(() => {
                    const canvas = canvasRef.current;
                    if (canvas) {
                        onSave(canvas.toDataURL('image/png'));
                    } else {
                        onSave(currentImageUrl);
                    }
                    onClose();
                }, 100);
            }, 50);
        } else {
            onSave(currentImageUrl);
            onClose();
        }
    };

    if (!isOpen) return null;

    const ToolButton = ({ tool, label, Icon }: { tool: Tool, label: string, Icon: React.FC<any> }) => {
        const isActive = activeTool === tool;
        return (
            <button
                onClick={() => {
                    setActiveTool(tool);
                    if (tool !== 'text') setIsPresetGalleryOpen(false);
                }}
                className={`
                    group relative flex flex-col items-center justify-center p-3 rounded-xl transition-all duration-300
                    ${isActive
                        ? 'bg-violet-600/20 text-violet-400 shadow-lg shadow-violet-500/10'
                        : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
                    }
                `}
            >
                <div className={`
                    p-2 rounded-lg transition-all duration-300
                    ${isActive ? 'bg-violet-600 text-white scale-110' : 'group-hover:scale-110'}
                `}>
                    <Icon className="w-5 h-5" />
                </div>
                <span className={`text-[10px] font-bold mt-1.5 uppercase tracking-tighter ${isActive ? 'opacity-100' : 'opacity-60 group-hover:opacity-100'}`}>
                    {label}
                </span>
                {isActive && (
                    <div className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-violet-500 rounded-r-full" />
                )}
            </button>
        );
    };

    const renderOptionsPanel = () => {
        switch (activeTool) {
            case 'ai_text':
                return (
                    <div className="space-y-6 animate-fade-in p-1">
                        <div>
                            <h3 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2 mb-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-violet-500 shadow-[0_0_8px_rgba(139,92,246,1)]"></span>
                                IA Typography Magic
                            </h3>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight leading-relaxed">
                                Nossa IA analisa sua imagem para sugerir o layout tipográfico perfeito.
                            </p>
                        </div>

                        {aiRationale && (
                            <div className="bg-gradient-to-br from-violet-600/20 to-indigo-600/20 border border-violet-500/30 rounded-2xl p-5 relative overflow-hidden group">
                                <div className="absolute top-0 right-0 p-3 opacity-20 group-hover:opacity-100 transition-opacity">
                                    <IconSparkles className="w-8 h-8 text-violet-400 rotate-12" />
                                </div>
                                <h4 className="text-[10px] font-black text-violet-400 uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
                                    <IconSparkles className="w-3 h-3" /> Designer AI Insight
                                </h4>
                                <div className="space-y-4 relative z-10">
                                    <p className="text-xs text-slate-200 font-medium leading-relaxed italic">
                                        "{aiRationale}"
                                    </p>

                                    {aiSuggestedPreset && (
                                        <div className="pt-3 border-t border-white/5">
                                            <p className="text-[9px] font-black text-slate-500 uppercase mb-2">Base do Setup:</p>
                                            <div className="inline-flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-full border border-white/10">
                                                <div className="w-2 h-2 rounded-full bg-violet-500 animate-pulse"></div>
                                                <span className="text-[10px] font-bold text-white uppercase">{getPresetById(aiSuggestedPreset)?.name || 'Custom Setup'}</span>
                                            </div>
                                        </div>
                                    )}

                                    <button
                                        onClick={() => {
                                            setAiRationale('');
                                            setAiText('');
                                            setAiTextStyle('');
                                        }}
                                        className="w-full mt-4 py-2 rounded-xl bg-white/5 border border-white/10 text-[9px] font-black uppercase text-slate-400 hover:text-white hover:bg-white/10 transition-all tracking-widest"
                                    >
                                        Novo Setup IA
                                    </button>
                                </div>
                            </div>
                        )}

                        <div className="p-5 bg-white/5 rounded-2xl border border-white/5 space-y-5">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">O que você quer dizer?</label>
                                <textarea
                                    value={aiText}
                                    onChange={(e) => setAiText(e.target.value)}
                                    rows={2}
                                    placeholder="Ex: Oferta de Black Friday..."
                                    className="w-full bg-black/40 p-3 rounded-xl text-xs text-white border border-white/10 focus:border-violet-500/50 outline-none resize-none placeholder:text-slate-600 transition-all font-medium"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Estilo ou Vibe (Opcional)</label>
                                <input
                                    type="text"
                                    value={aiTextStyle}
                                    onChange={(e) => setAiTextStyle(e.target.value)}
                                    placeholder="Ex: luxuoso, cyberpunk, minimalista..."
                                    className="w-full bg-black/40 p-3 rounded-xl text-xs text-white border border-white/10 focus:border-violet-500/50 outline-none placeholder:text-slate-600 transition-all font-medium"
                                />
                            </div>

                            <button
                                onClick={handleApplyAiText}
                                disabled={isLoading || !aiText}
                                className="w-full group relative overflow-hidden bg-white text-slate-900 font-black py-4 rounded-2xl transition-all hover:scale-[1.02] active:scale-[0.98] shadow-xl shadow-white/5 disabled:opacity-50"
                            >
                                <div className="absolute inset-0 bg-gradient-to-r from-violet-600 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                <span className="relative z-10 flex items-center justify-center gap-2 uppercase text-xs tracking-tighter group-hover:text-white">
                                    {isLoading ? <IconArrowPath className="w-4 h-4 animate-spin" /> : <IconSparkles className="w-4 h-4" />}
                                    {isLoading ? 'Gerando Layout...' : 'Gerar Design IA'}
                                </span>
                            </button>
                        </div>
                    </div>
                );
            case 'remove':
            case 'fill':
                return (
                    <div className="space-y-6 animate-fade-in p-1">
                        <div>
                            <h3 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2 mb-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-violet-500 shadow-[0_0_8px_rgba(139,92,246,1)]"></span>
                                {activeTool === 'remove' ? 'Remover Objeto' : 'IA Fill'}
                            </h3>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight leading-relaxed">
                                {activeTool === 'remove'
                                    ? 'A IA irá reconstruir a textura original atrás do objeto selecionado.'
                                    : 'Preencha a seleção com novos elementos gerados por IA.'}
                            </p>
                        </div>

                        <div className="p-4 bg-white/5 rounded-2xl border border-white/5 space-y-4">
                            <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Pincel</label>
                                    <span className="text-xs font-black text-violet-400">{brushSize}px</span>
                                </div>
                                <input
                                    type="range"
                                    min="10"
                                    max="150"
                                    value={brushSize}
                                    onChange={(e) => setBrushSize(parseInt(e.target.value, 10))}
                                    className="w-full appearance-none bg-white/10 h-1 rounded-full accent-violet-500 cursor-pointer"
                                />
                            </div>

                            {activeTool === 'fill' && (
                                <div className="space-y-3 pt-2 border-t border-white/5">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">O que gerar na área pintada?</label>
                                    <textarea
                                        value={fillPrompt}
                                        onChange={(e) => setFillPrompt(e.target.value)}
                                        rows={3}
                                        placeholder="Ex: uma garrafa de vinho luxuosa..."
                                        className="w-full bg-black/40 p-3 rounded-xl text-xs text-white border border-white/10 focus:border-violet-500/50 outline-none resize-none placeholder:text-slate-600 transition-all font-medium"
                                    />
                                </div>
                            )}
                        </div>

                        <div className="space-y-3">
                            <button
                                onClick={handleApplyAiEdit}
                                disabled={isLoading}
                                className="w-full group relative overflow-hidden bg-gradient-to-br from-violet-600 to-indigo-700 text-white font-black py-4 rounded-2xl transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-violet-900/20 disabled:opacity-50"
                            >
                                <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                <span className="relative z-10 flex items-center justify-center gap-2 uppercase text-xs tracking-tighter">
                                    {isLoading ? <IconArrowPath className="w-4 h-4 animate-spin text-white" /> : <IconSparkles className="w-4 h-4 text-white" />}
                                    {isLoading ? 'Transformando...' : 'Aplicar Mágica IA'}
                                </span>
                            </button>

                            <button
                                onClick={clearMask}
                                className="w-full flex items-center justify-center gap-2 text-[10px] uppercase font-black tracking-widest text-slate-500 hover:text-red-400 transition-colors"
                            >
                                <IconTrash className="w-3.5 h-3.5" /> Limpar Pintura
                            </button>
                        </div>
                    </div>
                );
            case 'text':
                return (
                    <div className="space-y-6 animate-fade-in p-1">
                        <div>
                            <h3 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2 mb-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-pink-500 shadow-[0_0_8px_rgba(236,72,153,1)]"></span>
                                Edição de Texto
                            </h3>
                            <button
                                onClick={() => {
                                    setGalleryMode('presets');
                                    setLeftTab('gallery');
                                    setIsPresetGalleryOpen(true);
                                }}
                                className="w-full mt-2 relative group overflow-hidden bg-gradient-to-br from-pink-600 to-purple-700 text-white p-4 rounded-2xl flex items-center justify-center gap-2 font-black shadow-lg shadow-purple-900/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
                            >
                                <IconSparkles className="w-4 h-4" />
                                <span className="uppercase text-xs tracking-tighter">Galeria de Estilos</span>
                            </button>
                        </div>

                        {activeText ? (
                            <div className="space-y-6">
                                <div className="p-4 bg-white/5 rounded-2xl border border-white/5 space-y-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Conteúdo</label>
                                        <textarea
                                            value={activeText.text}
                                            onChange={e => handleTextStyleChange('text', e.target.value)}
                                            rows={2}
                                            className="w-full bg-black/40 text-white p-3 rounded-xl text-sm border border-white/10 focus:border-violet-500/50 outline-none resize-none transition-all font-medium"
                                            placeholder="Digite seu texto..."
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-2">
                                        <button
                                            onClick={() => {
                                                setGalleryMode('fonts');
                                                setLeftTab('gallery');
                                                setIsPresetGalleryOpen(true);
                                            }}
                                            className="col-span-1 bg-white/5 p-3 rounded-xl text-left border border-white/10 hover:bg-white/10 transition-all overflow-hidden"
                                        >
                                            <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest block mb-0.5">Fonte</span>
                                            <p className="text-[10px] font-bold text-white truncate">{activeText.font}</p>
                                        </button>
                                        <div className="flex flex-col bg-white/5 p-3 rounded-xl border border-white/10">
                                            <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest block mb-0.5">Cor</span>
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="color"
                                                    value={activeText.color}
                                                    onChange={e => handleTextStyleChange('color', e.target.value)}
                                                    className="w-full h-4 p-0 rounded-sm border-none bg-transparent cursor-pointer"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-3 pt-2 border-t border-white/5">
                                        <div className="flex justify-between items-center">
                                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Tamanho</label>
                                            <span className="text-[10px] font-black text-violet-400">{activeText.size}px</span>
                                        </div>
                                        <input
                                            type="range"
                                            min="10"
                                            max="300"
                                            value={activeText.size}
                                            onChange={e => handleTextStyleChange('size', parseInt(e.target.value, 10))}
                                            className="w-full appearance-none bg-white/10 h-1 rounded-full accent-violet-500 cursor-pointer"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-4 gap-2">
                                    <button
                                        onClick={() => handleTextStyleChange('align', 'left')}
                                        className={`p-2 rounded-xl border transition-all ${activeText.align === 'left' ? 'bg-violet-600 border-violet-500 text-white shadow-lg shadow-violet-900/40' : 'bg-white/5 border-white/5 text-slate-500 hover:bg-white/10'}`}
                                    >
                                        <IconAlignLeft className="w-4 h-4 mx-auto" />
                                    </button>
                                    <button
                                        onClick={() => handleTextStyleChange('align', 'center')}
                                        className={`p-2 rounded-xl border transition-all ${activeText.align === 'center' ? 'bg-violet-600 border-violet-500 text-white shadow-lg shadow-violet-900/40' : 'bg-white/5 border-white/5 text-slate-500 hover:bg-white/10'}`}
                                    >
                                        <IconAlignCenter className="w-4 h-4 mx-auto" />
                                    </button>
                                    <button
                                        onClick={() => handleTextStyleChange('align', 'right')}
                                        className={`p-2 rounded-xl border transition-all ${activeText.align === 'right' ? 'bg-violet-600 border-violet-500 text-white shadow-lg shadow-violet-900/40' : 'bg-white/5 border-white/5 text-slate-500 hover:bg-white/10'}`}
                                    >
                                        <IconAlignRight className="w-4 h-4 mx-auto" />
                                    </button>
                                    <button
                                        onClick={() => handleTextStyleChange('textTransform', activeText.textTransform === 'uppercase' ? 'none' : 'uppercase')}
                                        className={`p-2 rounded-xl border transition-all ${activeText.textTransform === 'uppercase' ? 'bg-violet-600 border-violet-500 text-white shadow-lg shadow-violet-900/40' : 'bg-white/5 border-white/5 text-slate-500 hover:bg-white/10'}`}
                                    >
                                        <span className="text-[10px] font-black italic">Aa</span>
                                    </button>
                                </div>

                                <div className="p-4 bg-white/5 rounded-2xl border border-white/5 space-y-4">
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center">
                                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Rotação</label>
                                            <span className="text-[10px] font-black text-violet-400">{activeText.rotation || 0}°</span>
                                        </div>
                                        <input
                                            type="range"
                                            min="-180"
                                            max="180"
                                            value={activeText.rotation || 0}
                                            onChange={e => handleTextStyleChange('rotation', parseInt(e.target.value, 10))}
                                            className="w-full appearance-none bg-white/10 h-1 rounded-full accent-violet-500 cursor-pointer"
                                        />
                                    </div>
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center">
                                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Opacidade</label>
                                            <span className="text-[10px] font-black text-violet-400">{Math.round((activeText.opacity || 1) * 100)}%</span>
                                        </div>
                                        <input
                                            type="range"
                                            min="0"
                                            max="1"
                                            step="0.01"
                                            value={activeText.opacity || 1}
                                            onChange={e => handleTextStyleChange('opacity', parseFloat(e.target.value))}
                                            className="w-full appearance-none bg-white/10 h-1 rounded-full accent-violet-500 cursor-pointer"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <button
                                        onClick={() => setActiveTextId(null)}
                                        className="w-full group relative overflow-hidden bg-white text-slate-900 font-black py-4 rounded-2xl transition-all hover:scale-[1.02] active:scale-[0.98] shadow-xl shadow-white/5"
                                    >
                                        <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                        <span className="relative z-10 flex items-center justify-center gap-2 uppercase text-xs tracking-tighter">
                                            Confirmar Textos <IconCheck className="w-4 h-4" />
                                        </span>
                                    </button>

                                    <button
                                        onClick={deleteActiveText}
                                        className="w-full flex items-center justify-center gap-2 text-[10px] uppercase font-black tracking-widest text-slate-500 hover:text-red-400 transition-colors"
                                    >
                                        <IconTrash className="w-3.5 h-3.5" /> Excluir Camada
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="p-8 border-2 border-dashed border-white/5 rounded-3xl flex flex-col items-center justify-center text-center space-y-3">
                                <div className="p-4 bg-white/5 rounded-full">
                                    <IconText className="w-8 h-8 text-slate-700" />
                                </div>
                                <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest leading-relaxed">
                                    Clique na imagem para<br />adicionar uma nova camada
                                </p>
                            </div>
                        )}
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-2xl z-50 flex items-center justify-center p-2 sm:p-6" onClick={onClose}>
            <div
                className="bg-[#020617] border border-white/10 rounded-3xl w-full max-w-[1400px] h-full sm:h-[92vh] flex flex-col overflow-hidden shadow-[0_0_100px_-20px_rgba(0,0,0,0.5)] relative"
                onClick={(e) => e.stopPropagation()}
                style={{
                    background: 'radial-gradient(circle at 50% 0%, #1e1b4b 0%, #020617 100%)'
                }}
            >
                {/* Background Glows */}
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-600/10 blur-[120px] rounded-full -z-10 pointer-events-none"></div>
                <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-600/10 blur-[120px] rounded-full -z-10 pointer-events-none"></div>

                <header className="flex items-center justify-between px-6 py-3 border-b border-white/10 flex-shrink-0 bg-black/40 backdrop-blur-xl z-30">
                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-3">
                            <div className="bg-gradient-to-br from-violet-500 to-indigo-600 p-2 rounded-xl border border-white/20 shadow-lg shadow-violet-500/20">
                                <IconSparkles className="w-4 h-4 text-white" />
                            </div>
                            <div className="hidden lg:block">
                                <h2 className="text-sm font-black text-white tracking-widest uppercase flex items-center gap-2">
                                    Impactar <span className="text-violet-400">Studio</span>
                                </h2>
                            </div>
                        </div>

                        <div className="h-8 w-[1px] bg-white/10"></div>

                        {/* Top Toolbar (Main Tools) */}
                        <div className="flex items-center bg-white/5 rounded-2xl p-1 border border-white/5">
                            <button
                                onClick={() => setActiveTool('text')}
                                className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${activeTool === 'text' ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/20' : 'text-slate-400 hover:text-white'}`}
                            >
                                <IconPencil className="w-4 h-4" />
                                <span className="text-[10px] font-black uppercase tracking-widest hidden sm:block">Texto</span>
                            </button>
                            <button
                                onClick={() => setActiveTool('ai_text')}
                                className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${activeTool === 'ai_text' ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/20' : 'text-slate-400 hover:text-white'}`}
                            >
                                <IconSparkles className="w-4 h-4" />
                                <span className="text-[10px] font-black uppercase tracking-widest hidden sm:block">IA Magic</span>
                            </button>
                            <div className="w-[1px] h-4 bg-white/10 mx-1"></div>
                            <button
                                onClick={() => setActiveTool('remove')}
                                className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${activeTool === 'remove' ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/20' : 'text-slate-400 hover:text-white'}`}
                            >
                                <IconTrash className="w-4 h-4" />
                                <span className="text-[10px] font-black uppercase tracking-widest hidden sm:block">Remover</span>
                            </button>
                            <button
                                onClick={() => setActiveTool('fill')}
                                className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${activeTool === 'fill' ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/20' : 'text-slate-400 hover:text-white'}`}
                            >
                                <IconWand className="w-4 h-4" />
                                <span className="text-[10px] font-black uppercase tracking-widest hidden sm:block">IA Fill</span>
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        {/* Undo Controls */}
                        <div className="flex items-center gap-1 bg-white/5 rounded-xl p-1 border border-white/5 mr-2">
                            <button
                                onClick={undoLastEdit}
                                disabled={history.length <= 1}
                                className="p-2 rounded-lg text-slate-400 hover:text-white disabled:opacity-20 transition-all"
                                title="Desfazer"
                            >
                                <IconArrowPath className="w-4 h-4 -scale-x-100" />
                            </button>
                        </div>

                        <div className="h-8 w-[1px] bg-white/10 hidden sm:block"></div>

                        <button
                            onClick={onClose}
                            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-all"
                        >
                            <IconXMark className="w-5 h-5" />
                        </button>

                        <button
                            onClick={handleSaveAndClose}
                            className="bg-white text-slate-900 px-6 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-violet-50 transition-all flex items-center gap-2 shadow-xl shadow-white/5"
                        >
                            Exportar <IconCheck className="w-4 h-4" />
                        </button>
                    </div>
                </header>

                <div className="flex-1 flex overflow-hidden min-h-0">
                    {/* Left Sidebar (Gallery & Layers) */}
                    <aside className={`
                        ${isPresetGalleryOpen ? 'w-[320px]' : 'w-0'} 
                        bg-black/30 border-r border-white/10 flex flex-col relative overflow-hidden flex-shrink-0 transition-all duration-500 ease-out z-20
                    `}>
                        <div className="flex p-1 bg-black/40 m-4 mb-2 rounded-xl border border-white/10">
                            <button
                                onClick={() => setLeftTab('gallery')}
                                className={`flex-1 py-2 px-3 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${leftTab === 'gallery' ? 'bg-white/10 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                            >
                                Galeria
                            </button>
                            <button
                                onClick={() => setLeftTab('layers')}
                                className={`flex-1 py-2 px-3 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${leftTab === 'layers' ? 'bg-white/10 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                            >
                                Camadas
                            </button>
                        </div>

                        <div className="flex-1 min-h-0 relative">
                            {leftTab === 'gallery' ? (
                                <TextPresetGallery
                                    isOpen={true}
                                    onClose={() => setIsPresetGalleryOpen(false)}
                                    onSelectPreset={handleSelectPreset}
                                    onSelectFont={handleSelectFont}
                                    selectedPresetId={selectedPresetId}
                                    selectedFont={activeText?.font}
                                    inline={true}
                                />
                            ) : (
                                <div className="p-4 space-y-3 overflow-y-auto h-full custom-scrollbar">
                                    <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Camadas de Texto</h4>
                                    {textElements.length === 0 ? (
                                        <div className="text-center py-10 opacity-40">
                                            <IconText className="w-12 h-12 mx-auto mb-4 text-slate-600" />
                                            <p className="text-[10px] text-slate-600 font-bold uppercase">Nenhuma camada</p>
                                        </div>
                                    ) : (
                                        textElements.map((layer, index) => (
                                            <button
                                                key={layer.id}
                                                onClick={() => {
                                                    setActiveTextId(layer.id);
                                                    setActiveTool('text');
                                                }}
                                                className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all ${activeTextId === layer.id ? 'bg-violet-600/20 border-violet-500/30 text-white shadow-lg shadow-violet-900/10' : 'bg-white/5 border-transparent text-slate-400 hover:bg-white/10'}`}
                                            >
                                                <div className="w-8 h-8 rounded-lg bg-black/40 flex items-center justify-center text-xs font-black shrink-0">
                                                    {index + 1}
                                                </div>
                                                <div className="flex-1 text-left min-w-0">
                                                    <p className="text-[10px] font-black truncate">{layer.text || 'Sem texto'}</p>
                                                    <p className="text-[8px] font-bold text-slate-500 uppercase">{layer.font}</p>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <div className="w-2 h-2 rounded-full bg-violet-500 shadow-[0_0_8px_rgba(139,92,246,0.6)]" style={{ opacity: activeTextId === layer.id ? 1 : 0.2 }}></div>
                                                </div>
                                            </button>
                                        ))
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Control Tab to close left bar */}
                        <button
                            onClick={() => setIsPresetGalleryOpen(false)}
                            className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-12 bg-white/10 hover:bg-white/20 border border-white/10 rounded-full flex items-center justify-center text-slate-400 hover:text-white transition-all backdrop-blur-md group z-50 overflow-hidden"
                            title="Fechar Galeria"
                        >
                            <IconChevronLeft className="w-4 h-4 -ml-1 group-hover:scale-125 transition-transform" />
                        </button>
                    </aside>

                    {/* Canvas Area (Center) */}
                    <main className="flex-1 relative flex flex-col bg-black/20 overflow-hidden min-w-0"
                        onMouseMove={handleMouseMove}
                        onMouseUp={handleMouseUp}
                        onTouchMove={handleTouchMove}
                        onTouchEnd={handleTouchEnd}
                    >
                        {/* Toggle Button for Gallery (When closed) */}
                        {!isPresetGalleryOpen && (
                            <button
                                onClick={() => setIsPresetGalleryOpen(true)}
                                className="absolute left-6 top-6 z-20 p-3 bg-black/40 backdrop-blur-md rounded-2xl border border-white/10 text-slate-400 hover:text-white transition-all shadow-2xl flex items-center gap-3 group overflow-hidden max-w-[48px] hover:max-w-[140px] hover:bg-violet-600/20 hover:border-violet-500/30"
                            >
                                <IconCollection className="w-5 h-5 flex-shrink-0" />
                                <span className="text-[10px] font-black uppercase tracking-widest whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">Abrir Galeria</span>
                            </button>
                        )}

                        {/* Toggle Button for Options (When closed) */}
                        {!isRightSidebarOpen && (
                            <button
                                onClick={() => setIsRightSidebarOpen(true)}
                                className="absolute right-6 top-6 z-20 p-3 bg-black/40 backdrop-blur-md rounded-2xl border border-white/10 text-slate-400 hover:text-white transition-all shadow-2xl flex items-center gap-3 group overflow-hidden flex-row-reverse max-w-[48px] hover:max-w-[140px] hover:bg-violet-600/20 hover:border-violet-500/30"
                            >
                                <IconAdjustmentsHorizontal className="w-5 h-5 flex-shrink-0" />
                                <span className="text-[10px] font-black uppercase tracking-widest whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">Abrir Ajustes</span>
                            </button>
                        )}
                        <div
                            ref={imageContainerRef}
                            className="flex-1 relative flex items-center justify-center p-4 sm:p-12 overflow-hidden select-none touch-none"
                            onMouseDown={() => { isTextInteractionRef.current = false; }}
                            onClick={handleCanvasClick}
                        >
                            <div className="relative shadow-[0_0_100px_-20px_rgba(0,0,0,1)] rounded-lg overflow-hidden group/canvas">
                                {/* Checkerboard Background for Canvas */}
                                <div className="absolute inset-0 z-0 pointer-events-none opacity-20" style={{
                                    backgroundImage: 'linear-gradient(45deg, #1f2937 25%, transparent 25%), linear-gradient(-45deg, #1f2937 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #1f2937 75%), linear-gradient(-45deg, transparent 75%, #1f2937 75%)',
                                    backgroundSize: '20px 20px',
                                    backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px'
                                }}></div>

                                <canvas ref={canvasRef} className="max-w-full max-h-[calc(90vh-120px)] block relative z-1" />
                                <canvas
                                    ref={maskCanvasRef}
                                    className={`absolute inset-0 max-w-full max-h-full block z-2 transition-opacity duration-300 opacity-50 ${activeTool === 'remove' || activeTool === 'fill' ? 'cursor-crosshair' : 'pointer-events-none'}`}
                                    onMouseDown={startDrawing}
                                    onMouseUp={stopDrawing}
                                    onMouseOut={stopDrawing}
                                    onMouseMove={draw}
                                />

                                {/* Interface de Texto (Camadas Interativas) */}
                                <div className="absolute inset-0 z-3 pointer-events-none overflow-hidden">
                                    {textElements.map((t) => (
                                        <div
                                            key={t.id}
                                            className={`
                                                absolute cursor-move select-none touch-none pointer-events-auto group/text
                                                ${activeTextId === t.id ? 'z-10' : 'z-0'}
                                                transition-all duration-200
                                            `}
                                            style={{
                                                left: `${(t.x / (canvasRef.current?.width || 1)) * 100}%`,
                                                top: `${(t.y / (canvasRef.current?.height || 1)) * 100}%`,
                                                transform: `translateX(${t.align === 'center' ? '-50%' : t.align === 'right' ? '-100%' : '0'}) translateY(-50%) rotate(${t.rotation || 0}deg)`,
                                                transformOrigin: 'center center',
                                                pointerEvents: isDrawing ? 'none' : 'auto',
                                                outline: t.id === activeTextId ? '2px dashed #8b5cf6' : 'none',
                                                outlineOffset: '4px'
                                            }}
                                            onMouseDown={(e) => handleTextMouseDown(e, t.id)}
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            {t.isEditing ? (
                                                <input
                                                    type="text"
                                                    value={t.text}
                                                    onChange={e => handleTextChange(t.id, e.target.value)}
                                                    onBlur={() => setTextElements(p => p.map(txt => txt.id === t.id ? { ...txt, isEditing: false } : txt))}
                                                    autoFocus
                                                    className="bg-black/80 border-2 border-violet-500 outline-none p-2 w-full min-w-[5ch] text-center rounded backdrop-blur-sm shadow-2xl"
                                                    style={{
                                                        color: t.color,
                                                        fontFamily: t.font,
                                                        fontSize: `${t.size * ((canvasRef.current?.getBoundingClientRect().width || 1) / (canvasRef.current?.width || 1))}px`,
                                                        fontWeight: t.weight,
                                                        textTransform: t.textTransform || 'none',
                                                    }}
                                                />
                                            ) : (
                                                <div
                                                    className="whitespace-pre-wrap leading-tight"
                                                    onDoubleClick={() => {
                                                        setTextElements(p => p.map(txt => ({ ...txt, isEditing: txt.id === t.id })))
                                                        setActiveTextId(t.id)
                                                    }}
                                                    style={{
                                                        fontFamily: t.font,
                                                        fontSize: `${t.size * ((canvasRef.current?.getBoundingClientRect().width || 1) / (canvasRef.current?.width || 1))}px`,
                                                        color: t.color,
                                                        fontWeight: t.weight,
                                                        textAlign: t.align,
                                                        textShadow: generateTextShadowCSS(t),
                                                        opacity: t.opacity !== undefined ? t.opacity : 1,
                                                        letterSpacing: `${t.letterSpacing}px`,
                                                        textTransform: t.textTransform || 'none',
                                                        WebkitTextStroke: t.outlineEnabled ? `${t.outlineWidth}px ${t.outlineColor}` : 'none',
                                                        backgroundColor: t.backgroundEnabled ? t.backgroundColor : 'transparent',
                                                        padding: t.backgroundEnabled ? `${t.backgroundPadding}px` : '0',
                                                        borderRadius: t.backgroundEnabled ? `${t.backgroundRadius}px` : '0',
                                                    }}
                                                >
                                                    {t.text}
                                                </div>
                                            )}

                                            {/* Controles de Camada Ativa */}
                                            {activeTextId === t.id && (
                                                <div className="absolute -top-10 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-black/80 backdrop-blur-md px-1.5 py-1 rounded-full border border-white/10 shadow-2xl opacity-0 group-hover/text:opacity-100 transition-opacity">
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); deleteActiveText(); }}
                                                        className="p-1.5 rounded-full text-red-400 hover:bg-red-500/20 transition-colors"
                                                        title="Excluir"
                                                    >
                                                        <IconTrash className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* HUD de Ferramenta */}
                            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-4 pointer-events-none">
                                {(activeTool === 'remove' || activeTool === 'fill') && (
                                    <div className="bg-black/60 backdrop-blur-xl px-6 py-4 rounded-3xl border border-white/10 flex items-center gap-8 shadow-2xl animate-slide-up pointer-events-auto">
                                        <div className="flex flex-col gap-2">
                                            <div className="flex justify-between items-center gap-4">
                                                <span className="text-[10px] font-black text-white uppercase tracking-widest">Tamanho do Pincel</span>
                                                <span className="text-xs font-bold text-violet-400">{brushSize}px</span>
                                            </div>
                                            <input
                                                type="range"
                                                min="5"
                                                max="150"
                                                value={brushSize}
                                                onChange={(e) => setBrushSize(parseInt(e.target.value, 10))}
                                                className="w-48 appearance-none bg-white/10 h-1.5 rounded-full accent-violet-500 cursor-pointer"
                                            />
                                        </div>

                                        <button
                                            onClick={clearMask}
                                            className="p-3 rounded-2xl bg-white/5 text-slate-300 hover:text-white hover:bg-white/10 transition-all active:scale-95"
                                            title="Limpar Pincel"
                                        >
                                            <IconArrowPath className="w-5 h-5" />
                                        </button>
                                    </div>
                                )}

                                {activeTool === 'text' && !activeTextId && (
                                    <div className="bg-violet-600/80 backdrop-blur-md px-6 py-3 rounded-full text-white font-black text-[10px] uppercase tracking-widest shadow-2xl animate-pulse shadow-violet-600/20 border border-white/20 pointer-events-auto">
                                        Clique em qualquer lugar para adicionar texto
                                    </div>
                                )}
                            </div>
                        </div>
                    </main>

                    {/* Right Sidebar (Options Panel) */}
                    <aside className={`
                        ${isRightSidebarOpen ? 'w-[320px]' : 'w-0'} 
                        bg-black/40 backdrop-blur-3xl border-l border-white/5 flex flex-col relative overflow-hidden flex-shrink-0 transition-all duration-500 ease-out z-20
                    `}>
                        <div className="flex-1 overflow-y-auto p-5 custom-scrollbar">
                            {renderOptionsPanel()}
                        </div>

                        {/* Control Tab to close right bar */}
                        <button
                            onClick={() => setIsRightSidebarOpen(false)}
                            className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-12 bg-white/10 hover:bg-white/20 border border-white/10 rounded-full flex items-center justify-center text-slate-400 hover:text-white transition-all backdrop-blur-md group z-50 overflow-hidden"
                            title="Fechar Ajustes"
                        >
                            <IconChevronRight className="w-4 h-4 -mr-1 group-hover:scale-125 transition-transform" />
                        </button>
                    </aside>
                </div>

                {isLoading && (
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-[100] flex flex-col items-center justify-center gap-4 text-white animate-fade-in text-center p-8">
                        <div className="relative">
                            <div className="absolute inset-0 bg-violet-600 blur-2xl opacity-40 animate-pulse"></div>
                            <IconArrowPath className="w-16 h-16 animate-spin text-white relative z-10" />
                        </div>
                        <div>
                            <h3 className="text-2xl font-black tracking-tight uppercase">Processando Arte</h3>
                            <p className="text-slate-400 font-medium">A IA do Impactar está aplicando seus ajustes...</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ImageEditor;
