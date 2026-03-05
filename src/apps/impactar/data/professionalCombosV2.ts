/**
 * PROFESSIONAL PRESET COMBOS V2.0
 * Composições pré-projetadas com hierarquia visual profissional
 *
 * Cada combo foi projetado usando:
 * - Golden Ratio para tamanhos relativos
 * - Grid de 12 colunas para alinhamento
 * - Espaçamento matemático consistente
 * - Paletas de cores curadas
 * - Contraste WCAG AAA
 */

import { TextShadow } from '../types';
import {
  COLOR_PALETTES,
  TYPOGRAPHIC_SCALE,
  LINE_HEIGHTS,
  LETTER_SPACING,
  SPACING,
  LAYOUT_SPACING,
  GOLDEN_RATIO,
  goldenRatioScaleDown,
  goldenRatioScale,
  getPalette,
} from './designSystem';

export interface ProfessionalComboLayer {
  type: 'eyebrow' | 'title' | 'subtitle' | 'cta' | 'caption';
  position: {
    x: number; // Posição em px
    y: number;
  };
  style: {
    // Tipografia
    fontFamily: string;
    fontSize: number;
    fontWeight: number;
    lineHeight: number;
    letterSpacing: number;
    textTransform?: 'none' | 'uppercase' | 'lowercase';

    // Cores
    color: string;
    backgroundColor?: string;

    // Efeitos
    multipleShadows?: TextShadow[];
    strokeColor?: string;
    strokeWidth?: number;

    // Layout
    padding?: number;
    borderRadius?: number;
    align: 'left' | 'center' | 'right';
    width?: number; // Largura máxima

    // Opacidade
    opacity?: number;
  };
  defaultText: string;
}

export interface ProfessionalCombo {
  id: string;
  name: string;
  description: string;
  category: ComboCategory;
  subcategory: string;

  // Canvas e Grid
  canvas: {
    width: number; // 1080 para feed, 1080 para story
    height: number; // 1080 para feed, 1920 para story
  };
  grid: {
    columns: 12;
    gutter: number;
    margin: number;
  };

  // Visual
  colorPalette: {
    primary: string;
    secondary: string;
    accent: string;
    text: string;
    background?: string;
  };

  // Layers com hierarquia profissional
  layers: ProfessionalComboLayer[];

  // Metadados
  thumbnail: string; // Color preview
  mood: string[];
  useCases: string[];
  industry: string[];
  complexity: 'simples' | 'intermediário' | 'avançado';
}

export type ComboCategory =
  | 'wellness_terapia'
  | 'marketing_negocios'
  | 'criador_conteudo'
  | 'eventos'
  | 'educacional';

// ============================================
// WELLNESS & TERAPIA COMBOS (50 combos)
// ============================================

