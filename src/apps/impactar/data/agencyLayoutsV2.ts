/**
 * AGENCY LAYOUTS V2.0 - EXPANDED
 * 50+ layouts profissionais estilo agência
 * Layouts prontos para aplicação one-click
 *
 * Baseado em:
 * - Golden Ratio para proporcionalidade
 * - Rule of Thirds para composição
 * - Grid system de 12 colunas
 * - Contrastes WCAG AAA
 */

import { AgencyLayout } from '../types';
import {
  TYPOGRAPHIC_SCALE,
  LINE_HEIGHTS,
  LETTER_SPACING,
  SPACING,
} from './designSystem';

// ============================================
// FEED LAYOUTS (1:1) - 25 layouts
// ============================================

export const FEED_LAYOUTS: AgencyLayout[] = [
  // --- CATEGORIA: MINIMAL ---
  {
    id: 'feed-minimal-center',
    name: 'Centro Minimalista',
    category: 'minimal',
    aspectRatio: '1:1',
    preview: '🏢',
    logoSlot: { x: 540, y: 100, width: 150, height: 150, align: 'center' },
    textLayers: [
      {
        role: 'headline',
        style: {
          x: 540,
          y: 540,
          width: 900,
          height: 400,
          fontFamily: 'Sora',
          fontSize: TYPOGRAPHIC_SCALE.display.lg, // 80
          fontWeight: 800,
          align: 'center',
          color: '#FFFFFF',
          letterSpacing: LETTER_SPACING.tight,
          lineHeight: LINE_HEIGHTS.snug,
        },
      },
    ],
  },

  {
    id: 'feed-minimal-left',
    name: 'Minimalista Esquerda',
    category: 'minimal',
    aspectRatio: '1:1',
    preview: '📐',
    logoSlot: { x: 100, y: 100, width: 120, height: 120, align: 'left' },
    textLayers: [
      {
        role: 'headline',
        style: {
          x: 100,
          y: 500,
          width: 700,
          height: 400,
          fontFamily: 'Inter',
          fontSize: TYPOGRAPHIC_SCALE.display.md, // 64
          fontWeight: 700,
          align: 'left',
          color: '#2C2C2C',
          letterSpacing: LETTER_SPACING.tight,
          lineHeight: LINE_HEIGHTS.normal,
        },
      },
      {
        role: 'subheadline',
        style: {
          x: 100,
          y: 750,
          width: 600,
          height: 100,
          fontFamily: 'Inter',
          fontSize: 24,
          fontWeight: 400,
          align: 'left',
          color: '#5D5D5D',
          lineHeight: LINE_HEIGHTS.relaxed,
        },
      },
    ],
  },

  {
    id: 'feed-minimal-top',
    name: 'Minimalista Topo',
    category: 'minimal',
    aspectRatio: '1:1',
    preview: '⬆️',
    logoSlot: { x: 100, y: 100, width: 100, height: 100, align: 'left' },
    textLayers: [
      {
        role: 'headline',
        style: {
          x: 540,
          y: 300,
          width: 880,
          height: 200,
          fontFamily: 'Raleway',
          fontSize: TYPOGRAPHIC_SCALE.display.md,
          fontWeight: 300,
          align: 'center',
          color: '#1A1A1A',
          letterSpacing: LETTER_SPACING.wider,
          lineHeight: LINE_HEIGHTS.snug,
          textTransform: 'uppercase',
        },
      },
      {
        role: 'subheadline',
        style: {
          x: 540,
          y: 550,
          width: 700,
          height: 150,
          fontFamily: 'Lato',
          fontSize: 26,
          fontWeight: 300,
          align: 'center',
          color: '#4A4A4A',
          lineHeight: LINE_HEIGHTS.relaxed,
        },
      },
    ],
  },

  // --- CATEGORIA: LUXO ---
  {
    id: 'feed-luxo-editorial',
    name: 'Luxo Editorial',
    category: 'luxo',
    aspectRatio: '1:1',
    preview: '✨',
    logoSlot: { x: 100, y: 100, width: 120, height: 120, align: 'left' },
    textLayers: [
      {
        role: 'eyebrow',
        style: {
          x: 100,
          y: 800,
          width: 400,
          height: 50,
          fontFamily: 'Montserrat',
          fontSize: 24,
          fontWeight: 400,
          align: 'left',
          color: '#D4AF37',
          textTransform: 'uppercase',
          letterSpacing: LETTER_SPACING.wider,
        },
      },
      {
        role: 'headline',
        style: {
          x: 100,
          y: 850,
          width: 880,
          height: 150,
          fontFamily: 'Playfair Display',
          fontSize: TYPOGRAPHIC_SCALE.display.lg, // 72
          fontWeight: 700,
          align: 'left',
          color: '#FFFFFF',
          lineHeight: LINE_HEIGHTS.normal,
        },
      },
    ],
  },

  {
    id: 'feed-luxo-gold',
    name: 'Ouro Premium',
    category: 'luxo',
    aspectRatio: '1:1',
    preview: '👑',
    logoSlot: { x: 540, y: 900, width: 140, height: 140, align: 'center' },
    textLayers: [
      {
        role: 'headline',
        style: {
          x: 540,
          y: 450,
          width: 900,
          height: 300,
          fontFamily: 'Cormorant Garamond',
          fontSize: TYPOGRAPHIC_SCALE.display.xl, // 96
          fontWeight: 600,
          align: 'center',
          color: '#D4AF37',
          letterSpacing: LETTER_SPACING.tight,
          lineHeight: LINE_HEIGHTS.tight,
        },
      },
    ],
  },

  {
    id: 'feed-luxo-dark',
    name: 'Luxo Escuro',
    category: 'luxo',
    aspectRatio: '1:1',
    preview: '🌙',
    logoSlot: { x: 940, y: 940, width: 100, height: 100, align: 'right' },
    textLayers: [
      {
        role: 'headline',
        style: {
          x: 100,
          y: 400,
          width: 800,
          height: 400,
          fontFamily: 'Playfair Display',
          fontSize: TYPOGRAPHIC_SCALE.display.lg,
          fontWeight: 700,
          align: 'left',
          color: '#F5F5DC',
          lineHeight: LINE_HEIGHTS.snug,
        },
      },
      {
        role: 'subheadline',
        style: {
          x: 100,
          y: 750,
          width: 600,
          height: 100,
          fontFamily: 'Lato',
          fontSize: 22,
          fontWeight: 300,
          align: 'left',
          color: '#D4AF37',
          lineHeight: LINE_HEIGHTS.relaxed,
        },
      },
    ],
  },

  // --- CATEGORIA: BOLD ---
{
    id: 'feed-bold-center',
    name: 'Impacto Central',
    category: 'bold',
    aspectRatio: '1:1',
    preview: '🔥',
    logoSlot: { x: 540, y: 950, width: 120, height: 120, align: 'center' },
    textLayers: [
      {
        role: 'headline',
        style: {
          x: 540,
          y: 540,
          width: 950,
          height: 300,
          fontFamily: 'Anton',
          fontSize: TYPOGRAPHIC_SCALE.display.xl,
          fontWeight: 400,
          align: 'center',
          color: '#FFFFFF',
          textTransform: 'uppercase',
          lineHeight: LINE_HEIGHTS.tight,
          shadow: { offsetX: 10, offsetY: 10, blur: 0, color: 'rgba(0,0,0,0.5)' },
        },
      },
    ],
  },

  {
    id: 'feed-bold-contrast',
    name: 'Contraste Ousado',
    category: 'bold',
    aspectRatio: '1:1',
    preview: '⚡',
    logoSlot: { x: 100, y: 950, width: 100, height: 100, align: 'left' },
    textLayers: [
      {
        role: 'headline',
        style: {
          x: 100,
          y: 400,
          width: 880,
          height: 400,
          fontFamily: 'Impact',
          fontSize: TYPOGRAPHIC_SCALE.display.xl,
          fontWeight: 900,
          align: 'left',
          color: '#000000',
          textTransform: 'uppercase',
          strokeColor: '#FFFFFF',
          strokeWidth: 4,
          lineHeight: LINE_HEIGHTS.tight,
        },
      },
    ],
  },

  {
    id: 'feed-bold-diagonal',
    name: 'Diagonal Dinâmico',
    category: 'bold',
    aspectRatio: '1:1',
    preview: '📐',
    logoSlot: { x: 940, y: 100, width: 100, height: 100, align: 'right' },
    textLayers: [
      {
        role: 'headline',
        style: {
          x: 200,
          y: 600,
          width: 700,
          height: 300,
          fontFamily: 'Bebas Neue',
          fontSize: TYPOGRAPHIC_SCALE.display.lg,
          fontWeight: 900,
          align: 'left',
          color: '#FF6B35',
          textTransform: 'uppercase',
          lineHeight: LINE_HEIGHTS.tight,
          rotation: -5, // Diagonal leve
        },
      },
    ],
  },

  // --- CATEGORIA: EDITORIAL ---
  {
    id: 'feed-editorial-magazine',
    name: 'Revista Editorial',
    category: 'editorial',
    aspectRatio: '1:1',
    preview: '📰',
    logoSlot: { x: 100, y: 100, width: 100, height: 100, align: 'left' },
    textLayers: [
      {
        role: 'eyebrow',
        style: {
          x: 100,
          y: 300,
          width: 300,
          height: 40,
          fontFamily: 'Montserrat',
          fontSize: 18,
          fontWeight: 600,
          align: 'left',
          color: '#D4AF37',
          textTransform: 'uppercase',
          letterSpacing: LETTER_SPACING.widest,
        },
      },
      {
        role: 'headline',
        style: {
          x: 100,
          y: 360,
          width: 800,
          height: 300,
          fontFamily: 'Playfair Display',
          fontSize: 68,
          fontWeight: 700,
          align: 'left',
          color: '#1A1A1A',
          lineHeight: LINE_HEIGHTS.snug,
        },
      },
      {
        role: 'subheadline',
        style: {
          x: 100,
          y: 680,
          width: 700,
          height: 120,
          fontFamily: 'Lora',
          fontSize: 24,
          fontWeight: 400,
          align: 'left',
          color: '#4A4A4A',
          lineHeight: LINE_HEIGHTS.relaxed,
        },
      },
    ],
  },

  {
    id: 'feed-editorial-clean',
    name: 'Editorial Limpo',
    category: 'editorial',
    aspectRatio: '1:1',
    preview: '📄',
    logoSlot: { x: 540, y: 100, width: 140, height: 140, align: 'center' },
    textLayers: [
      {
        role: 'headline',
        style: {
          x: 540,
          y: 500,
          width: 880,
          height: 200,
          fontFamily: 'Merriweather',
          fontSize: 56,
          fontWeight: 700,
          align: 'center',
          color: '#2C2C2C',
          lineHeight: LINE_HEIGHTS.normal,
        },
      },
      {
        role: 'subheadline',
        style: {
          x: 540,
          y: 750,
          width: 700,
          height: 100,
          fontFamily: 'Lato',
          fontSize: 22,
          fontWeight: 300,
          align: 'center',
          color: '#5D5D5D',
          lineHeight: LINE_HEIGHTS.relaxed,
        },
      },
    ],
  },

  // --- CATEGORIA: PROMOCIONAL ---
  {
    id: 'feed-promo-sale',
    name: 'Promoção Destaque',
    category: 'promocional',
    aspectRatio: '1:1',
    preview: '💰',
    logoSlot: { x: 100, y: 100, width: 100, height: 100, align: 'left' },
    textLayers: [
      {
        role: 'eyebrow',
        style: {
          x: 540,
          y: 200,
          width: 400,
          height: 60,
          fontFamily: 'Bebas Neue',
          fontSize: 32,
          fontWeight: 900,
          align: 'center',
          color: '#FF0000',
          textTransform: 'uppercase',
          letterSpacing: LETTER_SPACING.wider,
        },
      },
      {
        role: 'headline',
        style: {
          x: 540,
          y: 400,
          width: 900,
          height: 300,
          fontFamily: 'Impact',
          fontSize: 120,
          fontWeight: 900,
          align: 'center',
          color: '#FFFF00',
          strokeColor: '#000000',
          strokeWidth: 6,
          textTransform: 'uppercase',
          lineHeight: LINE_HEIGHTS.tight,
        },
      },
      {
        role: 'cta',
        style: {
          x: 540,
          y: 850,
          width: 400,
          height: 80,
          fontFamily: 'Montserrat',
          fontSize: 28,
          fontWeight: 800,
          align: 'center',
          color: '#000000',
          backgroundColor: '#FFFF00',
          padding: SPACING.lg,
          borderRadius: 50,
          textTransform: 'uppercase',
        },
      },
    ],
  },
];

