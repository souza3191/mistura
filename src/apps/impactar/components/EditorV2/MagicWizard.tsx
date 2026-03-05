import { useState, useEffect } from 'react';
import { X, Wand2, Heart, Zap, Quote, Briefcase, Tag, Image as ImageIcon } from 'lucide-react';
import { TextPreset, TextLayer } from './types';
import { textPresets } from './data/presets';
import { v4 as uuidv4 } from 'uuid';

interface MagicWizardProps {
    isOpen: boolean;
    onClose: () => void;
    onCreate: (layers: TextLayer[], backgroundUrl: string | null) => void;
    initialPrompt?: string;
}

type Vibe = 'therapy' | 'promo' | 'quote' | 'modern' | 'business' | 'impact';

interface VibeOption {
    id: Vibe;
    name: string;
    icon: typeof Heart;
    description: string;
    color: string;
}

const vibes: VibeOption[] = [
    {
        id: 'therapy',
        name: '🧠 Terapia',
        icon: Heart,
        description: 'Cores calmantes, fontes elegantes e tons terapêuticos',
        color: 'from-purple-600 to-indigo-600',
    },
    {
        id: 'impact',
        name: '🚀 Impacto',
        icon: Zap,
        description: 'Design de alta conversão, negrito e ultra moderno',
        color: 'from-fuchsia-600 to-purple-600',
    },
    {
        id: 'promo',
        name: '🔥 Promoção',
        icon: Tag,
        description: 'Alto impacto, cores vibrantes e chamativas',
        color: 'from-red-600 to-orange-600',
    },
    {
        id: 'quote',
        name: '💭 Frase',
        icon: Quote,
        description: 'Estilo inspirador para quotes e reflexões',
        color: 'from-blue-600 to-cyan-600',
    },
    {
        id: 'modern',
        name: '✨ Moderno',
        icon: Wand2,
        description: 'Design minimalista e contemporâneo',
        color: 'from-emerald-600 to-teal-600',
    },
    {
        id: 'business',
        name: '💼 Profissional',
        icon: Briefcase,
        description: 'Corporativo, confiável e elegante',
        color: 'from-slate-600 to-gray-600',
    },
];

// Função para extrair keywords do texto e sugerir imagens de fundo
function suggestBackgroundImages(text: string, vibe: Vibe): string[] {
    const lowerText = text.toLowerCase();

    const keywords: Record<string, string[]> = {
        nature: ['natureza', 'floresta', 'árvore', 'montanha', 'mar', 'praia', 'céu', 'sol', 'lua', 'flor', 'jardim'],
        abstract: ['abstrato', 'arte', 'design', 'criativo', 'moderno', 'minimalista', 'geometrico'],
        business: ['negócio', 'trabalho', 'escritório', 'profissional', 'equipe', 'reunião', 'sucesso'],
        wellness: ['saúde', 'bem-estar', 'yoga', 'meditação', 'calma', 'paz', 'relaxar', 'terapia'],
        motivation: ['motivação', 'sucesso', 'força', 'coragem', 'determinação', 'objetivo', 'meta'],
        love: ['amor', 'coração', 'relacionamento', 'afeto', 'carinho', 'paixão'],
        food: ['comida', 'alimento', 'receita', 'cozinha', 'restaurante', 'café'],
        travel: ['viajar', 'viagem', 'aventura', 'destino', 'turismo', 'explorar'],
    };

    let matchedKeywords: string[] = [];
    for (const [category, words] of Object.entries(keywords)) {
        for (const word of words) {
            if (lowerText.includes(word)) {
                matchedKeywords.push(category);
                break;
            }
        }
    }

    if (matchedKeywords.length === 0) {
        const vibeKeywords: Record<Vibe, string> = {
            therapy: 'wellness',
            promo: 'abstract',
            quote: 'motivation',
            modern: 'abstract',
            business: 'business',
            impact: 'abstract',
        };
        matchedKeywords.push(vibeKeywords[vibe]);
    }

    const images: string[] = [];
    const categories = matchedKeywords.length > 0 ? matchedKeywords : ['abstract'];

    for (let i = 0; i < 4; i++) {
        const category = categories[i % categories.length];
        const seed = Math.floor(Math.random() * 1000);
        // Using picsum with seeds for reliability and diversity
        images.push(`https://picsum.photos/seed/${seed}/1080/1080`);
    }

    return images;
}

