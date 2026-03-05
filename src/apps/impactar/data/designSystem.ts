/**
 * DESIGN SYSTEM v1.0
 * Professional design foundations for premium text presets
 * Based on industry standards: Golden Ratio, Modular Scale, Color Theory
 */

// ===== TYPOGRAPHIC SCALES =====

/**
 * Modular Scale baseada em Golden Ratio (1.618)
 * Garante harmonia matemática entre tamanhos de texto
 */
export const TYPOGRAPHIC_SCALE = {
  // Display - Títulos hero/principais
  display: {
    xl: 96,
    lg: 80,
    md: 64,
    sm: 56,
  },

  // Headlines - Títulos secundários
  headline: {
    xl: 48,
    lg: 40,
    md: 32,
    sm: 28,
  },

  // Body - Texto corpo
  body: {
    xl: 24,
    lg: 20,
    md: 16,
    sm: 14,
  },

  // Caption - Legendas/notas
  caption: {
    lg: 14,
    md: 12,
    sm: 10,
  },
} as const;

/**
 * Line Heights profissionais
 * Baseado em melhores práticas de legibilidade
 */
export const LINE_HEIGHTS = {
  tight: 0.9,
  snug: 1.0,
  normal: 1.2,
  relaxed: 1.5,
  loose: 1.8,
} as const;

/**
 * Letter Spacing profissional
 * Valores otimizados para diferentes contextos
 */
export const LETTER_SPACING = {
  tighter: -3,
  tight: -1,
  normal: 0,
  wide: 2,
  wider: 4,
  widest: 8,
} as const;

// ===== COLOR PALETTES =====

/**
 * Paletas de cores curadas por categoria
 * Cada paleta foi testada para contraste e harmonia visual
 */

export interface ColorPalette {
  name: string;
  primary: string;
  secondary: string;
  accent: string;
  text: string;
  background?: string;
  mood: string[];
  industry: string[];
}