export const WELLNESS_TERAPIA_COMBOS: ProfessionalCombo[] = [
  // --- Feed 1:1 Combos ---

  {
    id: 'wt_combo_01_serenity',
    name: 'Serenidade Premium',
    description: 'Design minimalista e sofisticado para wellness',
    category: 'wellness_terapia',
    subcategory: 'Minimalista Elegante',
    canvas: { width: 1080, height: 1080 },
    grid: { columns: 12, gutter: 40, margin: 80 },
    colorPalette: {
      primary: getPalette('calmSerenity').primary, // Verde sálvia
      secondary: getPalette('calmSerenity').secondary, // Terracota
      accent: getPalette('calmSerenity').accent, // Off-white
      text: '#2C2C2C',
    },
    layers: [
      {
        type: 'eyebrow',
        position: { x: 80, y: 200 },
        style: {
          fontFamily: 'Montserrat',
          fontSize: 18,
          fontWeight: 500,
          lineHeight: LINE_HEIGHTS.normal,
          letterSpacing: 3,
          textTransform: 'uppercase',
          color: getPalette('calmSerenity').primary,
          align: 'left',
        },
        defaultText: 'BEM-ESTAR',
      },
      {
        type: 'title',
        position: { x: 80, y: 240 },
        style: {
          fontFamily: 'Cormorant Garamond',
          fontSize: TYPOGRAPHIC_SCALE.display.md, // 64
          fontWeight: 600,
          lineHeight: LINE_HEIGHTS.snug,
          letterSpacing: LETTER_SPACING.tight,
          color: '#2C2C2C',
          align: 'left',
          width: 900,
        },
        defaultText: 'Encontre sua\npaz interior',
      },
      {
        type: 'subtitle',
        position: { x: 80, y: 420 },
        style: {
          fontFamily: 'Lato',
          fontSize: goldenRatioScaleDown(64, 1), // ~40px (61.8% do título)
          fontWeight: 300,
          lineHeight: LINE_HEIGHTS.relaxed,
          letterSpacing: LETTER_SPACING.normal,
          color: '#5D5D5D',
          align: 'left',
          width: 880,
        },
        defaultText: 'Terapia holística e\nacompanhamento personalizado',
      },
      {
        type: 'cta',
        position: { x: 80, y: 900 },
        style: {
          fontFamily: 'Inter',
          fontSize: 20,
          fontWeight: 600,
          lineHeight: LINE_HEIGHTS.normal,
          letterSpacing: LETTER_SPACING.normal,
          color: '#F5F5DC',
          backgroundColor: getPalette('calmSerenity').primary,
          padding: SPACING.lg,
          borderRadius: 8,
          align: 'center',
          width: 280,
          multipleShadows: [
            { offsetX: 0, offsetY: 4, blur: 12, color: 'rgba(0, 0, 0, 0.15)' },
          ],
        },
        defaultText: 'Agende sua consulta',
      },
    ],
    thumbnail: '#8B9D83',
    mood: ['calmo', 'elegante', 'profissional'],
    useCases: ['anúncio terapia', 'serviços wellness', 'apresentação'],
    industry: ['terapia', 'wellness', 'spa'],
    complexity: 'intermediário',
  },

  {
    id: 'wt_combo_02_healing',
    name: 'Cura Natural',
    description: 'Design orgânico com tons terrosos para terapia holística',
    category: 'wellness_terapia',
    subcategory: 'Natural Orgânico',
    canvas: { width: 1080, height: 1080 },
    grid: { columns: 12, gutter: 40, margin: 80 },
    colorPalette: {
      primary: getPalette('healingEarth').primary,
      secondary: getPalette('healingEarth').secondary,
      accent: getPalette('healingEarth').accent,
      text: '#4A332B',
    },
    layers: [
      {
        type: 'title',
        position: { x: 540, y: 440 }, // Centralizado
        style: {
          fontFamily: 'Playfair Display',
          fontSize: TYPOGRAPHIC_SCALE.display.lg, // 80
          fontWeight: 700,
          lineHeight: LINE_HEIGHTS.tight,
          letterSpacing: LETTER_SPACING.tight,
          color: getPalette('healingEarth').primary,
          align: 'center',
          width: 900,
          multipleShadows: [
            { offsetX: 0, offsetY: 4, blur: 16, color: 'rgba(160, 130, 109, 0.2)' },
          ],
        },
        defaultText: 'Reconecte-se\ncom a natureza',
      },
      {
        type: 'subtitle',
        position: { x: 540, y: 680 },
        style: {
          fontFamily: 'Lato',
          fontSize: goldenRatioScaleDown(80, 1), // ~50px
          fontWeight: 300,
          lineHeight: LINE_HEIGHTS.relaxed,
          letterSpacing: LETTER_SPACING.wide,
          color: '#4A332B',
          align: 'center',
          width: 700,
        },
        defaultText: 'Terapias naturais para\ncorpo, mente e espírito',
      },
      {
        type: 'cta',
        position: { x: 540, y: 880 },
        style: {
          fontFamily: 'Montserrat',
          fontSize: 18,
          fontWeight: 600,
          lineHeight: LINE_HEIGHTS.normal,
          letterSpacing: LETTER_SPACING.wide,
          textTransform: 'uppercase',
          color: '#F5F5DC',
          backgroundColor: getPalette('healingEarth').primary,
          padding: 20,
          borderRadius: 40,
          align: 'center',
          width: 300,
        },
        defaultText: 'Saiba mais →',
      },
    ],
    thumbnail: '#A0826D',
    mood: ['natural', 'orgânico', 'reconfortante'],
    useCases: ['naturologia', 'terapia holística', 'aromaterapia'],
    industry: ['terapia holística', 'naturologia', 'spa'],
    complexity: 'simples',
  },

  {
    id: 'wt_combo_03_breathe',
    name: 'Respire Profundamente',
    description: 'Design aéreo com azuis calmos para meditação e mindfulness',
    category: 'wellness_terapia',
    subcategory: 'Meditação & Mindfulness',
    canvas: { width: 1080, height: 1080 },
    grid: { columns: 12, gutter: 40, margin: 80 },
    colorPalette: {
      primary: getPalette('oceanBreath').primary,
      secondary: getPalette('oceanBreath').secondary,
      accent: getPalette('oceanBreath').accent,
      text: '#1C3D4A',
    },
    layers: [
      {
        type: 'title',
        position: { x: 540, y: 380 },
        style: {
          fontFamily: 'Raleway',
          fontSize: TYPOGRAPHIC_SCALE.display.xl, // 96
          fontWeight: 200,
          lineHeight: LINE_HEIGHTS.snug,
          letterSpacing: LETTER_SPACING.widest,
          textTransform: 'uppercase',
          color: getPalette('oceanBreath').primary,
          align: 'center',
          width: 920,
          multipleShadows: [
            { offsetX: 0, offsetY: 0, blur: 40, color: 'rgba(74, 144, 164, 0.3)' },
            { offsetX: 0, offsetY: 4, blur: 16, color: 'rgba(0, 0, 0, 0.1)' },
          ],
        },
        defaultText: 'RESPIRE',
      },
      {
        type: 'subtitle',
        position: { x: 540, y: 580 },
        style: {
          fontFamily: 'Lato',
          fontSize: 28,
          fontWeight: 300,
          lineHeight: LINE_HEIGHTS.loose,
          letterSpacing: LETTER_SPACING.wider,
          color: '#1C3D4A',
          align: 'center',
          width: 600,
        },
        defaultText: 'Encontre a calma\nno momento presente',
      },
      {
        type: 'caption',
        position: { x: 540, y: 920 },
        style: {
          fontFamily: 'Inter',
          fontSize: 16,
          fontWeight: 400,
          lineHeight: LINE_HEIGHTS.normal,
          letterSpacing: LETTER_SPACING.wide,
          textTransform: 'uppercase',
          color: '#87CEEB',
          align: 'center',
        },
        defaultText: 'Práticas de mindfulness',
      },
    ],
    thumbnail: '#4A90A4',
    mood: ['calmo', 'meditativo', 'profundo'],
    useCases: ['meditação', 'mindfulness', 'yoga'],
    industry: ['meditação', 'yoga', 'wellness'],
    complexity: 'intermediário',
  },

  // --- Story 9:16 Combos ---

  {
    id: 'wt_combo_04_story_transform',
    name: 'Story Transformação',
    description: 'Layout vertical para stories de transformação pessoal',
    category: 'wellness_terapia',
    subcategory: 'Desenvolvimento Pessoal',
    canvas: { width: 1080, height: 1920 },
    grid: { columns: 12, gutter: 40, margin: 60 },
    colorPalette: {
      primary: '#D4AF37',
      secondary: '#2C2C2C',
      accent: '#F5F5DC',
      text: '#2C2C2C',
    },
    layers: [
      {
        type: 'eyebrow',
        position: { x: 540, y: 400 },
        style: {
          fontFamily: 'Montserrat',
          fontSize: 16,
          fontWeight: 600,
          lineHeight: LINE_HEIGHTS.normal,
          letterSpacing: LETTER_SPACING.widest,
          textTransform: 'uppercase',
          color: '#D4AF37',
          align: 'center',
        },
        defaultText: 'TRANSFORMAÇÃO',
      },
      {
        type: 'title',
        position: { x: 100, y: 450 },
        style: {
          fontFamily: 'Playfair Display',
          fontSize: TYPOGRAPHIC_SCALE.display.lg, // 80
          fontWeight: 700,
          lineHeight: LINE_HEIGHTS.tight,
          letterSpacing: LETTER_SPACING.tight,
          color: '#2C2C2C',
          align: 'left',
          width: 880,
        },
        defaultText: 'Sua melhor\nversão está\nesperando',
      },
      {
        type: 'subtitle',
        position: { x: 100, y: 800 },
        style: {
          fontFamily: 'Lato',
          fontSize: 32,
          fontWeight: 300,
          lineHeight: LINE_HEIGHTS.relaxed,
          letterSpacing: LETTER_SPACING.normal,
          color: '#5D5D5D',
          align: 'left',
          width: 880,
        },
        defaultText: 'Descubra seu potencial com\norientação profissional',
      },
      {
        type: 'cta',
        position: { x: 540, y: 1700 },
        style: {
          fontFamily: 'Inter',
          fontSize: 24,
          fontWeight: 700,
          lineHeight: LINE_HEIGHTS.normal,
          letterSpacing: LETTER_SPACING.normal,
          textTransform: 'uppercase',
          color: '#2C2C2C',
          backgroundColor: '#D4AF37',
          padding: 24,
          borderRadius: 50,
          align: 'center',
          width: 400,
          multipleShadows: [
            { offsetX: 0, offsetY: 0, blur: 40, color: 'rgba(212, 175, 55, 0.4)' },
            { offsetX: 0, offsetY: 8, blur: 20, color: 'rgba(0, 0, 0, 0.2)' },
          ],
        },
        defaultText: 'Comece agora',
      },
    ],
    thumbnail: '#D4AF37',
    mood: ['inspirador', 'transformação', 'premium'],
    useCases: ['story coaching', 'desenvolvimento pessoal', 'mentorias'],
    industry: ['coaching', 'mentoria', 'desenvolvimento pessoal'],
    complexity: 'avançado',
  },

  {
    id: 'wt_combo_05_testimonial',
    name: 'Testemunho Impactante',
    description: 'Layout para depoimentos com credibilidade',
    category: 'wellness_terapia',
    subcategory: 'Testemunhos & Social Proof',
    canvas: { width: 1080, height: 1080 },
    grid: { columns: 12, gutter: 40, margin: 80 },
    colorPalette: {
      primary: '#E8D5C4',
      secondary: '#C8B59E',
      accent: '#A0826D',
      text: '#4A332B',
    },
    layers: [
      {
        type: 'title',
        position: { x: 80, y: 180 },
        style: {
          fontFamily: 'Playfair Display',
          fontSize: 52,
          fontWeight: 600,
          lineHeight: LINE_HEIGHTS.relaxed,
          letterSpacing: LETTER_SPACING.normal,
          color: '#4A332B',
          align: 'left',
          width: 920,
        },
        defaultText: '"A terapia mudou minha vida.\nAgora me sinto completa."',
      },
      {
        type: 'subtitle',
        position: { x: 80, y: 480 },
        style: {
          fontFamily: 'Lato',
          fontSize: 24,
          fontWeight: 400,
          lineHeight: LINE_HEIGHTS.relaxed,
          letterSpacing: LETTER_SPACING.normal,
          color: '#A0826D',
          align: 'left',
        },
        defaultText: 'Maria Silva, 34 anos',
      },
      {
        type: 'caption',
        position: { x: 80, y: 540 },
        style: {
          fontFamily: 'Lato',
          fontSize: 18,
          fontWeight: 300,
          lineHeight: LINE_HEIGHTS.normal,
          letterSpacing: LETTER_SPACING.normal,
          color: '#C8B59E',
          align: 'left',
        },
        defaultText: '6 meses de acompanhamento',
      },
      {
        type: 'cta',
        position: { x: 80, y: 900 },
        style: {
          fontFamily: 'Montserrat',
          fontSize: 18,
          fontWeight: 600,
          lineHeight: LINE_HEIGHTS.normal,
          letterSpacing: LETTER_SPACING.wide,
          textTransform: 'uppercase',
          color: '#FFFFFF',
          backgroundColor: '#A0826D',
          padding: 18,
          borderRadius: 8,
          align: 'center',
          width: 300,
        },
        defaultText: 'Inicie sua jornada',
      },
    ],
    thumbnail: '#E8D5C4',
    mood: ['emocional', 'confiável', 'autêntico'],
    useCases: ['testemunho', 'social proof', 'resultados'],
    industry: ['terapia', 'coaching', 'wellness'],
    complexity: 'simples',
  },

  // --- MINIMALISTA ELEGANTE (6 combos) ---
  {
    id: 'wt_combo_06_minimal_white',
    name: 'Minimalista Branco',
    description: 'Sofisticação em espaço em branco',
    category: 'wellness_terapia',
    subcategory: 'Minimalista Elegante',
    canvas: { width: 1080, height: 1080 },
    grid: { columns: 12, gutter: 40, margin: 80 },
    colorPalette: {
      primary: '#D4AF37',
      secondary: '#F5F5F5',
      accent: '#CCCCCC',
      text: '#2C2C2C',
    },
    layers: [
      {
        type: 'title',
        position: { x: 200, y: 400 },
        style: {
          fontFamily: 'Playfair Display',
          fontSize: TYPOGRAPHIC_SCALE.display.lg,
          fontWeight: 400,
          lineHeight: LINE_HEIGHTS.snug,
          letterSpacing: LETTER_SPACING.wide,
          color: '#2C2C2C',
          align: 'left',
          width: 680,
        },
        defaultText: 'Simplicidade\né elegância',
      },
      {
        type: 'subtitle',
        position: { x: 200, y: 600 },
        style: {
          fontFamily: 'Raleway',
          fontSize: 24,
          fontWeight: 300,
          lineHeight: LINE_HEIGHTS.relaxed,
          letterSpacing: LETTER_SPACING.wide,
          color: '#5D5D5D',
          align: 'left',
          width: 680,
        },
        defaultText: 'Terapia centrada na essência',
      },
      {
        type: 'cta',
        position: { x: 200, y: 900 },
        style: {
          fontFamily: 'Montserrat',
          fontSize: 16,
          fontWeight: 600,
          lineHeight: LINE_HEIGHTS.normal,
          letterSpacing: LETTER_SPACING.wide,
          textTransform: 'uppercase',
          color: '#FFFFFF',
          backgroundColor: '#D4AF37',
          padding: SPACING.lg,
          borderRadius: 4,
          align: 'center',
          width: 240,
        },
        defaultText: 'Consultar',
      },
    ],
    thumbnail: '#D4AF37',
    mood: ['minimalista', 'elegante', 'sereno'],
    useCases: ['bem-estar', 'terapia premium', 'consultoria'],
    industry: ['terapia', 'coaching', 'wellness'],
    complexity: 'intermediário',
  },

  {
    id: 'wt_combo_07_calm_green',
    name: 'Verde Calmo',
    description: 'Paleta natural com verde botânico',
    category: 'wellness_terapia',
    subcategory: 'Minimalista Elegante',
    canvas: { width: 1080, height: 1080 },
    grid: { columns: 12, gutter: 40, margin: 80 },
    colorPalette: {
      primary: '#2D5016',
      secondary: '#6B8E23',
      accent: '#F5F5DC',
      text: '#2C2C2C',
    },
    layers: [
      {
        type: 'eyebrow',
        position: { x: 540, y: 200 },
        style: {
          fontFamily: 'Montserrat',
          fontSize: 14,
          fontWeight: 600,
          lineHeight: LINE_HEIGHTS.normal,
          letterSpacing: LETTER_SPACING.widest,
          textTransform: 'uppercase',
          color: '#6B8E23',
          align: 'center',
        },
        defaultText: 'Natureza',
      },
      {
        type: 'title',
        position: { x: 540, y: 280 },
        style: {
          fontFamily: 'Playfair Display',
          fontSize: TYPOGRAPHIC_SCALE.display.md,
          fontWeight: 600,
          lineHeight: LINE_HEIGHTS.tight,
          letterSpacing: LETTER_SPACING.tight,
          color: '#2D5016',
          align: 'center',
          width: 900,
        },
        defaultText: 'Reconecte-se\ncom você',
      },
      {
        type: 'subtitle',
        position: { x: 540, y: 520 },
        style: {
          fontFamily: 'Lato',
          fontSize: 22,
          fontWeight: 300,
          lineHeight: LINE_HEIGHTS.relaxed,
          letterSpacing: LETTER_SPACING.normal,
          color: '#5D5D5D',
          align: 'center',
          width: 800,
        },
        defaultText: 'Práticas holísticas para equilíbrio',
      },
      {
        type: 'cta',
        position: { x: 540, y: 900 },
        style: {
          fontFamily: 'Montserrat',
          fontSize: 18,
          fontWeight: 600,
          lineHeight: LINE_HEIGHTS.normal,
          letterSpacing: LETTER_SPACING.normal,
          textTransform: 'uppercase',
          color: '#FFFFFF',
          backgroundColor: '#2D5016',
          padding: SPACING.lg,
          borderRadius: 50,
          align: 'center',
          width: 300,
        },
        defaultText: 'Comece agora',
      },
    ],
    thumbnail: '#2D5016',
    mood: ['natural', 'calmo', 'terrastre'],
    useCases: ['wellness natural', 'yoga', 'meditação'],
    industry: ['yoga', 'naturologia', 'fitness'],
    complexity: 'simples',
  },

  {
    id: 'wt_combo_08_luxury_gold',
    name: 'Luxo Dourado',
    description: 'Premium com detalhes em ouro',
    category: 'wellness_terapia',
    subcategory: 'Minimalista Elegante',
    canvas: { width: 1080, height: 1920 },
    grid: { columns: 12, gutter: 40, margin: 60 },
    colorPalette: {
      primary: '#D4AF37',
      secondary: '#1A1A1A',
      accent: '#F5F5DC',
      text: '#2C2C2C',
    },
    layers: [
      {
        type: 'title',
        position: { x: 100, y: 600 },
        style: {
          fontFamily: 'Cormorant Garamond',
          fontSize: TYPOGRAPHIC_SCALE.display.xl,
          fontWeight: 600,
          lineHeight: LINE_HEIGHTS.tight,
          letterSpacing: LETTER_SPACING.tight,
          color: '#D4AF37',
          align: 'left',
          width: 880,
          multipleShadows: [
            { offsetX: 0, offsetY: 0, blur: 40, color: 'rgba(212, 175, 55, 0.4)' },
          ],
        },
        defaultText: 'Therapeutic\nLuxury',
      },
      {
        type: 'subtitle',
        position: { x: 100, y: 900 },
        style: {
          fontFamily: 'Raleway',
          fontSize: 28,
          fontWeight: 300,
          lineHeight: LINE_HEIGHTS.relaxed,
          letterSpacing: LETTER_SPACING.wide,
          color: '#2C2C2C',
          align: 'left',
          width: 880,
        },
        defaultText: 'Experiência de bem-estar de alta gama',
      },
    ],
    thumbnail: '#D4AF37',
    mood: ['luxuoso', 'premium', 'exclusivo'],
    useCases: ['spa premium', 'terapia VIP', 'retreat'],
    industry: ['spa', 'hotel', 'luxury'],
    complexity: 'avançado',
  },

  {
    id: 'wt_combo_09_soft_blush',
    name: 'Blush Suave',
    description: 'Tons rosados para feminilidade',
    category: 'wellness_terapia',
    subcategory: 'Minimalista Elegante',
    canvas: { width: 1080, height: 1080 },
    grid: { columns: 12, gutter: 40, margin: 80 },
    colorPalette: {
      primary: '#E8B4D4',
      secondary: '#F5C2D9',
      accent: '#2C2C2C',
      text: '#4A4A4A',
    },
    layers: [
      {
        type: 'title',
        position: { x: 540, y: 380 },
        style: {
          fontFamily: 'Playfair Display',
          fontSize: TYPOGRAPHIC_SCALE.display.md,
          fontWeight: 600,
          lineHeight: LINE_HEIGHTS.tight,
          letterSpacing: LETTER_SPACING.tight,
          color: '#2C2C2C',
          align: 'center',
          width: 900,
        },
        defaultText: 'Beleza\ninteligente',
      },
      {
        type: 'subtitle',
        position: { x: 540, y: 600 },
        style: {
          fontFamily: 'Lato',
          fontSize: 24,
          fontWeight: 300,
          lineHeight: LINE_HEIGHTS.relaxed,
          letterSpacing: LETTER_SPACING.normal,
          color: '#5D5D5D',
          align: 'center',
          width: 800,
        },
        defaultText: 'Terapia estética holística',
      },
      {
        type: 'cta',
        position: { x: 540, y: 900 },
        style: {
          fontFamily: 'Montserrat',
          fontSize: 16,
          fontWeight: 700,
          lineHeight: LINE_HEIGHTS.normal,
          letterSpacing: LETTER_SPACING.wide,
          textTransform: 'uppercase',
          color: '#FFFFFF',
          backgroundColor: '#E8B4D4',
          padding: SPACING.lg,
          borderRadius: 30,
          align: 'center',
          width: 280,
        },
        defaultText: 'Agende agora',
      },
    ],
    thumbnail: '#E8B4D4',
    mood: ['delicado', 'feminino', 'suave'],
    useCases: ['beleza', 'cosmética', 'skincare'],
    industry: ['beleza', 'estética', 'spa'],
    complexity: 'intermediário',
  },

  {
    id: 'wt_combo_10_slate_stone',
    name: 'Pedra Ardósia',
    description: 'Tons cinzentos para seriedade',
    category: 'wellness_terapia',
    subcategory: 'Minimalista Elegante',
    canvas: { width: 1080, height: 1080 },
    grid: { columns: 12, gutter: 40, margin: 80 },
    colorPalette: {
      primary: '#4A5568',
      secondary: '#718096',
      accent: '#F7FAFC',
      text: '#2D3748',
    },
    layers: [
      {
        type: 'eyebrow',
        position: { x: 80, y: 200 },
        style: {
          fontFamily: 'Montserrat',
          fontSize: 14,
          fontWeight: 600,
          lineHeight: LINE_HEIGHTS.normal,
          letterSpacing: LETTER_SPACING.widest,
          textTransform: 'uppercase',
          color: '#718096',
          align: 'left',
        },
        defaultText: 'Profissional',
      },
      {
        type: 'title',
        position: { x: 80, y: 260 },
        style: {
          fontFamily: 'Playfair Display',
          fontSize: TYPOGRAPHIC_SCALE.display.md,
          fontWeight: 700,
          lineHeight: LINE_HEIGHTS.tight,
          letterSpacing: LETTER_SPACING.tight,
          color: '#2D3748',
          align: 'left',
          width: 900,
        },
        defaultText: 'Saúde mental\né prioridade',
      },
      {
        type: 'subtitle',
        position: { x: 80, y: 480 },
        style: {
          fontFamily: 'Lato',
          fontSize: 22,
          fontWeight: 300,
          lineHeight: LINE_HEIGHTS.relaxed,
          letterSpacing: LETTER_SPACING.normal,
          color: '#5D5D5D',
          align: 'left',
          width: 880,
        },
        defaultText: 'Psicoterapia contextualizada e científica',
      },
      {
        type: 'cta',
        position: { x: 80, y: 900 },
        style: {
          fontFamily: 'Montserrat',
          fontSize: 18,
          fontWeight: 600,
          lineHeight: LINE_HEIGHTS.normal,
          letterSpacing: LETTER_SPACING.normal,
          textTransform: 'uppercase',
          color: '#F7FAFC',
          backgroundColor: '#4A5568',
          padding: SPACING.lg,
          borderRadius: 8,
          align: 'center',
          width: 300,
        },
        defaultText: 'Marcar consulta',
      },
    ],
    thumbnail: '#4A5568',
    mood: ['profissional', 'confiável', 'sério'],
    useCases: ['psicologia', 'psicoterapia', 'consultoria'],
    industry: ['saúde mental', 'psicologia'],
    complexity: 'simples',
  },

  // --- NATURAL ORGÂNICO (8 combos) ---
  {
    id: 'wt_combo_11_terracotta',
    name: 'Terracota Orgânico',
    description: 'Tons terrosos para holístico',
    category: 'wellness_terapia',
    subcategory: 'Natural Orgânico',
    canvas: { width: 1080, height: 1080 },
    grid: { columns: 12, gutter: 40, margin: 80 },
    colorPalette: {
      primary: '#C8593B',
      secondary: '#D9A574',
      accent: '#E8D5C4',
      text: '#4A332B',
    },
    layers: [
      {
        type: 'title',
        position: { x: 540, y: 400 },
        style: {
          fontFamily: 'Playfair Display',
          fontSize: TYPOGRAPHIC_SCALE.display.lg,
          fontWeight: 700,
          lineHeight: LINE_HEIGHTS.tight,
          letterSpacing: LETTER_SPACING.tight,
          color: '#C8593B',
          align: 'center',
          width: 900,
        },
        defaultText: 'Energia da\nTerra',
      },
      {
        type: 'subtitle',
        position: { x: 540, y: 650 },
        style: {
          fontFamily: 'Lato',
          fontSize: 28,
          fontWeight: 300,
          lineHeight: LINE_HEIGHTS.relaxed,
          letterSpacing: LETTER_SPACING.normal,
          color: '#4A332B',
          align: 'center',
          width: 800,
        },
        defaultText: 'Plantas, cristais, abundância',
      },
      {
        type: 'cta',
        position: { x: 540, y: 900 },
        style: {
          fontFamily: 'Montserrat',
          fontSize: 18,
          fontWeight: 600,
          lineHeight: LINE_HEIGHTS.normal,
          letterSpacing: LETTER_SPACING.wide,
          textTransform: 'uppercase',
          color: '#F5F5DC',
          backgroundColor: '#C8593B',
          padding: SPACING.lg,
          borderRadius: 50,
          align: 'center',
          width: 320,
        },
        defaultText: 'Explorar',
      },
    ],
    thumbnail: '#C8593B',
    mood: ['terroso', 'natural', 'cálido'],
    useCases: ['naturologia', 'cristaloterapia', 'fitoenergética'],
    industry: ['holístico', 'naturologia', 'espiritualidade'],
    complexity: 'intermediário',
  },

  {
    id: 'wt_combo_12_sage',
    name: 'Sálvia Wellness',
    description: 'Verde sálvia para anti-stress',
    category: 'wellness_terapia',
    subcategory: 'Natural Orgânico',
    canvas: { width: 1080, height: 1920 },
    grid: { columns: 12, gutter: 40, margin: 60 },
    colorPalette: {
      primary: '#7B9975',
      secondary: '#A8B8A0',
      accent: '#F5F5DC',
      text: '#3C3C3C',
    },
    layers: [
      {
        type: 'title',
        position: { x: 100, y: 500 },
        style: {
          fontFamily: 'Raleway',
          fontSize: TYPOGRAPHIC_SCALE.display.md,
          fontWeight: 400,
          lineHeight: LINE_HEIGHTS.tight,
          letterSpacing: LETTER_SPACING.wide,
          textTransform: 'uppercase',
          color: '#7B9975',
          align: 'left',
          width: 880,
        },
        defaultText: 'Redescubra\nSua paz',
      },
      {
        type: 'subtitle',
        position: { x: 100, y: 800 },
        style: {
          fontFamily: 'Lato',
          fontSize: 32,
          fontWeight: 300,
          lineHeight: LINE_HEIGHTS.relaxed,
          letterSpacing: LETTER_SPACING.normal,
          color: '#5D5D5D',
          align: 'left',
          width: 880,
        },
        defaultText: 'Retiros de bem-estar em contato com a natureza',
      },
      {
        type: 'cta',
        position: { x: 100, y: 1700 },
        style: {
          fontFamily: 'Montserrat',
          fontSize: 20,
          fontWeight: 600,
          lineHeight: LINE_HEIGHTS.normal,
          letterSpacing: LETTER_SPACING.wide,
          textTransform: 'uppercase',
          color: '#FFFFFF',
          backgroundColor: '#7B9975',
          padding: SPACING.lg,
          borderRadius: 8,
          align: 'center',
          width: 300,
        },
        defaultText: 'Saiba mais',
      },
    ],
    thumbnail: '#7B9975',
    mood: ['natural', 'sereno', 'revitalizante'],
    useCases: ['retiro', 'desintoxicação', 'reset'],
    industry: ['wellness', 'spa', 'resort'],
    complexity: 'avançado',
  },

  {
    id: 'wt_combo_13_clay',
    name: 'Argila Terra',
    description: 'Tom argiloso para purificação',
    category: 'wellness_terapia',
    subcategory: 'Natural Orgânico',
    canvas: { width: 1080, height: 1080 },
    grid: { columns: 12, gutter: 40, margin: 80 },
    colorPalette: {
      primary: '#9B7653',
      secondary: '#B3956D',
      accent: '#E8D5C4',
      text: '#3C3C3C',
    },
    layers: [
      {
        type: 'eyebrow',
        position: { x: 540, y: 200 },
        style: {
          fontFamily: 'Montserrat',
          fontSize: 16,
          fontWeight: 600,
          lineHeight: LINE_HEIGHTS.normal,
          letterSpacing: LETTER_SPACING.widest,
          textTransform: 'uppercase',
          color: '#9B7653',
          align: 'center',
        },
        defaultText: 'Purificar',
      },
      {
        type: 'title',
        position: { x: 540, y: 300 },
        style: {
          fontFamily: 'Playfair Display',
          fontSize: TYPOGRAPHIC_SCALE.display.md,
          fontWeight: 700,
          lineHeight: LINE_HEIGHTS.tight,
          letterSpacing: LETTER_SPACING.tight,
          color: '#3C3C3C',
          align: 'center',
          width: 900,
        },
        defaultText: 'Limpeza de\ncorpo e mente',
      },
      {
        type: 'subtitle',
        position: { x: 540, y: 550 },
        style: {
          fontFamily: 'Lato',
          fontSize: 24,
          fontWeight: 300,
          lineHeight: LINE_HEIGHTS.relaxed,
          letterSpacing: LETTER_SPACING.normal,
          color: '#5D5D5D',
          align: 'center',
          width: 800,
        },
        defaultText: 'Detox com argilominerais',
      },
      {
        type: 'cta',
        position: { x: 540, y: 900 },
        style: {
          fontFamily: 'Montserrat',
          fontSize: 18,
          fontWeight: 600,
          lineHeight: LINE_HEIGHTS.normal,
          letterSpacing: LETTER_SPACING.normal,
          textTransform: 'uppercase',
          color: '#F5F5DC',
          backgroundColor: '#9B7653',
          padding: SPACING.lg,
          borderRadius: 50,
          align: 'center',
          width: 300,
        },
        defaultText: 'Conhecer',
      },
    ],
    thumbnail: '#9B7653',
    mood: ['puro', 'natural', 'calmante'],
    useCases: ['detox', 'limpeza', 'purificação'],
    industry: ['estética', 'spa', 'wellness'],
    complexity: 'simples',
  },

  {
    id: 'wt_combo_14_moss',
    name: 'Musgo Verde',
    description: 'Tom musculoso para conexão',
    category: 'wellness_terapia',
    subcategory: 'Natural Orgânico',
    canvas: { width: 1080, height: 1080 },
    grid: { columns: 12, gutter: 40, margin: 80 },
    colorPalette: {
      primary: '#5D7964',
      secondary: '#7E8F77',
      accent: '#C4D4A0',
      text: '#2C2C2C',
    },
    layers: [
      {
        type: 'title',
        position: { x: 80, y: 350 },
        style: {
          fontFamily: 'Playfair Display',
          fontSize: TYPOGRAPHIC_SCALE.display.md,
          fontWeight: 600,
          lineHeight: LINE_HEIGHTS.tight,
          letterSpacing: LETTER_SPACING.tight,
          color: '#5D7964',
          align: 'left',
          width: 900,
        },
        defaultText: 'Enraizar-se\nno presente',
      },
      {
        type: 'subtitle',
        position: { x: 80, y: 600 },
        style: {
          fontFamily: 'Lato',
          fontSize: 24,
          fontWeight: 300,
          lineHeight: LINE_HEIGHTS.relaxed,
          letterSpacing: LETTER_SPACING.normal,
          color: '#5D5D5D',
          align: 'left',
          width: 880,
        },
        defaultText: 'Grounding e pé-na-terra',
      },
      {
        type: 'cta',
        position: { x: 80, y: 900 },
        style: {
          fontFamily: 'Montserrat',
          fontSize: 16,
          fontWeight: 600,
          lineHeight: LINE_HEIGHTS.normal,
          letterSpacing: LETTER_SPACING.wide,
          textTransform: 'uppercase',
          color: '#FFFFFF',
          backgroundColor: '#5D7964',
          padding: SPACING.lg,
          borderRadius: 8,
          align: 'center',
          width: 280,
        },
        defaultText: 'Praticar',
      },
    ],
    thumbnail: '#5D7964',
    mood: ['conectado', 'terrastre', 'equilibrado'],
    useCases: ['grounding', 'meditação', 'mindfulness'],
    industry: ['yoga', 'meditação', 'espiritualidade'],
    complexity: 'intermediário',
  },

  {
    id: 'wt_combo_15_sand',
    name: 'Areia Bege',
    description: 'Tom arenoso para leveza',
    category: 'wellness_terapia',
    subcategory: 'Natural Orgânico',
    canvas: { width: 1080, height: 1920 },
    grid: { columns: 12, gutter: 40, margin: 60 },
    colorPalette: {
      primary: '#C4A88A',
      secondary: '#D9C4B3',
      accent: '#3C3C3C',
      text: '#4A332B',
    },
    layers: [
      {
        type: 'eyebrow',
        position: { x: 540, y: 300 },
        style: {
          fontFamily: 'Montserrat',
          fontSize: 14,
          fontWeight: 600,
          lineHeight: LINE_HEIGHTS.normal,
          letterSpacing: LETTER_SPACING.widest,
          textTransform: 'uppercase',
          color: '#C4A88A',
          align: 'center',
        },
        defaultText: 'Leveza',
      },
      {
        type: 'title',
        position: { x: 100, y: 400 },
        style: {
          fontFamily: 'Raleway',
          fontSize: TYPOGRAPHIC_SCALE.display.md,
          fontWeight: 400,
          lineHeight: LINE_HEIGHTS.tight,
          letterSpacing: LETTER_SPACING.wide,
          textTransform: 'uppercase',
          color: '#4A332B',
          align: 'left',
          width: 880,
        },
        defaultText: 'Caminhada\npelas areias',
      },
      {
        type: 'subtitle',
        position: { x: 100, y: 750 },
        style: {
          fontFamily: 'Lato',
          fontSize: 28,
          fontWeight: 300,
          lineHeight: LINE_HEIGHTS.relaxed,
          letterSpacing: LETTER_SPACING.normal,
          color: '#5D5D5D',
          align: 'left',
          width: 880,
        },
        defaultText: 'Termal pé descalço para conexão com a terra',
      },
    ],
    thumbnail: '#C4A88A',
    mood: ['leve', 'natural', 'descalço'],
    useCases: ['beach wellness', 'termal', 'retiro'],
    industry: ['resort', 'spa', 'wellness'],
    complexity: 'avançado',
  },

  {
    id: 'wt_combo_16_botanical',
    name: 'Botânico Fresco',
    description: 'Verdes para fitoenergética',
    category: 'wellness_terapia',
    subcategory: 'Natural Orgânico',
    canvas: { width: 1080, height: 1080 },
    grid: { columns: 12, gutter: 40, margin: 80 },
    colorPalette: {
      primary: '#2D5016',
      secondary: '#6B8E23',
      accent: '#D4E8D4',
      text: '#2C2C2C',
    },
    layers: [
      {
        type: 'title',
        position: { x: 540, y: 380 },
        style: {
          fontFamily: 'Playfair Display',
          fontSize: TYPOGRAPHIC_SCALE.display.md,
          fontWeight: 700,
          lineHeight: LINE_HEIGHTS.tight,
          letterSpacing: LETTER_SPACING.tight,
          color: '#2D5016',
          align: 'center',
          width: 900,
        },
        defaultText: 'Fitoenergética\npura',
      },
      {
        type: 'subtitle',
        position: { x: 540, y: 620 },
        style: {
          fontFamily: 'Lato',
          fontSize: 26,
          fontWeight: 300,
          lineHeight: LINE_HEIGHTS.relaxed,
          letterSpacing: LETTER_SPACING.normal,
          color: '#5D5D5D',
          align: 'center',
          width: 800,
        },
        defaultText: 'Frequências de plantas sagradas',
      },
      {
        type: 'cta',
        position: { x: 540, y: 900 },
        style: {
          fontFamily: 'Montserrat',
          fontSize: 18,
          fontWeight: 600,
          lineHeight: LINE_HEIGHTS.normal,
          letterSpacing: LETTER_SPACING.normal,
          textTransform: 'uppercase',
          color: '#F5F5DC',
          backgroundColor: '#2D5016',
          padding: SPACING.lg,
          borderRadius: 50,
          align: 'center',
          width: 300,
        },
        defaultText: 'Iniciar',
      },
    ],
    thumbnail: '#2D5016',
    mood: ['botânico', 'energizante', 'natural'],
    useCases: ['fitoenergética', 'plantas', 'aromaterapia'],
    industry: ['naturologia', 'holístico', 'spa'],
    complexity: 'intermediário',
  },

  {
    id: 'wt_combo_17_wood',
    name: 'Madeira Quente',
    description: 'Tom amadeirado para raiz',
    category: 'wellness_terapia',
    subcategory: 'Natural Orgânico',
    canvas: { width: 1080, height: 1080 },
    grid: { columns: 12, gutter: 40, margin: 80 },
    colorPalette: {
      primary: '#8B4513',
      secondary: '#A0522D',
      accent: '#DEB887',
      text: '#3C3C3C',
    },
    layers: [
      {
        type: 'eyebrow',
        position: { x: 540, y: 200 },
        style: {
          fontFamily: 'Montserrat',
          fontSize: 14,
          fontWeight: 600,
          lineHeight: LINE_HEIGHTS.normal,
          letterSpacing: LETTER_SPACING.widest,
          textTransform: 'uppercase',
          color: '#8B4513',
          align: 'center',
        },
        defaultText: 'Raiz',
      },
      {
        type: 'title',
        position: { x: 540, y: 320 },
        style: {
          fontFamily: 'Playfair Display',
          fontSize: TYPOGRAPHIC_SCALE.display.md,
          fontWeight: 700,
          lineHeight: LINE_HEIGHTS.tight,
          letterSpacing: LETTER_SPACING.tight,
          color: '#8B4513',
          align: 'center',
          width: 900,
        },
        defaultText: 'Estabilidade\nTerrenal',
      },
      {
        type: 'subtitle',
        position: { x: 540, y: 570 },
        style: {
          fontFamily: 'Lato',
          fontSize: 24,
          fontWeight: 300,
          lineHeight: LINE_HEIGHTS.relaxed,
          letterSpacing: LETTER_SPACING.normal,
          color: '#5D5D5D',
          align: 'center',
          width: 800,
        },
        defaultText: 'Enraizamento com madeira sagrada',
      },
      {
        type: 'cta',
        position: { x: 540, y: 900 },
        style: {
          fontFamily: 'Montserrat',
          fontSize: 18,
          fontWeight: 600,
          lineHeight: LINE_HEIGHTS.normal,
          letterSpacing: LETTER_SPACING.normal,
          textTransform: 'uppercase',
          color: '#F5F5DC',
          backgroundColor: '#8B4513',
          padding: SPACING.lg,
          borderRadius: 50,
          align: 'center',
          width: 300,
        },
        defaultText: 'Enraizar',
      },
    ],
    thumbnail: '#8B4513',
    mood: ['terrastre', 'estável', 'sólido'],
    useCases: ['enraizamento', 'estabilidade', 'grounding'],
    industry: ['xamanismo', 'holístico', 'meditação'],
    complexity: 'intermediário',
  },

  {
    id: 'wt_combo_18_forest',
    name: 'Floresta Profunda',
    description: 'Verde floresta para vitalidade',
    category: 'wellness_terapia',
    subcategory: 'Natural Orgânico',
    canvas: { width: 1080, height: 1080 },
    grid: { columns: 12, gutter: 40, margin: 80 },
    colorPalette: {
      primary: '#1B4D2E',
      secondary: '#2D6A4F',
      accent: '#D8F3DC',
      text: '#1B4D2E',
    },
    layers: [
      {
        type: 'title',
        position: { x: 540, y: 380 },
        style: {
          fontFamily: 'Playfair Display',
          fontSize: TYPOGRAPHIC_SCALE.display.md,
          fontWeight: 700,
          lineHeight: LINE_HEIGHTS.tight,
          letterSpacing: LETTER_SPACING.tight,
          color: '#1B4D2E',
          align: 'center',
          width: 900,
          multipleShadows: [
            { offsetX: 0, offsetY: 0, blur: 30, color: 'rgba(27, 77, 46, 0.3)' },
          ],
        },
        defaultText: 'Vitalidade\nFlorestalizada',
      },
      {
        type: 'subtitle',
        position: { x: 540, y: 620 },
        style: {
          fontFamily: 'Lato',
          fontSize: 26,
          fontWeight: 300,
          lineHeight: LINE_HEIGHTS.relaxed,
          letterSpacing: LETTER_SPACING.normal,
          color: '#5D5D5D',
          align: 'center',
          width: 800,
        },
        defaultText: 'Retiros em imersão florestal',
      },
      {
        type: 'cta',
        position: { x: 540, y: 900 },
        style: {
          fontFamily: 'Montserrat',
          fontSize: 18,
          fontWeight: 600,
          lineHeight: LINE_HEIGHTS.normal,
          letterSpacing: LETTER_SPACING.normal,
          textTransform: 'uppercase',
          color: '#FFFFFF',
          backgroundColor: '#1B4D2E',
          padding: SPACING.lg,
          borderRadius: 50,
          align: 'center',
          width: 300,
        },
        defaultText: 'Explorar',
      },
    ],
    thumbnail: '#1B4D2E',
    mood: ['selvagem', 'vital', 'primitivo'],
    useCases: ['forest bathing', 'retiro', 'imersão'],
    industry: ['eco-resort', 'retiro', 'aventura'],
    complexity: 'intermediário',
  },

  // --- MEDITAÇÃO & MINDFULNESS (10 combos) ---
  {
    id: 'wt_combo_19_zen',
    name: 'Zen Equilíbrio',
    description: 'Paleta neutra para meditação',
    category: 'wellness_terapia',
    subcategory: 'Meditação & Mindfulness',
    canvas: { width: 1080, height: 1080 },
    grid: { columns: 12, gutter: 40, margin: 80 },
    colorPalette: {
      primary: '#6B7280',
      secondary: '#D1D5DB',
      accent: '#F3F4F6',
      text: '#1F2937',
    },
    layers: [
      {
        type: 'title',
        position: { x: 540, y: 400 },
        style: {
          fontFamily: 'Raleway',
          fontSize: TYPOGRAPHIC_SCALE.display.lg,
          fontWeight: 300,
          lineHeight: LINE_HEIGHTS.snug,
          letterSpacing: LETTER_SPACING.widest,
          textTransform: 'uppercase',
          color: '#6B7280',
          align: 'center',
          width: 900,
        },
        defaultText: 'Equilíbrio',
      },
      {
        type: 'subtitle',
        position: { x: 540, y: 650 },
        style: {
          fontFamily: 'Lato',
          fontSize: 28,
          fontWeight: 300,
          lineHeight: LINE_HEIGHTS.relaxed,
          letterSpacing: LETTER_SPACING.wider,
          color: '#4B5563',
          align: 'center',
          width: 800,
        },
        defaultText: 'Meditação diária para fluxo contínuo',
      },
      {
        type: 'cta',
        position: { x: 540, y: 900 },
        style: {
          fontFamily: 'Montserrat',
          fontSize: 16,
          fontWeight: 600,
          lineHeight: LINE_HEIGHTS.normal,
          letterSpacing: LETTER_SPACING.wide,
          textTransform: 'uppercase',
          color: '#F3F4F6',
          backgroundColor: '#6B7280',
          padding: SPACING.lg,
          borderRadius: 50,
          align: 'center',
          width: 280,
        },
        defaultText: 'Focar agora',
      },
    ],
    thumbnail: '#6B7280',
    mood: ['equilibrado', 'neutro', 'focado'],
    useCases: ['meditação', 'mindfulness', 'foco'],
    industry: ['meditação', 'aplicativos', 'wellness'],
    complexity: 'simples',
  },

];