// Heurística de design de alto nível
const DESIGN_TOKENS = {
    fontPairs: [
        { title: 'Bebas Neue, sans-serif', subtitle: 'Montserrat, sans-serif' },
        { title: 'Playfair Display, serif', subtitle: 'Inter, sans-serif' },
        { title: 'Oswald, sans-serif', subtitle: 'Poppins, sans-serif' },
        { title: 'Montserrat, sans-serif', subtitle: 'Raleway, sans-serif' },
        { title: 'Inter, sans-serif', subtitle: 'Roboto, sans-serif' },
    ],
    colors: {
        therapy: ['#FFFFFF', '#E0AAFF', '#BDE0FE'],
        promo: ['#FFFF00', '#FF0000', '#FFFFFF'],
        quote: ['#FFFFFF', '#F8F9FA', '#E9ECEF'],
        modern: ['#00FF88', '#00D4FF', '#FFFFFF'],
        business: ['#FFFFFF', '#F1F2F6', '#CED4DA'],
        impact: ['#22C55E', '#FFFFFF', '#000000'],
    },
    textStyles: {
        modern: {
            fontFamily: 'Inter, sans-serif',
            fontSize: 42,
            fontWeight: 500,
            color: '#FFFFFF',
            textAlign: 'center' as const,
            lineHeight: 1.4,
            letterSpacing: 0,
            opacity: 1,
            rotation: 0,
            textShadow: { enabled: false, x: 0, y: 0, blur: 0, color: 'transparent' },
            textStroke: { enabled: false, width: 0, color: 'transparent' },
        }
    }
};

function getLuminance(hex: string): number {
    const rgb = hex.startsWith('#') ? hex.slice(1) : hex;
    const r = parseInt(rgb.slice(0, 2), 16) / 255;
    const g = parseInt(rgb.slice(2, 4), 16) / 255;
    const b = parseInt(rgb.slice(4, 6), 16) / 255;
    const a = [r, g, b].map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
    return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
}

function smartSplitText(text: string): { title: string; subtitle: string } {
    const trimmed = text.trim();

    // Se já tem quebra de linha manual, respeitar
    if (trimmed.includes('\n')) {
        const lines = trimmed.split('\n');
        const title = lines[0].trim();
        const subtitle = lines.slice(1).join('\n').trim();
        return { title, subtitle };
    }

    // Se for curto (até 25 caracteres), vira só título
    if (trimmed.length <= 25) {
        return { title: trimmed, subtitle: '' };
    }

    // Tentar quebrar em pontuação forte
    const sentenceEndings = ['. ', '! ', '? '];
    for (const ending of sentenceEndings) {
        const index = trimmed.indexOf(ending);
        if (index !== -1 && index >= 10 && index < trimmed.length - 10) {
            return {
                title: trimmed.substring(0, index + 1).trim(),
                subtitle: trimmed.substring(index + 1).trim()
            };
        }
    }

    // Tentar quebrar em vírgula
    const commaIndex = trimmed.indexOf(', ');
    if (commaIndex !== -1 && commaIndex >= 10 && commaIndex < trimmed.length - 10) {
        return {
            title: trimmed.substring(0, commaIndex).trim(),
            subtitle: trimmed.substring(commaIndex + 2).trim()
        };
    }

    // Quebra inteligente por proporção (30-40% para título, resto subtítulo)
    const words = trimmed.split(' ');
    if (words.length > 3) {
        const splitPoint = Math.ceil(words.length * 0.35);
        return {
            title: words.slice(0, splitPoint).join(' '),
            subtitle: words.slice(splitPoint).join(' ')
        };
    }

    return { title: trimmed, subtitle: '' };
}