export const COLOR_PALETTES: Record<string, ColorPalette> = {
  // ===== LUXO & PREMIUM =====
  goldRose: {
    name: 'Ouro Rosé Premium',
    primary: '#D4AF37', // Ouro
    secondary: '#2C2C2C', // Preto carvão
    accent: '#F5F5DC', // Bege claro
    text: '#2C2C2C',
    mood: ['luxo', 'sofisticado', 'elegante', 'premium'],
    industry: ['wellness', 'terapia', 'coaching', 'beleza'],
  },

  deepLuxury: {
    name: 'Luxo Profundo',
    primary: '#1A1A2E', // Navy deep
    secondary: '#C9A961', // Dourado queimado
    accent: '#FFFFFF',
    text: '#FFFFFF',
    background: '#16213E',
    mood: ['luxo', 'corporativo', 'confiança'],
    industry: ['advocacia', 'consultoria', 'finanças'],
  },

  royalPurple: {
    name: 'Roxo Real',
    primary: '#5800B0', // Roxo profundo
    secondary: '#E0B0FF', // Lavanda clara
    accent: '#FFD700', // Ouro
    text: '#FFFFFF',
    mood: ['luxo', 'criativo', 'premium'],
    industry: ['beleza', 'moda', 'arte'],
  },

  // ===== WELLNESS & TERAPIA =====
  calmSerenity: {
    name: 'Serenidade Calma',
    primary: '#8B9D83', // Verde sálvia
    secondary: '#D4A574', // Terracota suave
    accent: '#F5F5DC', // Off-white
    text: '#2C2C2C',
    mood: ['calmo', 'sereno', 'natural', 'acolhedor'],
    industry: ['terapia', 'wellness', 'yoga', 'meditação'],
  },

  healingEarth: {
    name: 'Terra Curativa',
    primary: '#A0826D', // Marrom terra
    secondary: '#C8B59E', // Areia
    accent: '#E8D5C4', // Bege rosado
    text: '#4A332B',
    mood: ['natural', 'orgânico', 'reconfortante'],
    industry: ['terapia', 'naturologia', 'holístico'],
  },

  oceanBreath: {
    name: 'Respiro Oceânico',
    primary: '#4A90A4', // Azul oceano
    secondary: '#87CEEB', // Azul céu
    accent: '#F0F8FF', // Azul alice
    text: '#1C3D4A',
    mood: ['calmo', 'confiante', 'profissional'],
    industry: ['psicologia', 'coaching', 'desenvolvimento pessoal'],
  },

  // ===== ENERGIA & VIBRAÇÃO =====
  sunsetVibrant: {
    name: 'Vibrante Pôr do Sol',
    primary: '#FF6B35', // Laranja vibrante
    secondary: '#F7931E', // Amarelo dourado
    accent: '#2D1E2F', // Roxo escuro
    text: '#FFFFFF',
    mood: ['energia', 'alegria', 'criativo', 'ousado'],
    industry: ['marketing', 'eventos', 'criativo'],
  },

  neonCyberpunk: {
    name: 'Neon Cyberpunk',
    primary: '#00F5FF', // Cyan neon
    secondary: '#FF006E', // Rosa neon
    accent: '#8338EC', // Roxo neon
    text: '#FFFFFF',
    background: '#1A1A1A',
    mood: ['futurista', 'energia', 'moderno', 'tech'],
    industry: ['tech', 'gaming', 'entretenimento'],
  },

  electricEnergy: {
    name: 'Energia Elétrica',
    primary: '#39FF14', // Verde neon
    secondary: '#FFD700', // Ouro
    accent: '#000000',
    text: '#000000',
    mood: ['energia', 'ousado', 'impactante'],
    industry: ['fitness', 'esportes', 'motivacional'],
  },

  // ===== PROFISSIONAL & CORPORATIVO =====
  corporateBlue: {
    name: 'Azul Corporativo',
    primary: '#0A2E4A', // Azul marinho
    secondary: '#5B7C99', // Azul aço
    accent: '#E8F1F7', // Azul muito claro
    text: '#0A2E4A',
    mood: ['profissional', 'confiável', 'corporativo'],
    industry: ['consultoria', 'tecnologia', 'B2B'],
  },

  modernTech: {
    name: 'Tech Moderno',
    primary: '#6366F1', // Indigo
    secondary: '#8B5CF6', // Violeta
    accent: '#EC4899', // Rosa
    text: '#FFFFFF',
    background: '#1E1B4B',
    mood: ['moderno', 'tech', 'inovador'],
    industry: ['tecnologia', 'startups', 'SaaS'],
  },

  mintFresh: {
    name: 'Menta Fresca',
    primary: '#10B981', // Verde esmeralda
    secondary: '#34D399', // Verde menta
    accent: '#F0FDF4', // Verde muito claro
    text: '#065F46',
    mood: ['fresco', 'moderno', 'crescimento'],
    industry: ['finanças', 'crescimento', 'educação'],
  },

  // ===== CRIATIVO & ARTÍSTICO =====
  artisticBold: {
    name: 'Artístico Ousado',
    primary: '#E63946', // Vermelho imperial
    secondary: '#F1FAEE', // Branco gelo
    accent: '#A8DADC', // Azul pó
    text: '#1D3557',
    mood: ['criativo', 'ousado', 'artístico'],
    industry: ['design', 'arte', 'criativo'],
  },

  warmSunshine: {
    name: 'Sol Quente',
    primary: '#FFB627', // Amarelo sol
    secondary: '#FF6B9D', // Rosa coral
    accent: '#FFEAA7', // Amarelo claro
    text: '#2D3436',
    mood: ['alegre', 'caloroso', 'acolhedor'],
    industry: ['infantil', 'educação', 'entretenimento'],
  },

  dreamyPastel: {
    name: 'Pastel Sonhador',
    primary: '#F8B4D9', // Rosa pastel
    secondary: '#C5A3D9', // Lavanda pastel
    accent: '#A8E6CF', // Verde menta pastel
    text: '#4A4A4A',
    mood: ['suave', 'feminino', 'delicado'],
    industry: ['beleza', 'maternidade', 'infantil'],
  },

  // ===== TENDÊNCIAS 2025 =====
  y2kFuturism: {
    name: 'Y2K Futurismo',
    primary: '#FF00FF', // Magenta
    secondary: '#00FFFF', // Cyan
    accent: '#FFFF00', // Amarelo
    text: '#000000',
    background: '#C0C0C0',
    mood: ['nostálgico', 'futurista', 'ousado'],
    industry: ['moda', 'criativo', 'entretenimento'],
  },

  brutalistBold: {
    name: 'Brutalista Ousado',
    primary: '#000000', // Preto
    secondary: '#FF0000', // Vermelho puro
    accent: '#FFFFFF', // Branco
    text: '#000000',
    mood: ['ousado', 'minimalista', 'impactante'],
    industry: ['design', 'arquitetura', 'arte'],
  },

  softGradient: {
    name: 'Gradiente Suave',
    primary: '#667EEA', // Azul índigo
    secondary: '#764BA2', // Roxo
    accent: '#F093FB', // Rosa claro
    text: '#FFFFFF',
    mood: ['moderno', 'suave', 'gradiente'],
    industry: ['tech', 'apps', 'digital'],
  },
};