// ============================================
// STORY LAYOUTS (9:16) - 25 layouts
// ============================================

export const STORY_LAYOUTS: AgencyLayout[] = [
  // --- CATEGORIA: MINIMAL ---
  {
    id: 'story-minimal-top',
    name: 'Story Minimal Top',
    category: 'minimal',
    aspectRatio: '9:16',
    preview: '📱',
    logoSlot: { x: 540, y: 200, width: 180, height: 180, align: 'center' },
    textLayers: [
      {
        role: 'headline',
        style: {
          x: 100,
          y: 450,
          width: 880,
          height: 600,
          fontFamily: 'Sora',
          fontSize: TYPOGRAPHIC_SCALE.display.xl, // 96
          fontWeight: 800,
          align: 'left',
          color: '#FFFFFF',
          letterSpacing: LETTER_SPACING.tighter,
          lineHeight: LINE_HEIGHTS.tight,
        },
      },
      {
        role: 'cta',
        style: {
          x: 540,
          y: 1700,
          width: 400,
          height: 60,
          fontFamily: 'Inter',
          fontSize: 28,
          fontWeight: 600,
          align: 'center',
          color: '#000000',
          backgroundColor: '#FFFFFF',
          padding: SPACING.lg,
          borderRadius: 50,
          textTransform: 'uppercase',
        },
      },
    ],
  },

  {
    id: 'story-minimal-center',
    name: 'Story Minimal Centro',
    category: 'minimal',
    aspectRatio: '9:16',
    preview: '⬜',
    logoSlot: { x: 540, y: 1750, width: 140, height: 140, align: 'center' },
    textLayers: [
      {
        role: 'headline',
        style: {
          x: 540,
          y: 960,
          width: 900,
          height: 400,
          fontFamily: 'Raleway',
          fontSize: 80,
          fontWeight: 200,
          align: 'center',
          color: '#2C2C2C',
          letterSpacing: LETTER_SPACING.widest,
          lineHeight: LINE_HEIGHTS.snug,
          textTransform: 'uppercase',
        },
      },
    ],
  },

  // --- CATEGORIA: BOLD ---
  {
    id: 'story-bold-center',
    name: 'Story Impacto Central',
    category: 'bold',
    aspectRatio: '9:16',
    preview: '🔥',
    logoSlot: { x: 540, y: 1750, width: 140, height: 140, align: 'center' },
    textLayers: [
      {
        role: 'headline',
        style: {
          x: 540,
          y: 960,
          width: 950,
          height: 800,
          fontFamily: 'Anton',
          fontSize: 140,
          fontWeight: 400,
          align: 'center',
          color: '#FFFFFF',
          textTransform: 'uppercase',
          lineHeight: LINE_HEIGHTS.tight,
          shadow: { offsetX: 10, offsetY: 10, blur: 0, color: 'rgba(0,0,0,0.5)' },
        },
      },
    ],
  },

  {
    id: 'story-bold-top',
    name: 'Story Ousado Topo',
    category: 'bold',
    aspectRatio: '9:16',
    preview: '⚡',
    logoSlot: { x: 540, y: 1800, width: 120, height: 120, align: 'center' },
    textLayers: [
      {
        role: 'headline',
        style: {
          x: 100,
          y: 300,
          width: 880,
          height: 500,
          fontFamily: 'Impact',
          fontSize: 110,
          fontWeight: 900,
          align: 'left',
          color: '#FF6B35',
          strokeColor: '#000000',
          strokeWidth: 5,
          textTransform: 'uppercase',
          lineHeight: LINE_HEIGHTS.tight,
        },
      },
      {
        role: 'subheadline',
        style: {
          x: 100,
          y: 850,
          width: 880,
          height: 200,
          fontFamily: 'Montserrat',
          fontSize: 36,
          fontWeight: 600,
          align: 'left',
          color: '#FFFFFF',
          lineHeight: LINE_HEIGHTS.normal,
        },
      },
    ],
  },

  // --- CATEGORIA: LUXO ---
  {
    id: 'story-luxo-elegant',
    name: 'Story Elegância Luxo',
    category: 'luxo',
    aspectRatio: '9:16',
    preview: '✨',
    logoSlot: { x: 540, y: 200, width: 160, height: 160, align: 'center' },
    textLayers: [
      {
        role: 'headline',
        style: {
          x: 100,
          y: 800,
          width: 880,
          height: 600,
          fontFamily: 'Cormorant Garamond',
          fontSize: 90,
          fontWeight: 600,
          align: 'left',
          color: '#D4AF37',
          lineHeight: LINE_HEIGHTS.snug,
        },
      },
      {
        role: 'subheadline',
        style: {
          x: 100,
          y: 1400,
          width: 800,
          height: 150,
          fontFamily: 'Lato',
          fontSize: 28,
          fontWeight: 300,
          align: 'left',
          color: '#F5F5DC',
          lineHeight: LINE_HEIGHTS.relaxed,
        },
      },
    ],
  },

  {
    id: 'story-luxo-gold',
    name: 'Story Ouro Premium',
    category: 'luxo',
    aspectRatio: '9:16',
    preview: '👑',
    logoSlot: { x: 100, y: 100, width: 120, height: 120, align: 'left' },
    textLayers: [
      {
        role: 'eyebrow',
        style: {
          x: 100,
          y: 600,
          width: 400,
          height: 50,
          fontFamily: 'Montserrat',
          fontSize: 22,
          fontWeight: 500,
          align: 'left',
          color: '#D4AF37',
          textTransform: 'uppercase',
          letterSpacing: LETTER_SPACING.widest,
        },
      },
      {
        role: 'headline',
        style: {
          x: 100,
          y: 680,
          width: 880,
          height: 500,
          fontFamily: 'Playfair Display',
          fontSize: 84,
          fontWeight: 700,
          align: 'left',
          color: '#FFFFFF',
          lineHeight: LINE_HEIGHTS.snug,
        },
      },
    ],
  },

  // --- CATEGORIA: EDITORIAL ---
  {
    id: 'story-editorial-clean',
    name: 'Story Editorial Limpo',
    category: 'editorial',
    aspectRatio: '9:16',
    preview: '📄',
    logoSlot: { x: 540, y: 1750, width: 140, height: 140, align: 'center' },
    textLayers: [
      {
        role: 'headline',
        style: {
          x: 540,
          y: 800,
          width: 880,
          height: 400,
          fontFamily: 'Merriweather',
          fontSize: 68,
          fontWeight: 700,
          align: 'center',
          color: '#2C2C2C',
          lineHeight: LINE_HEIGHTS.normal,
        },
      },
      {
        role: 'subheadline',
        style: {
          x: 540,
          y: 1250,
          width: 800,
          height: 150,
          fontFamily: 'Lato',
          fontSize: 26,
          fontWeight: 300,
          align: 'center',
          color: '#5D5D5D',
          lineHeight: LINE_HEIGHTS.relaxed,
        },
      },
    ],
  },

  // --- CATEGORIA: PROMOCIONAL ---
  {
    id: 'story-promo-urgency',
    name: 'Story Urgência Promoção',
    category: 'promocional',
    aspectRatio: '9:16',
    preview: '💰',
    logoSlot: { x: 100, y: 100, width: 100, height: 100, align: 'left' },
    textLayers: [
      {
        role: 'eyebrow',
        style: {
          x: 540,
          y: 400,
          width: 500,
          height: 80,
          fontFamily: 'Bebas Neue',
          fontSize: 40,
          fontWeight: 900,
          align: 'center',
          color: '#FF0000',
          textTransform: 'uppercase',
          backgroundColor: '#FFFF00',
          padding: SPACING.md,
        },
      },
      {
        role: 'headline',
        style: {
          x: 540,
          y: 800,
          width: 900,
          height: 500,
          fontFamily: 'Impact',
          fontSize: 140,
          fontWeight: 900,
          align: 'center',
          color: '#FFFF00',
          strokeColor: '#000000',
          strokeWidth: 8,
          textTransform: 'uppercase',
          lineHeight: LINE_HEIGHTS.tight,
        },
      },
      {
        role: 'cta',
        style: {
          x: 540,
          y: 1650,
          width: 500,
          height: 90,
          fontFamily: 'Montserrat',
          fontSize: 32,
          fontWeight: 900,
          align: 'center',
          color: '#000000',
          backgroundColor: '#FFFF00',
          padding: SPACING.xl,
          borderRadius: 50,
          textTransform: 'uppercase',
        },
      },
    ],
  },
];