function impactifyText(text: string): string {
    const replacements: Record<string, string> = {
        'dica': 'segredo revelado',
        'dicas': 'segredos guardados a sete chaves',
        'como': 'o caminho exato para',
        'ajuda': 'libertação imediata',
        'falha': 'erro catastrófico',
        'problema': 'obstáculo invisível que te trava',
        'bom': 'extraordinário e raro',
        'fazer': 'dominar com maestria',
        'aprender': 'desbloquear o poder de',
        'mudar': 'transformar radicalmente',
        'triste': 'profundamente angustiado',
        'medo': 'bloqueio emocional paralisante',
        'ansiedade': 'tempestade mental avassaladora',
        'passos': 'chaves mestras',
        'jeito': 'método infalível',
        'coisa': 'estratégia única',
        'evitar': 'blindar-se contra',
        'perigo': 'risco iminente',
        'vencer': 'aniquilar',
        'ruim': 'altamente tóxico',
        'mente': 'seu império mental',
        'vida': 'sua existência extraordinária',
        'felicidade': 'plenitude inabalável',
        'sucesso': 'ascensão imparável',
        'estresse': 'colapso nervoso iminente',
        'trauma': 'ferida profunda da alma',
        'curar': 'reprocessar e libertar',
        'terapia': 'jornada de alta performance emocional',
        'sofrer': 'ser escravo da própria dor',
        'liberdade': 'soberania emocional absoluta',
    };

    let newText = text;
    for (const [old, replacement] of Object.entries(replacements)) {
        const regex = new RegExp(`\\b${old}\\b`, 'gi');
        newText = newText.replace(regex, replacement);
    }
    return newText;
}

function calculateFontSize(textLength: number, isTitle: boolean, vibe: Vibe): number {
    let baseSize = isTitle ? 84 : 42;

    if (vibe === 'impact' && isTitle) baseSize = 130; // Mais punch

    if (textLength > 150) return baseSize * 0.35;
    if (textLength > 100) return baseSize * 0.45;
    if (textLength > 60) return baseSize * 0.6;
    if (textLength > 30) return baseSize * 0.8;
    if (textLength > 15) return baseSize * 0.95;

    return baseSize;
}