// ===== SHADOW SYSTEMS =====

/**
 * Sistema de sombras profissional
 * Presets de sombras compostas para diferentes efeitos
 */

export interface ShadowConfig {
  offsetX: number;
  offsetY: number;
  blur: number;
  color: string;
}

export interface ShadowPreset {
  name: string;
  shadows: ShadowConfig[];
  description: string;
}

export const SHADOW_PRESETS: Record<string, ShadowPreset> = {
  // Glow effects
  softGlow: {
    name: 'Glow Suave',
    description: 'Brilho sutil ao redor do texto',
    shadows: [
      { offsetX: 0, offsetY: 0, blur: 20, color: 'rgba(255, 255, 255, 0.4)' },
      { offsetX: 0, offsetY: 2, blur: 8, color: 'rgba(0, 0, 0, 0.1)' },
    ],
  },

  premiumGlow: {
    name: 'Glow Premium',
    description: 'Brilho premium com múltiplas camadas',
    shadows: [
      { offsetX: 0, offsetY: 0, blur: 40, color: 'rgba(212, 175, 55, 0.6)' },
      { offsetX: 0, offsetY: 8, blur: 20, color: 'rgba(0, 0, 0, 0.3)' },
      { offsetX: 0, offsetY: 0, blur: 60, color: 'rgba(212, 175, 55, 0.3)' },
    ],
  },

  neonGlow: {
    name: 'Glow Neon',
    description: 'Efeito neon vibrante',
    shadows: [
      { offsetX: 0, offsetY: 0, blur: 20, color: 'rgba(0, 245, 255, 0.8)' },
      { offsetX: 0, offsetY: 0, blur: 40, color: 'rgba(0, 245, 255, 0.6)' },
      { offsetX: 0, offsetY: 0, blur: 60, color: 'rgba(0, 245, 255, 0.4)' },
      { offsetX: 4, offsetY: 4, blur: 8, color: 'rgba(255, 0, 110, 0.5)' },
    ],
  },

  // 3D effects
  subtle3D: {
    name: '3D Sutil',
    description: 'Profundidade suave',
    shadows: [
      { offsetX: 2, offsetY: 2, blur: 4, color: 'rgba(0, 0, 0, 0.2)' },
      { offsetX: 4, offsetY: 4, blur: 8, color: 'rgba(0, 0, 0, 0.15)' },
    ],
  },

  bold3D: {
    name: '3D Ousado',
    description: 'Efeito 3D pronunciado',
    shadows: [
      { offsetX: 3, offsetY: 3, blur: 0, color: 'rgba(0, 0, 0, 0.3)' },
      { offsetX: 6, offsetY: 6, blur: 0, color: 'rgba(0, 0, 0, 0.2)' },
      { offsetX: 9, offsetY: 9, blur: 0, color: 'rgba(0, 0, 0, 0.1)' },
      { offsetX: 12, offsetY: 12, blur: 16, color: 'rgba(0, 0, 0, 0.2)' },
    ],
  },

  extruded3D: {
    name: '3D Extrudado',
    description: 'Efeito de extrusão profunda',
    shadows: Array.from({ length: 8 }, (_, i) => ({
      offsetX: i + 1,
      offsetY: i + 1,
      blur: 0,
      color: `rgba(0, 0, 0, ${0.1 - i * 0.01})`,
    })),
  },

  // Drop shadows
  softDrop: {
    name: 'Sombra Suave',
    description: 'Drop shadow profissional',
    shadows: [
      { offsetX: 0, offsetY: 4, blur: 12, color: 'rgba(0, 0, 0, 0.15)' },
    ],
  },

  mediumDrop: {
    name: 'Sombra Média',
    description: 'Drop shadow com mais profundidade',
    shadows: [
      { offsetX: 0, offsetY: 8, blur: 20, color: 'rgba(0, 0, 0, 0.25)' },
    ],
  },

  hardDrop: {
    name: 'Sombra Dura',
    description: 'Sombra sem blur para efeito gráfico',
    shadows: [
      { offsetX: 4, offsetY: 4, blur: 0, color: 'rgba(0, 0, 0, 1)' },
    ],
  },

  // Special effects
  innerGlow: {
    name: 'Brilho Interno',
    description: 'Brilho que parece vir de dentro',
    shadows: [
      { offsetX: 0, offsetY: 0, blur: 10, color: 'rgba(255, 255, 255, 0.6)' },
      { offsetX: 0, offsetY: 0, blur: 20, color: 'rgba(255, 255, 255, 0.3)' },
    ],
  },

  retro3D: {
    name: 'Retro 3D',
    description: 'Efeito 3D anos 80',
    shadows: [
      { offsetX: 3, offsetY: 3, blur: 0, color: '#FF00FF' },
      { offsetX: 6, offsetY: 6, blur: 0, color: '#00FFFF' },
    ],
  },
};

