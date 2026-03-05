import { useState, useEffect } from 'react';
import { X, Wand2, Heart, Zap, Quote, Briefcase, Image as ImageIcon } from 'lucide-react';
import { TextPreset, TextLayer } from '../types';
import { textPresets } from '../data/presets';
import { v4 as uuidv4 } from 'uuid';

interface MagicWizardProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (layers: TextLayer[], backgroundUrl: string | null) => void;
}

type Vibe = 'therapy' | 'promo' | 'quote' | 'modern' | 'business';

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
    id: 'promo',
    name: '🔥 Promoção',
    icon: Zap,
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

const backgroundColors: Record<Vibe, string[]> = {
  therapy: ['#f5f0ff', '#f0f9ff', '#fdf2f8', '#f0fdf4', '#fffbeb'],
  promo: ['#fef2f2', '#fff7ed', '#fefce8', '#f0fdf4', '#eff6ff'],
  quote: ['#f8fafc', '#f1f5f9', '#e2e8f0', '#f0f9ff', '#f5f3ff'],
  modern: ['#fafafa', '#f4f4f5', '#e4e4e7', '#d4d4d8', '#fafaf9'],
  business: ['#f8fafc', '#f1f5f9', '#e2e8f0', '#cbd5e1', '#94a3b8'],
};

// Função para extrair keywords do texto e sugerir imagens de fundo
function suggestBackgroundImages(text: string, vibe: Vibe): string[] {
  const lowerText = text.toLowerCase();

  // Keywords para diferentes temas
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

  // Encontra keywords no texto
  let matchedKeywords: string[] = [];
  for (const [category, words] of Object.entries(keywords)) {
    for (const word of words) {
      if (lowerText.includes(word)) {
        matchedKeywords.push(category);
        break;
      }
    }
  }

  // Se não encontrou keywords, usa a vibe como categoria
  if (matchedKeywords.length === 0) {
    const vibeKeywords: Record<Vibe, string> = {
      therapy: 'wellness',
      promo: 'abstract',
      quote: 'motivation',
      modern: 'abstract',
      business: 'business',
    };
    matchedKeywords.push(vibeKeywords[vibe]);
  }

  // Gera URLs de imagens do Unsplash baseadas nas keywords
  const images: string[] = [];
  const categories = matchedKeywords.length > 0 ? matchedKeywords : ['abstract'];

  // Adiciona 4 imagens diferentes
  for (let i = 0; i < 4; i++) {
    const category = categories[i % categories.length];
    const randomId = Math.floor(Math.random() * 1000);
    images.push(`https://source.unsplash.com/1080x1080/?${category}&sig=${randomId}`);
  }

  return images;
}

// Função para fazer smart split do texto em título e subtítulo
function smartSplitText(text: string): { title: string; subtitle: string } {
  const trimmed = text.trim();

  // Se o texto tiver quebras de linha explícitas, usa a primeira linha como título
  if (trimmed.includes('\n')) {
    const lines = trimmed.split('\n');
    const title = lines[0].trim();
    const subtitle = lines.slice(1).join('\n').trim();
    return { title, subtitle };
  }

  // Procura por pontuação que indica fim de frase
  const sentenceEndings = ['. ', '! ', '? ', '。\n', '！\n', '？\n'];
  for (const ending of sentenceEndings) {
    const index = trimmed.indexOf(ending);
    if (index !== -1 && index < trimmed.length * 0.5) {
      const title = trimmed.substring(0, index + 1).trim();
      const subtitle = trimmed.substring(index + 1).trim();
      if (subtitle.length > 0) {
        return { title, subtitle };
      }
    }
  }

  // Se não encontrar pontuação, divide por vírgulas
  const commaIndex = trimmed.indexOf(', ');
  if (commaIndex !== -1 && commaIndex < trimmed.length * 0.4) {
    const title = trimmed.substring(0, commaIndex).trim();
    const subtitle = trimmed.substring(commaIndex + 2).trim();
    return { title, subtitle };
  }

  // Se o texto for curto, usa tudo como título
  if (trimmed.length <= 30) {
    return { title: trimmed, subtitle: '' };
  }

  // Divide no primeiro espaço após um certo limite (aproximadamente 30-40% do texto)
  const splitPoint = Math.max(20, Math.floor(trimmed.length * 0.35));
  const spaceIndex = trimmed.indexOf(' ', splitPoint);
  if (spaceIndex !== -1) {
    const title = trimmed.substring(0, spaceIndex).trim();
    const subtitle = trimmed.substring(spaceIndex + 1).trim();
    return { title, subtitle };
  }

  // Último recurso: divide no primeiro espaço
  const firstSpace = trimmed.indexOf(' ');
  if (firstSpace !== -1) {
    const title = trimmed.substring(0, firstSpace).trim();
    const subtitle = trimmed.substring(firstSpace + 1).trim();
    return { title, subtitle };
  }

  return { title: trimmed, subtitle: '' };
}