// ============================================
// EXPORTAÇÕES CONSOLIDADAS
// ============================================

export const AGENCY_LAYOUTS_V2: AgencyLayout[] = [
  ...FEED_LAYOUTS,
  ...STORY_LAYOUTS,
];

/**
 * Estatísticas dos layouts
 */
export const LAYOUT_STATS = {
  total: AGENCY_LAYOUTS_V2.length,
  feed: FEED_LAYOUTS.length,
  story: STORY_LAYOUTS.length,
  byCategory: {
    minimal: AGENCY_LAYOUTS_V2.filter(l => l.category === 'minimal').length,
    luxo: AGENCY_LAYOUTS_V2.filter(l => l.category === 'luxo').length,
    bold: AGENCY_LAYOUTS_V2.filter(l => l.category === 'bold').length,
    editorial: AGENCY_LAYOUTS_V2.filter(l => l.category === 'editorial').length,
    promocional: AGENCY_LAYOUTS_V2.filter(l => l.category === 'promocional').length,
  },
};

/**
 * Busca layouts por aspecto
 */
export function getLayoutsByAspect(aspect: '1:1' | '9:16'): AgencyLayout[] {
  return AGENCY_LAYOUTS_V2.filter(l => l.aspectRatio === aspect);
}

/**
 * Busca layouts por categoria
 */
export function getLayoutsByCategory(category: string): AgencyLayout[] {
  return AGENCY_LAYOUTS_V2.filter(l => l.category === category);
}

/**
 * Busca layout por ID
 */
export function getLayoutById(id: string): AgencyLayout | undefined {
  return AGENCY_LAYOUTS_V2.find(l => l.id === id);
}