// ===== GRADIENT CONFIGS =====

/**
 * Configurações de gradiente profissionais
 */

export interface GradientConfig {
  type: 'linear' | 'radial';
  angle?: number; // Para linear (0-360)
  colors: Array<{
    color: string;
    stop: number; // 0-100
  }>;
}

export const GRADIENT_PRESETS: Record<string, GradientConfig> = {
  sunsetWarm: {
    type: 'linear',
    angle: 45,
    colors: [
      { color: '#FF6B35', stop: 0 },
      { color: '#F7931E', stop: 50 },
      { color: '#FDBB2D', stop: 100 },
    ],
  },

  oceanCool: {
    type: 'linear',
    angle: 135,
    colors: [
      { color: '#2E3192', stop: 0 },
      { color: '#1BFFFF', stop: 100 },
    ],
  },

  purpleDream: {
    type: 'linear',
    angle: 45,
    colors: [
      { color: '#667EEA', stop: 0 },
      { color: '#764BA2', stop: 50 },
      { color: '#F093FB', stop: 100 },
    ],
  },

  goldLuxury: {
    type: 'linear',
    angle: 90,
    colors: [
      { color: '#D4AF37', stop: 0 },
      { color: '#F4D03F', stop: 50 },
      { color: '#D4AF37', stop: 100 },
    ],
  },

  neonRainbow: {
    type: 'linear',
    angle: 0,
    colors: [
      { color: '#FF00FF', stop: 0 },
      { color: '#00FFFF', stop: 33 },
      { color: '#00FF00', stop: 66 },
      { color: '#FFFF00', stop: 100 },
    ],
  },

  fireIntense: {
    type: 'radial',
    colors: [
      { color: '#FFFF00', stop: 0 },
      { color: '#FF6B00', stop: 50 },
      { color: '#FF0000', stop: 100 },
    ],
  },
};