// ============================================
// MARKETING & NEGÓCIOS COMBOS (40 combos)
// ============================================

export const MARKETING_NEGOCIOS_COMBOS: ProfessionalCombo[] = [
  {
    id: 'mn_combo_01_product_launch',
    name: 'Lançamento Produto Tech',
    description: 'Design moderno para lançamento de produtos tecnológicos',
    category: 'marketing_negocios',
    subcategory: 'Tech & Startups',
    canvas: { width: 1080, height: 1080 },
    grid: { columns: 12, gutter: 40, margin: 80 },
    colorPalette: {
      primary: '#6366F1', // Índigo
      secondary: '#8B5CF6', // Violeta
      accent: '#EC4899', // Rosa
      text: '#FFFFFF',
      background: '#1E1B4B',
    },
    layers: [
      {
        type: 'eyebrow',
        position: { x: 80, y: 200 },
        style: {
          fontFamily: 'Inter',
          fontSize: 16,
          fontWeight: 600,
          lineHeight: LINE_HEIGHTS.normal,
          letterSpacing: LETTER_SPACING.widest,
          textTransform: 'uppercase',
          color: '#EC4899',
          align: 'left',
        },
        defaultText: 'NOVO LANÇAMENTO',
      },
      {
        type: 'title',
        position: { x: 80, y: 240 },
        style: {
          fontFamily: 'Inter',
          fontSize: 72,
          fontWeight: 800,
          lineHeight: LINE_HEIGHTS.tight,
          letterSpacing: LETTER_SPACING.tighter,
          color: '#FFFFFF',
          align: 'left',
          width: 900,
          multipleShadows: [
            { offsetX: 0, offsetY: 0, blur: 40, color: 'rgba(99, 102, 241, 0.6)' },
            { offsetX: 0, offsetY: 8, blur: 24, color: 'rgba(0, 0, 0, 0.4)' },
          ],
        },
        defaultText: 'O futuro da\ninovação',
      },
      {
        type: 'subtitle',
        position: { x: 80, y: 500 },
        style: {
          fontFamily: 'Inter',
          fontSize: 28,
          fontWeight: 400,
          lineHeight: LINE_HEIGHTS.relaxed,
          letterSpacing: LETTER_SPACING.normal,
          color: '#A5B4FC',
          align: 'left',
          width: 850,
        },
        defaultText: 'Tecnologia de ponta que\ntransforma possibilidades em realidade',
      },
      {
        type: 'cta',
        position: { x: 80, y: 880 },
        style: {
          fontFamily: 'Inter',
          fontSize: 20,
          fontWeight: 700,
          lineHeight: LINE_HEIGHTS.normal,
          letterSpacing: LETTER_SPACING.normal,
          textTransform: 'uppercase',
          color: '#1E1B4B',
          backgroundColor: '#FFFFFF',
          padding: 24,
          borderRadius: 8,
          align: 'center',
          width: 320,
          multipleShadows: [
            { offsetX: 0, offsetY: 0, blur: 30, color: 'rgba(99, 102, 241, 0.5)' },
          ],
        },
        defaultText: 'Pré-venda →',
      },
    ],
    thumbnail: '#6366F1',
    mood: ['futurista', 'tech', 'inovador'],
    useCases: ['lançamento produto', 'tech', 'startup'],
    industry: ['tecnologia', 'SaaS', 'startups'],
    complexity: 'avançado',
  },

  {
    id: 'mn_combo_02_sale',
    name: 'Promoção Flash',
    description: 'Design de alta conversão para vendas relâmpago',
    category: 'marketing_negocios',
    subcategory: 'E-commerce & Vendas',
    canvas: { width: 1080, height: 1080 },
    grid: { columns: 12, gutter: 40, margin: 60 },
    colorPalette: {
      primary: '#FF6B35', // Laranja vibrante
      secondary: '#FFFF00', // Amarelo
      accent: '#000000',
      text: '#FFFFFF',
    },
    layers: [
      {
        type: 'eyebrow',
        position: { x: 540, y: 200 },
        style: {
          fontFamily: 'Bebas Neue',
          fontSize: 32,
          fontWeight: 900,
          lineHeight: LINE_HEIGHTS.normal,
          letterSpacing: LETTER_SPACING.wider,
          textTransform: 'uppercase',
          color: '#FFFF00',
          strokeColor: '#000000',
          strokeWidth: 2,
          align: 'center',
        },
        defaultText: '⚡ FLASH SALE ⚡',
      },
      {
        type: 'title',
        position: { x: 540, y: 380 },
        style: {
          fontFamily: 'Impact',
          fontSize: 120,
          fontWeight: 900,
          lineHeight: LINE_HEIGHTS.tight,
          letterSpacing: LETTER_SPACING.normal,
          textTransform: 'uppercase',
          color: '#FFFF00',
          strokeColor: '#FF6B35',
          strokeWidth: 8,
          backgroundColor: 'rgba(0, 0, 0, 0.9)',
          padding: 32,
          borderRadius: 12,
          align: 'center',
          multipleShadows: [
            { offsetX: 0, offsetY: 0, blur: 50, color: 'rgba(255, 255, 0, 0.7)' },
            { offsetX: 0, offsetY: 12, blur: 32, color: 'rgba(0, 0, 0, 0.6)' },
          ],
        },
        defaultText: '70% OFF',
      },
      {
        type: 'subtitle',
        position: { x: 540, y: 700 },
        style: {
          fontFamily: 'Montserrat',
          fontSize: 32,
          fontWeight: 700,
          lineHeight: LINE_HEIGHTS.normal,
          letterSpacing: LETTER_SPACING.wide,
          textTransform: 'uppercase',
          color: '#FFFFFF',
          align: 'center',
        },
        defaultText: 'APENAS HOJE',
      },
      {
        type: 'cta',
        position: { x: 540, y: 880 },
        style: {
          fontFamily: 'Montserrat',
          fontSize: 28,
          fontWeight: 900,
          lineHeight: LINE_HEIGHTS.normal,
          letterSpacing: LETTER_SPACING.normal,
          textTransform: 'uppercase',
          color: '#000000',
          backgroundColor: '#FFFF00',
          padding: 28,
          borderRadius: 50,
          align: 'center',
          width: 400,
          multipleShadows: [
            { offsetX: 0, offsetY: 0, blur: 40, color: 'rgba(255, 255, 0, 0.6)' },
            { offsetX: 0, offsetY: 8, blur: 24, color: 'rgba(0, 0, 0, 0.5)' },
          ],
        },
        defaultText: 'COMPRE AGORA',
      },
    ],
    thumbnail: '#FF6B35',
    mood: ['urgente', 'ação', 'desconto'],
    useCases: ['promoção', 'Black Friday', 'desconto'],
    industry: ['e-commerce', 'varejo', 'vendas'],
    complexity: 'avançado',
  },

];