export function MagicWizard({ isOpen, onClose, onCreate, initialPrompt }: MagicWizardProps) {
    const [text, setText] = useState(initialPrompt || '');
    const [selectedVibe, setSelectedVibe] = useState<Vibe>('therapy');
    const [isGenerating, setIsGenerating] = useState(false);
    const [backgroundImages, setBackgroundImages] = useState<string[]>([]);
    const [selectedBackground, setSelectedBackground] = useState<string | null>(null);
    const [useSolidColor, setUseSolidColor] = useState(true);
    const [showPreview, setShowPreview] = useState(false);
    const [previewLayers, setPreviewLayers] = useState<TextLayer[]>([]);

    useEffect(() => {
        if (isOpen && initialPrompt) {
            setText(initialPrompt);
        }
    }, [isOpen, initialPrompt]);

    useEffect(() => {
        if (text.trim()) {
            const images = suggestBackgroundImages(text, selectedVibe);
            setBackgroundImages(images);
        }
    }, [text, selectedVibe]);

    if (!isOpen) return null;

    const handleGenerate = () => {
        if (!text.trim()) return;

        setIsGenerating(true);

        setTimeout(() => {
            // Especialista de Cópia: Aprimora o texto para impacto se for uma vibe moderna/impacto
            const enhancedText = (selectedVibe === 'impact' || selectedVibe === 'promo')
                ? impactifyText(text)
                : text;

            const { title, subtitle } = smartSplitText(enhancedText);
            const pair = DESIGN_TOKENS.fontPairs[Math.floor(Math.random() * DESIGN_TOKENS.fontPairs.length)];
            let themeColors = [...(DESIGN_TOKENS.colors[selectedVibe] || DESIGN_TOKENS.colors.modern)];

            // Ajuste de contraste inteligente: Se for usar imagem, assumimos alto contraste fundo escuro (mais comum em redes sociais)
            // Ou se for cor sólida, poderíamos detectar a cor do fundo aqui.
            // Para garantir "design pronto", forçamos cores legíveis baseadas na vibe.
            if (!useSolidColor) {
                // Se tem imagem de fundo, garantir que o título não seja escuro demais sem stroke
                if (getLuminance(themeColors[0]) < 0.3) {
                    themeColors[0] = '#FFFFFF';
                }
            }

            // Tentar aplicar um Layout Premium baseado no conteúdo
            let layersToUse: TextLayer[] = [];
            let appliedPremium = false;

            // 1. Detectar se é uma lista (contém 1., 2., 3. ou similar)
            const listItems = enhancedText.split('\n').filter(line => /^\d+[\.\)]|[-•*]/.test(line.trim()));

            if ((selectedVibe === 'impact' || selectedVibe === 'therapy') && listItems.length >= 3) {
                const listPreset = textPresets.find(p => p.id === 'premium-list-1');
                if (listPreset && 'layers' in listPreset) {
                    layersToUse = listPreset.layers.map((l, i) => {
                        let textToUse = l.text;
                        if (l.text.includes('PASSO') && listItems[Math.floor(i / 2)]) {
                            // Deixa o PASSO 01 etc
                        } else if (listItems[Math.floor(i / 2)]) {
                            textToUse = listItems[Math.floor(i / 2)].replace(/^\d+[\.\)]|[-•*]/, '').trim();
                        }
                        return {
                            id: uuidv4(),
                            text: textToUse,
                            zIndex: 10 + i,
                            locked: false,
                            visible: true,
                            x: l.relativeX * 1080,
                            y: l.relativeY * 1080,
                            width: l.width || 800,
                            height: 150, // Default height for list layers
                            style: {
                                ...DESIGN_TOKENS.textStyles.modern,
                                ...l.style
                            }
                        } as TextLayer;
                    });
                    appliedPremium = true;
                }
            }

            // 2. Detectar se tem porcentagem (dados)
            if (!appliedPremium && enhancedText.includes('%')) {
                const dataPreset = textPresets.find(p => p.id === 'premium-data-1');
                if (dataPreset && 'layers' in dataPreset) {
                    const percentMatch = enhancedText.match(/(\d+)%/);
                    layersToUse = dataPreset.layers.map((l, i) => {
                        let textToUse = l.text;
                        if (i === 0 && percentMatch) textToUse = percentMatch[0];
                        else if (i === 1) textToUse = title;
                        return {
                            id: uuidv4(),
                            text: textToUse,
                            zIndex: 10 + i,
                            locked: false,
                            visible: true,
                            x: l.relativeX * 1080,
                            y: l.relativeY * 1080,
                            width: l.width || 800,
                            height: i === 0 ? 300 : 200,
                            style: {
                                ...DESIGN_TOKENS.textStyles.modern,
                                ...l.style
                            }
                        } as TextLayer;
                    });
                    appliedPremium = true;
                }
            }

            const titleFontSize = calculateFontSize(title.length, true, selectedVibe);

            // 3. Fallback ou Layout Dinâmico
            if (!appliedPremium) {
                const layouts = ['center', 'asymmetric', 'bottom-heavy', 'top-left'];
                const selectedLayout = (selectedVibe === 'impact' || selectedVibe === 'promo')
                    ? layouts[Math.floor(Math.random() * layouts.length)]
                    : 'center';

                let titleX = 540;
                let titleY = subtitle ? 480 : 540;
                let textAlign: 'left' | 'center' | 'right' = 'center';
                let titleRotation = 0;

                if (selectedLayout === 'asymmetric') {
                    titleX = 100;
                    titleY = 300;
                    textAlign = 'left';
                    titleRotation = -3;
                } else if (selectedLayout === 'bottom-heavy') {
                    titleY = 700;
                    titleRotation = 2;
                } else if (selectedLayout === 'top-left') {
                    titleX = 80;
                    titleY = 150;
                    textAlign = 'left';
                }

                const titleLayer: TextLayer = {
                    id: uuidv4(),
                    text: title.toUpperCase(),
                    x: titleX,
                    y: titleY,
                    width: selectedLayout === 'asymmetric' ? 800 : 900,
                    height: 200,
                    style: {
                        fontFamily: pair.title,
                        fontSize: selectedVibe === 'impact' ? titleFontSize * 1.5 : titleFontSize,
                        fontWeight: 900,
                        color: themeColors[0],
                        backgroundColor: 'transparent',
                        backgroundOpacity: 1,
                        textAlign: textAlign,
                        lineHeight: 0.9,
                        letterSpacing: selectedVibe === 'impact' ? -4 : (selectedVibe === 'promo' ? 2 : 1),
                        textTransform: 'uppercase',
                        textShadow: {
                            enabled: true,
                            x: 0,
                            y: 0,
                            blur: selectedVibe === 'impact' ? 40 : 20,
                            color: selectedVibe === 'impact' ? 'rgba(0,0,0,0.8)' : (selectedVibe === 'promo' ? 'rgba(255,0,0,0.5)' : 'rgba(0,0,0,0.4)'),
                        },
                        textStroke: {
                            enabled: selectedVibe === 'promo' || selectedVibe === 'impact',
                            width: selectedVibe === 'impact' ? 3 : 2,
                            color: '#000000',
                        },
                        gradient: (selectedVibe === 'promo' || selectedVibe === 'modern' || selectedVibe === 'impact') ? {
                            enabled: true,
                            colors: selectedVibe === 'impact'
                                ? ['#22C55E', '#FFFFFF']
                                : (selectedVibe === 'promo' ? ['#FF0000', '#FFCC00'] : ['#730bda', '#e0aaff']),
                            type: 'linear',
                            angle: selectedVibe === 'impact' ? 135 : 90,
                        } : undefined,
                        opacity: 1,
                        rotation: titleRotation,
                    },
                    zIndex: 10,
                    locked: false,
                    visible: true,
                };
                layersToUse.push(titleLayer);

                if (subtitle) {
                    const subtitleFontSize = calculateFontSize(subtitle.length, false, selectedVibe);
                    const subtitleLayer: TextLayer = {
                        id: uuidv4(),
                        text: subtitle,
                        x: 540,
                        y: 620,
                        width: 850,
                        height: 150,
                        style: {
                            fontFamily: pair.subtitle,
                            fontSize: subtitleFontSize,
                            fontWeight: 500,
                            color: themeColors[1],
                            backgroundColor: 'transparent',
                            backgroundOpacity: 1,
                            textAlign: 'center',
                            lineHeight: 1.4,
                            letterSpacing: 0,
                            textTransform: 'none',
                            textShadow: {
                                enabled: true,
                                x: 1,
                                y: 2,
                                blur: 4,
                                color: 'rgba(0,0,0,0.3)',
                            },
                            textStroke: {
                                enabled: false,
                                width: 1,
                                color: '#000000',
                            },
                            opacity: 0.9,
                            rotation: 0,
                        },
                        zIndex: 9,
                        locked: false,
                        visible: true,
                    };
                    layersToUse.push(subtitleLayer);
                }

                if (selectedVibe === 'therapy' || selectedVibe === 'quote') {
                    const decoratorLayer: TextLayer = {
                        id: uuidv4(),
                        text: selectedVibe === 'therapy' ? '🌿' : '“',
                        x: 540,
                        y: subtitle ? 350 : 400,
                        width: 200,
                        height: 100,
                        style: {
                            fontFamily: pair.title,
                            fontSize: 120,
                            fontWeight: 400,
                            color: themeColors[2],
                            backgroundColor: 'transparent',
                            backgroundOpacity: 1,
                            textAlign: 'center',
                            lineHeight: 1,
                            letterSpacing: 0,
                            textTransform: 'none',
                            textShadow: {
                                enabled: true,
                                x: 0,
                                y: 0,
                                blur: 10,
                                color: 'rgba(0,0,0,0.2)',
                            },
                            textStroke: {
                                enabled: false,
                                width: 1,
                                color: '#000000',
                            },
                            opacity: 0.4,
                            rotation: 0,
                        },
                        zIndex: 8,
                        locked: false,
                        visible: true,
                    };
                    layersToUse.splice(0, 0, decoratorLayer);
                }
            }

            setPreviewLayers(layersToUse);
            setShowPreview(true);
            setIsGenerating(false);
        }, 1200);
    };

    const handleConfirmPreview = () => {
        const backgroundUrl = !useSolidColor && selectedBackground ? selectedBackground : null;
        onCreate(previewLayers, backgroundUrl);
        setShowPreview(false);
        setPreviewLayers([]);
        setSelectedBackground(null);
        setUseSolidColor(true);
        setText('');
        onClose();
    };

    if (showPreview) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
                <div className="bg-[#1a1a2e] rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl border border-white/10">
                    <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-purple-900/40 to-indigo-900/40">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center shadow-lg">
                                <Wand2 className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h2 className="text-lg font-bold text-white">Prévia do Post</h2>
                                <p className="text-xs text-gray-400">Confira antes de aplicar</p>
                            </div>
                        </div>
                        <button onClick={() => setShowPreview(false)} className="p-2 hover:bg-white/10 rounded-lg transition-colors">
                            <X className="w-5 h-5 text-gray-400" />
                        </button>
                    </div>

                    <div className="p-6">
                        <div className="relative aspect-square bg-gray-950 rounded-xl overflow-hidden shadow-inner border border-white/5">
                            {(!useSolidColor && selectedBackground) ? (
                                <img src={selectedBackground} alt="Background" className="absolute inset-0 w-full h-full object-cover" />
                            ) : (
                                <div className="absolute inset-0 bg-gradient-to-br from-gray-900 to-black" />
                            )}

                            {previewLayers.map((layer) => (
                                <div
                                    key={layer.id}
                                    className="absolute"
                                    style={{
                                        left: `${(layer.x / 1080) * 100}%`,
                                        top: `${(layer.y / 1080) * 100}%`,
                                        width: `${(layer.width / 1080) * 100}%`,
                                        height: `${(layer.height / 1080) * 100}%`,
                                        transform: `translate(-50%, -50%) rotate(${layer.style.rotation}deg)`,
                                        fontFamily: layer.style.fontFamily,
                                        fontSize: `${(layer.style.fontSize / 10.8)}%`,
                                        fontWeight: layer.style.fontWeight,
                                        color: layer.style.color,
                                        textAlign: layer.style.textAlign,
                                        lineHeight: layer.style.lineHeight,
                                        letterSpacing: `${layer.style.letterSpacing}px`,
                                        textTransform: layer.style.textTransform,
                                        opacity: layer.style.opacity,
                                        textShadow: layer.style.textShadow.enabled
                                            ? `${layer.style.textShadow.x}px ${layer.style.textShadow.y}px ${layer.style.textShadow.blur}px ${layer.style.textShadow.color}`
                                            : 'none',
                                        WebkitTextStroke: layer.style.textStroke.enabled
                                            ? `${layer.style.textStroke.width}px ${layer.style.textStroke.color}`
                                            : 'none',
                                        whiteSpace: 'pre-wrap',
                                        wordBreak: 'break-word',
                                    }}
                                >
                                    {layer.text}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="px-6 py-4 border-t border-white/10 bg-white/5 flex gap-3">
                        <button onClick={() => setShowPreview(false)} className="flex-1 py-3 px-4 rounded-xl font-semibold bg-gray-700 hover:bg-gray-600 text-white transition-all">
                            Voltar
                        </button>
                        <button onClick={handleConfirmPreview} className="flex-1 py-3 px-4 rounded-xl font-semibold bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-lg transition-all">
                            Aplicar ao Canvas
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <div className="bg-[#1a1a2e] rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl border border-white/10 animate-in fade-in zoom-in duration-300">
                <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-purple-900/40 to-indigo-900/40">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center shadow-lg">
                            <Wand2 className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-white">Criar com IA</h2>
                            <p className="text-xs text-gray-400">Gere posts personalizados em segundos</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-lg transition-colors">
                        <X className="w-5 h-5 text-gray-400" />
                    </button>
                </div>

                <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto scrollbar-thin custom-scrollbar">
                    {/* Copywriting Section */}
                    <div>
                        <div className="flex items-center justify-between mb-2 pl-1">
                            <label className="block text-sm font-semibold text-gray-300">
                                Sugestões de Post de Impacto
                            </label>
                        </div>
                        <div className="grid grid-cols-1 gap-2 mb-4">
                            {IMPACT_TEMPLATES.map((tpl, i) => (
                                <button
                                    key={i}
                                    onClick={() => setText(tpl.text)}
                                    className="flex items-center gap-3 p-3 rounded-xl border border-white/5 bg-white/2 hover:border-purple-500/50 hover:bg-purple-500/5 transition-all text-left"
                                >
                                    <div className="flex-1">
                                        <div className="text-[11px] font-bold text-purple-400 mb-0.5">{tpl.title}</div>
                                        <div className="text-[10px] text-gray-400 leading-tight">{tpl.description}</div>
                                    </div>
                                </button>
                            ))}
                        </div>

                        <label className="block text-sm font-semibold text-gray-300 mb-2 pl-1">
                            O que você quer postar hoje?
                        </label>
                        <textarea
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            placeholder="Ex: 5 dicas para controlar a ansiedade..."
                            className="w-full h-24 bg-gray-950/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none transition-all shadow-inner"
                        />
                        <p className="mt-2 text-[10px] text-gray-500 px-1 italic">
                            * Use os templates acima para estruturar ganchos que prendem a atenção.
                        </p>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-300 mb-3 pl-1">
                            Estilo e Vibe
                        </label>
                        <div className="grid grid-cols-1 gap-2">
                            {vibes.map((vibe) => {
                                const IconComponent = vibe.icon;
                                const isSelected = selectedVibe === vibe.id;
                                return (
                                    <button
                                        key={vibe.id}
                                        onClick={() => setSelectedVibe(vibe.id)}
                                        className={`flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${isSelected
                                            ? 'border-purple-500 bg-purple-500/10 shadow-lg shadow-purple-900/20'
                                            : 'border-white/5 bg-white/2 hover:border-white/20 hover:bg-white/5'
                                            }`}
                                    >
                                        <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${vibe.color} flex items-center justify-center flex-shrink-0 shadow-md`}>
                                            <IconComponent className="w-5 h-5 text-white" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="font-semibold text-white text-sm">{vibe.name}</div>
                                            <div className="text-[11px] text-gray-400 truncate">{vibe.description}</div>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {text.trim() && (
                        <div className="animate-in slide-in-from-bottom-2 duration-300">
                            <div className="flex items-center justify-between mb-3 pl-1">
                                <label className="block text-sm font-semibold text-gray-300 flex items-center gap-2">
                                    <ImageIcon className="w-4 h-4 text-purple-400" />
                                    Sugestões de Fundo
                                </label>
                                <div className="flex bg-gray-900 rounded-lg p-0.5 border border-white/5">
                                    <button onClick={() => setUseSolidColor(true)} className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${useSolidColor ? 'bg-purple-600 text-white' : 'text-gray-500'}`}>COR</button>
                                    <button onClick={() => setUseSolidColor(false)} className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${!useSolidColor ? 'bg-purple-600 text-white' : 'text-gray-500'}`}>IMAGEM</button>
                                </div>
                            </div>

                            {!useSolidColor && backgroundImages.length > 0 ? (
                                <div className="grid grid-cols-4 gap-2">
                                    {backgroundImages.map((imageUrl, index) => (
                                        <button
                                            key={index}
                                            onClick={() => setSelectedBackground(imageUrl)}
                                            className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all ${selectedBackground === imageUrl
                                                ? 'border-purple-500 scale-105 shadow-xl'
                                                : 'border-white/5 hover:border-white/20'
                                                }`}
                                        >
                                            <img src={imageUrl} alt={`Sugestão ${index + 1}`} className="w-full h-full object-cover" />
                                        </button>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-[11px] text-gray-500 text-center py-6 bg-gray-950/50 rounded-xl border border-dashed border-white/5">
                                    {useSolidColor ? "O fundo será uma cor sólida combinando com a vibe." : "Carregando imagens..."}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <div className="px-6 py-5 border-t border-white/10 bg-white/2">
                    <button
                        onClick={handleGenerate}
                        disabled={!text.trim() || isGenerating}
                        className={`w-full py-3.5 px-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${text.trim() && !isGenerating
                            ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-xl shadow-purple-900/40 scale-100 hover:scale-[1.01] active:scale-[0.99]'
                            : 'bg-gray-800 text-gray-600 cursor-not-allowed opacity-50'
                            }`}
                    >
                        {isGenerating ? (
                            <>
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                <span>Criando mágica...</span>
                            </>
                        ) : (
                            <>
                                <Wand2 className="w-5 h-5" />
                                <span>Gerar Post Profissional</span>
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}

const IMPACT_TEMPLATES = [
    {
        title: '🔥 Gancho de Curiosidade',
        text: 'O que ninguém te conta sobre as crises de ansiedade...\n\nA verdade é que seu cérebro está tentando te proteger do jeito errado. Se você quer mudar isso, o segredo é o reprocessamento.',
        description: 'Desperta o clique rápido e o desejo de saber mais'
    },
    {
        title: '⚠️ Gancho Contrário',
        text: 'Pare de tentar "controlar" suas emoções.\n\nIsso está drenando sua energia. O verdadeiro segredo é dar um novo significado para a dor.',
        description: 'Quebra de padrão agressiva no feed'
    },
    {
        title: '📈 Gancho de Resultado',
        text: 'Como sair do bloqueio emocional em apenas 3 sessões.\n\nSim, é possível através do método TRG. Confira os 3 pilares da libertação.',
        description: 'Focado em autoridade e prova social'
    },
    {
        title: '💎 Gancho de Lista',
        text: '5 sinais de que seu corpo está pedindo socorro.\n\n1. Insônia constante\n2. Irritabilidade sem motivo\n3. Cansaço extremo\n4. Dores musculares\n5. Procrastinação',
        description: 'Conteúdo educativo ultra compartilhável'
    },
    {
        title: '🧠 Gancho de Conexão',
        text: 'Você já sentiu que o peso do mundo está nos seus ombros?\n\nNão é sua culpa. O sistema de trauma funciona assim. Mas existe um caminho para a paz profunda.',
        description: 'Empatia profunda e acolhimento'
    }
];