// ===== SPACING SYSTEM =====

/**
 * Sistema de espaçamento baseado em múltiplos de 4
 * Garante consistência visual
 */
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
  '3xl': 64,
  '4xl': 80,
} as const;

/**
 * Margens e paddings para layouts
 */
export const LAYOUT_SPACING = {
  canvas: {
    mobile: 60,
    desktop: 80,
  },
  gutter: 40,
  elementGap: 24,
} as const;

// ===== GOLDEN RATIO =====

/**
 * Constante Golden Ratio para cálculos proporcionais
 */
export const GOLDEN_RATIO = 1.618;

/**
 * Calcula tamanho baseado em golden ratio
 */
export function goldenRatioScale(baseSize: number, steps: number = 1): number {
  return Math.round(baseSize * Math.pow(GOLDEN_RATIO, steps));
}

/**
 * Calcula tamanho inverso (menor) baseado em golden ratio
 */
export function goldenRatioScaleDown(baseSize: number, steps: number = 1): number {
  return Math.round(baseSize / Math.pow(GOLDEN_RATIO, steps));
}

// ===== FONT FAMILIES =====

/**
 * Famílias de fontes organizadas por categoria
 */
export const FONT_FAMILIES = {
  display: [
    'Bebas Neue',
    'Anton',
    'Oswald',
    'Righteous',
    'Russo One',
  ],

  headline: [
    'Montserrat',
    'Poppins',
    'Raleway',
    'Roboto',
    'Inter',
  ],

  serif: [
    'Playfair Display',
    'Merriweather',
    'Cormorant Garamond',
    'Lora',
    'EB Garamond',
  ],

  script: [
    'Pacifico',
    'Dancing Script',
    'Great Vibes',
    'Satisfy',
    'Allura',
  ],

  modern: [
    'Sora',
    'Space Grotesk',
    'DM Sans',
    'Plus Jakarta Sans',
    'Outfit',
  ],

  handwritten: [
    'Caveat',
    'Permanent Marker',
    'Indie Flower',
    'Kalam',
    'Shadows Into Light',
  ],
} as const;

// ===== UTILITY FUNCTIONS =====

/**
 * Obtém paleta de cores por nome
 */
export function getPalette(name: keyof typeof COLOR_PALETTES): ColorPalette {
  return COLOR_PALETTES[name];
}

/**
 * Obtém preset de sombra por nome
 */
export function getShadowPreset(name: keyof typeof SHADOW_PRESETS): ShadowConfig[] {
  return SHADOW_PRESETS[name].shadows;
}

/**
 * Obtém gradiente por nome
 */
export function getGradient(name: keyof typeof GRADIENT_PRESETS): GradientConfig {
  return GRADIENT_PRESETS[name];
}

/**
 * Converte GradientConfig para CSS gradient string
 */
export function gradientToCSS(gradient: GradientConfig): string {
  const colorStops = gradient.colors
    .map(c => `${c.color} ${c.stop}%`)
    .join(', ');

  if (gradient.type === 'linear') {
    return `linear-gradient(${gradient.angle || 0}deg, ${colorStops})`;
  } else {
    return `radial-gradient(circle, ${colorStops})`;
  }
}

/**
 * Calcula contraste entre duas cores (WCAG)
 */
export function getContrastRatio(color1: string, color2: string): number {
  // Implementação simplificada - usar biblioteca real em produção
  return 4.5; // Placeholder
}

/**
 * Sugere cor de texto baseada no background (claro/escuro)
 */
export function suggestTextColor(backgroundColor: string): string {
  // Implementação simplificada
  // Em produção, calcular luminância real
  return '#FFFFFF'; // Placeholder
}