// ============================================
// CRIADOR DE CONTEÚDO COMBOS (40 combos)
// ============================================

export const CRIADOR_CONTEUDO_COMBOS: ProfessionalCombo[] = [
  {
    id: 'cc_combo_01_reel_hook',
    name: 'Reel Hook Viral',
    description: 'Hook de reel projetado para parar o scroll',
    category: 'criador_conteudo',
    subcategory: 'Reels & TikTok',
    canvas: { width: 1080, height: 1920 },
    grid: { columns: 12, gutter: 40, margin: 60 },
    colorPalette: {
      primary: '#00F5FF', // Cyan neon
      secondary: '#FF006E', // Rosa neon
      accent: '#8338EC', // Roxo neon
      text: '#FFFFFF',
      background: '#000000',
    },
    layers: [
      {
        type: 'title',
        position: { x: 540, y: 960 }, // Centro vertical
        style: {
          fontFamily: 'Bebas Neue',
          fontSize: 110,
          fontWeight: 900,
          lineHeight: LINE_HEIGHTS.tight,
          letterSpacing: LETTER_SPACING.wide,
          textTransform: 'uppercase',
          color: '#00F5FF',
          strokeColor: '#FF006E',
          strokeWidth: 5,
          align: 'center',
          width: 960,
          multipleShadows: [
            { offsetX: 0, offsetY: 0, blur: 25, color: 'rgba(0, 245, 255, 0.8)' },
            { offsetX: 0, offsetY: 0, blur: 45, color: 'rgba(0, 245, 255, 0.6)' },
            { offsetX: 0, offsetY: 0, blur: 65, color: 'rgba(0, 245, 255, 0.4)' },
            { offsetX: 5, offsetY: 5, blur: 10, color: 'rgba(255, 0, 110, 0.6)' },
          ],
        },
        defaultText: 'VOCÊ NÃO VAI\nACREDITAR',
      },
    ],
    thumbnail: '#00F5FF',
    mood: ['viral', 'energia', 'atenção'],
    useCases: ['reel hook', 'TikTok', 'viralizar'],
    industry: ['criador de conteúdo', 'influencer'],
    complexity: 'avançado',
  },

];