// Função para calcular tamanho de fonte inteligente
function calculateFontSize(textLength: number, isTitle: boolean): number {
  if (isTitle) {
    if (textLength < 10) return 72;
    if (textLength < 20) return 64;
    if (textLength < 40) return 56;
    if (textLength < 60) return 48;
    return 40;
  } else {
    if (textLength < 30) return 36;
    if (textLength < 60) return 32;
    if (textLength < 100) return 28;
    return 24;
  }
}

export function MagicWizard({ isOpen, onClose, onCreate }: MagicWizardProps) {
  const [text, setText] = useState('');
  const [selectedVibe, setSelectedVibe] = useState<Vibe>('therapy');
  const [isGenerating, setIsGenerating] = useState(false);
  const [backgroundImages, setBackgroundImages] = useState<string[]>([]);
  const [selectedBackground, setSelectedBackground] = useState<string | null>(null);
  const [useSolidColor, setUseSolidColor] = useState(true);
  const [showPreview, setShowPreview] = useState(false);
  const [previewLayers, setPreviewLayers] = useState<TextLayer[]>([]);

  // Atualiza as sugestões de fundo quando o texto ou vibe muda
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

    // Simulate generation delay
    setTimeout(() => {
      // Find presets matching the vibe
      const vibePresets = textPresets.filter((preset) => {
        if (selectedVibe === 'therapy') {
          return preset.category.includes('terapia') ||
            preset.category.includes('autocuidado') ||
            preset.category.includes('ansiedade') ||
            preset.category.includes('mindfulness');
        }
        if (selectedVibe === 'promo') {
          return preset.category === 'promocional';
        }
        if (selectedVibe === 'quote') {
          return preset.category === 'motivacional' || preset.category === 'frases-terapeuticas';
        }
        if (selectedVibe === 'modern') {
          return preset.category === 'minimalista' || preset.category === 'social';
        }
        if (selectedVibe === 'business') {
          return preset.category === 'corporativo' || preset.category === 'consultorio';
        }
        return true;
      });

      // Select two random presets from matching ones for title and subtitle
      const presetPool = vibePresets.length > 0 ? vibePresets : textPresets;

      // Embaralha e pega dois presets diferentes
      const shuffled = [...presetPool].sort(() => 0.5 - Math.random());
      const titlePreset = shuffled[0];
      const subtitlePreset = shuffled.length > 1 ? shuffled[1] : shuffled[0];

      // Faz o smart split do texto
      const { title, subtitle } = smartSplitText(text);

      // Cria as camadas
      const layers: TextLayer[] = [];

      // Camada do título
      const titleFontSize = calculateFontSize(title.length, true);
      const titleLayer: TextLayer = {
        id: uuidv4(),
        text: title,
        x: 540, // Centro horizontal
        y: subtitle ? 400 : 540, // Se houver subtítulo, título fica mais em cima
        width: 800,
        height: 150,
        style: {
          fontFamily: titlePreset.style.fontFamily || 'Inter, sans-serif',
          fontSize: titleFontSize,
          fontWeight: titlePreset.style.fontWeight || 700,
          color: titlePreset.style.color || '#FFFFFF',
          backgroundColor: titlePreset.style.backgroundColor || 'transparent',
          backgroundOpacity: titlePreset.style.backgroundOpacity || 1,
          opacity: 1,
          textShadow: titlePreset.style.textShadow || {
            enabled: true,
            x: 2,
            y: 4,
            blur: 8,
            color: 'rgba(0,0,0,0.5)',
          },
          letterSpacing: titlePreset.style.letterSpacing || 0,
          lineHeight: 1.2,
          textAlign: 'center',
          textTransform: titlePreset.style.textTransform || 'none',
          textStroke: titlePreset.style.textStroke || {
            enabled: false,
            width: 2,
            color: '#000000',
          },
          rotation: 0,
          gradient: (selectedVibe === 'promo' || selectedVibe === 'modern') ? {
            enabled: Math.random() > 0.3, // 70% de chance de ter gradiente nessas vibes
            colors: selectedVibe === 'promo'
              ? [['#FF0000', '#FFFF00'], ['#FF0080', '#FF8C00'], ['#FFD700', '#FF4500']][Math.floor(Math.random() * 3)]
              : [['#00F2FE', '#4FACFE'], ['#43E97B', '#38F9D7'], ['#667EEA', '#764BA2']][Math.floor(Math.random() * 3)],
            type: 'linear',
            angle: 90,
          } : undefined,
        },
        zIndex: 2,
        locked: false,
        visible: true,
      };
      layers.push(titleLayer);

      // Camada do subtítulo (se houver)
      if (subtitle) {
        const subtitleFontSize = calculateFontSize(subtitle.length, false);
        const subtitleLayer: TextLayer = {
          id: uuidv4(),
          text: subtitle,
          x: 540,
          y: 600,
          width: 800,
          height: 100,
          style: {
            fontFamily: subtitlePreset.style.fontFamily || 'Inter, sans-serif',
            fontSize: subtitleFontSize,
            fontWeight: subtitlePreset.style.fontWeight || 400,
            color: subtitlePreset.style.color || '#FFFFFF',
            backgroundColor: subtitlePreset.style.backgroundColor || 'transparent',
            backgroundOpacity: subtitlePreset.style.backgroundOpacity || 1,
            opacity: 1,
            textShadow: subtitlePreset.style.textShadow || {
              enabled: true,
              x: 2,
              y: 4,
              blur: 8,
              color: 'rgba(0,0,0,0.5)',
            },
            letterSpacing: subtitlePreset.style.letterSpacing || 0,
            lineHeight: 1.4,
            textAlign: 'center',
            textTransform: subtitlePreset.style.textTransform || 'none',
            textStroke: subtitlePreset.style.textStroke || {
              enabled: false,
              width: 2,
              color: '#000000',
            },
            rotation: 0,
          },
          zIndex: 1,
          locked: false,
          visible: true,
        };
        layers.push(subtitleLayer);
      }

      // Salva as camadas para a prévia e mostra o modal de prévia
      setPreviewLayers(layers);
      setShowPreview(true);
      setIsGenerating(false);
    }, 800);
  };

  const handleConfirmPreview = () => {
    // Select background (image or solid color)
    const backgroundUrl = !useSolidColor && selectedBackground ? selectedBackground : null;

    onCreate(previewLayers, backgroundUrl);
    setShowPreview(false);
    setPreviewLayers([]);
    setSelectedBackground(null);
    setUseSolidColor(true);
    setText('');
    onClose();
  };

  const handleBackFromPreview = () => {
    setShowPreview(false);
    setPreviewLayers([]);
  };

  // Se estiver mostrando a prévia, renderiza o modal de prévia
  if (showPreview) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
        <div className="bg-[#1a1a2e] rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl border border-gray-700/50">
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-700/50 flex items-center justify-between bg-gradient-to-r from-purple-900/20 to-indigo-900/20">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center">
                <Wand2 className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">Prévia do Post</h2>
                <p className="text-xs text-gray-400">Confira antes de aplicar</p>
              </div>
            </div>
            <button
              onClick={handleBackFromPreview}
              className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-400" />
            </button>
          </div>

          {/* Preview Content */}
          <div className="p-6">
            <div className="relative aspect-square bg-gray-900 rounded-xl overflow-hidden">
              {/* Background */}
              {(!useSolidColor && selectedBackground) ? (
                <img
                  src={selectedBackground}
                  alt="Background"
                  className="absolute inset-0 w-full h-full object-cover"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 to-indigo-900/20" />
              )}

              {/* Text Layers Preview */}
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
                    fontSize: `${(layer.style.fontSize / 1080) * 100}%`,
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

          {/* Footer */}
          <div className="px-6 py-4 border-t border-gray-700/50 bg-gray-900/30 flex gap-3">
            <button
              onClick={handleBackFromPreview}
              className="flex-1 py-3 px-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all bg-gray-700 hover:bg-gray-600 text-white"
            >
              Voltar
            </button>
            <button
              onClick={handleConfirmPreview}
              className="flex-1 py-3 px-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-lg shadow-purple-900/30"
            >
              <Wand2 className="w-5 h-5" />
              Aplicar ao Canvas
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-[#1a1a2e] rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl border border-gray-700/50">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-700/50 flex items-center justify-between bg-gradient-to-r from-purple-900/20 to-indigo-900/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center">
              <Wand2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Criar com IA</h2>
              <p className="text-xs text-gray-400">Gere posts prontos em segundos</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Text Input */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              O que você quer postar?
            </label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Ex: 5 dicas para controlar a ansiedade no dia a dia..."
              className="w-full h-24 bg-gray-900/50 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
            />
            <p className="text-xs text-gray-500 mt-1">
              {text.length} caracteres • O tamanho da fonte será ajustado automaticamente
            </p>
          </div>

          {/* Vibe Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">
              Escolha o estilo visual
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
                        ? 'border-purple-500 bg-purple-500/10'
                        : 'border-gray-700 hover:border-gray-600 hover:bg-gray-800/50'
                      }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-lg bg-gradient-to-br ${vibe.color} flex items-center justify-center flex-shrink-0`}
                    >
                      <IconComponent className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-white">{vibe.name}</div>
                      <div className="text-xs text-gray-400 truncate">{vibe.description}</div>
                    </div>
                    {isSelected && (
                      <div className="w-5 h-5 rounded-full bg-purple-500 flex items-center justify-center flex-shrink-0">
                        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Background Suggestions */}
          {text.trim() && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="block text-sm font-medium text-gray-300 flex items-center gap-2">
                  <ImageIcon className="w-4 h-4" />
                  Sugestões de Fundo
                </label>
                <button
                  onClick={() => setUseSolidColor(!useSolidColor)}
                  className={`text-xs px-3 py-1 rounded-full transition-colors ${useSolidColor
                      ? 'bg-gray-700 text-gray-300'
                      : 'bg-purple-600 text-white'
                    }`}
                >
                  {useSolidColor ? 'Usar Cor' : 'Usar Imagem'}
                </button>
              </div>

              {!useSolidColor && backgroundImages.length > 0 ? (
                <div className="grid grid-cols-4 gap-2">
                  {backgroundImages.map((imageUrl, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedBackground(imageUrl)}
                      className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all ${selectedBackground === imageUrl
                          ? 'border-purple-500 ring-2 ring-purple-500/50'
                          : 'border-gray-700 hover:border-gray-600'
                        }`}
                    >
                      <img
                        src={imageUrl}
                        alt={`Sugestão ${index + 1}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          // Fallback se a imagem não carregar
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                      {selectedBackground === imageUrl && (
                        <div className="absolute inset-0 bg-purple-500/20 flex items-center justify-center">
                          <div className="w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center">
                            <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          </div>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-xs text-gray-500 text-center py-4 bg-gray-800/30 rounded-lg">
                  Digite algum texto para ver sugestões de fundo
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-700/50 bg-gray-900/30">
          <button
            onClick={handleGenerate}
            disabled={!text.trim() || isGenerating}
            className={`w-full py-3 px-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all ${text.trim() && !isGenerating
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-lg shadow-purple-900/30'
                : 'bg-gray-800 text-gray-500 cursor-not-allowed'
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
                <span>Gerar Post</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