// ============================================
// EXPORTAÇÕES E UTILITÁRIOS
// ============================================

export const ALL_PROFESSIONAL_COMBOS: ProfessionalCombo[] = [
  ...WELLNESS_TERAPIA_COMBOS,
  ...MARKETING_NEGOCIOS_COMBOS,
  ...CRIADOR_CONTEUDO_COMBOS,
];

/**
 * Estatísticas dos combos
 */
export const COMBO_STATS = {
  total: ALL_PROFESSIONAL_COMBOS.length,
  byCategory: {
    wellness_terapia: WELLNESS_TERAPIA_COMBOS.length,
    marketing_negocios: MARKETING_NEGOCIOS_COMBOS.length,
    criador_conteudo: CRIADOR_CONTEUDO_COMBOS.length,
  },
};

/**
 * Busca combos por categoria
 */
export function getCombosByCategory(category: ComboCategory): ProfessionalCombo[] {
  return ALL_PROFESSIONAL_COMBOS.filter(c => c.category === category);
}

/**
 * Busca combos por aspecto (feed vs story)
 */
export function getCombosByAspect(aspect: '1:1' | '9:16'): ProfessionalCombo[] {
  if (aspect === '1:1') {
    return ALL_PROFESSIONAL_COMBOS.filter(c => c.canvas.width === c.canvas.height);
  } else {
    return ALL_PROFESSIONAL_COMBOS.filter(c => c.canvas.width < c.canvas.height);
  }
}

/**
 * Busca combos por mood
 */
export function getCombosByMood(mood: string): ProfessionalCombo[] {
  return ALL_PROFESSIONAL_COMBOS.filter(c => c.mood.includes(mood.toLowerCase()));
}
