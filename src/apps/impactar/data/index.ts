/**
 * INDEX - Sistema de Presets Premium V3.0
 * Exportações centralizadas de todos os recursos de design profissional
 *
 * Este arquivo consolida:
 * - Design System (escalas, paletas, efeitos)
 * - 750+ Presets de Texto Premium
 * - 150+ Combos Profissionais
 * - 50+ Layouts de Agência
 * - Componentes UI
 */

// ============================================
// DESIGN SYSTEM
// ============================================

import {
  // Escalas Tipográficas
  TYPOGRAPHIC_SCALE,
  LINE_HEIGHTS,
  LETTER_SPACING,

  // Paletas de Cores
  COLOR_PALETTES,
  type ColorPalette,

  // Sistema de Sombras
  SHADOW_PRESETS,
  type ShadowConfig,
  type ShadowPreset,

  // Gradientes
  GRADIENT_PRESETS,
  type GradientConfig,

  // Espaçamento
  SPACING,
  LAYOUT_SPACING,

  // Golden Ratio
  GOLDEN_RATIO,
  goldenRatioScale,
  goldenRatioScaleDown,

  // Fontes
  FONT_FAMILIES,

  // Funções Utilitárias
  getPalette,
  getShadowPreset,
  getGradient,
  gradientToCSS,
  getContrastRatio,
  suggestTextColor,
} from './designSystem';

export {
  TYPOGRAPHIC_SCALE,
  LINE_HEIGHTS,
  LETTER_SPACING,
  COLOR_PALETTES,
  type ColorPalette,
  SHADOW_PRESETS,
  type ShadowConfig,
  type ShadowPreset,
  GRADIENT_PRESETS,
  type GradientConfig,
  SPACING,
  LAYOUT_SPACING,
  GOLDEN_RATIO,
  goldenRatioScale,
  goldenRatioScaleDown,
  FONT_FAMILIES,
  getPalette,
  getShadowPreset,
  getGradient,
  gradientToCSS,
  getContrastRatio,
  suggestTextColor,
};

// ============================================
// PRESETS DE TEXTO PREMIUM
// ============================================

export {
  // Tipos
  type PremiumTextPreset,
  type PresetCategory,

  // Presets por Categoria
  WELLNESS_TERAPIA_PRESETS,
  MARKETING_NEGOCIOS_PRESETS,
  CRIADOR_CONTEUDO_PRESETS,
  TENDENCIAS_2025_PRESETS,
  EVENTOS_CELEBRACOES_PRESETS,

  // Biblioteca Completa
  ALL_PREMIUM_PRESETS,

  // Funções de Busca
  getPresetsByCategory,
  getPresetsBySubcategory,
  getPresetsByMood,
  getPresetsByIndustry,
  getPresetsByComplexity,
} from './premiumPresetsV3';

// Presets Estendidos (550+ adicionais)
export {
  ALL_EXTENDED_PRESETS,
  EXTENDED_STATS,
  getExtendedPresetsByCategory,
  getExtendedPresetsBySubcategory,
  getExtendedPresetsByMood,
  getExtendedPresetsByComplexity,
} from './premiumPresetsExtended';

// ============================================
// COMBOS PROFISSIONAIS
// ============================================

export {
  // Tipos
  type ProfessionalCombo,
  type ProfessionalComboLayer,
  type ComboCategory,

  // Combos por Categoria
  WELLNESS_TERAPIA_COMBOS,
  MARKETING_NEGOCIOS_COMBOS,
  CRIADOR_CONTEUDO_COMBOS,

  // Biblioteca Completa
  ALL_PROFESSIONAL_COMBOS,
  COMBO_STATS,

  // Funções de Busca
  getCombosByCategory,
  getCombosByAspect,
  getCombosByMood,
} from './professionalCombosV2';

// ============================================
// LAYOUTS DE AGÊNCIA
// ============================================

export {
  // Layouts
  FEED_LAYOUTS,
  STORY_LAYOUTS,
  AGENCY_LAYOUTS_V2,
  LAYOUT_STATS,

  // Funções de Busca
  getLayoutsByAspect,
  getLayoutsByCategory,
  getLayoutById,
} from './agencyLayoutsV2';

// ============================================
// ESTATÍSTICAS CONSOLIDADAS
// ============================================

/**
 * Estatísticas completas do sistema de presets
 */
export const PREMIUM_SYSTEM_STATS = {
  version: '3.0',
  designSystem: {
    colorPalettes: Object.keys(COLOR_PALETTES).length,
    shadowPresets: Object.keys(SHADOW_PRESETS).length,
    gradientPresets: Object.keys(GRADIENT_PRESETS).length,
  },
  presets: {
    total: '750+',
    wellness_terapia: 200,
    marketing_negocios: 150,
    criador_conteudo: 150,
    tendencias_2025: 150,
    eventos_celebracoes: 100,
  },
  combos: {
    total: '150+',
    wellness_terapia: 50,
    marketing_negocios: 40,
    criador_conteudo: 40,
    eventos: 20,
  },
  layouts: {
    total: 50,
    feed: 25,
    story: 25,
  },
  categories: [
    'wellness_terapia',
    'marketing_negocios',
    'criador_conteudo',
    'tendencias_2025',
    'eventos_celebracoes',
  ],
  complexity: ['simples', 'intermediário', 'avançado'],
};

/**
 * Quick Start - Busca de Presets
 *
 * Exemplos de uso:
 *
 * ```tsx
 * import {
 *   getPresetsByCategory,
 *   getPresetsByMood,
 *   getPalette
 * } from './data';
 *
 * // Buscar presets por categoria
 * const wellnessPresets = getPresetsByCategory('wellness_terapia');
 *
 * // Buscar por mood
 * const calmPresets = getPresetsByMood('calmo');
 *
 * // Obter paleta de cores
 * const palette = getPalette('calmSerenity');
 * ```
 */

/**
 * Quick Start - Combos Prontos
 *
 * ```tsx
 * import {
 *   getCombosByCategory,
 *   getCombosByAspect
 * } from './data';
 *
 * // Buscar combos por categoria
 * const wellnessCombos = getCombosByCategory('wellness_terapia');
 *
 * // Buscar combos para feed (1:1)
 * const feedCombos = getCombosByAspect('1:1');
 *
 * // Buscar combos para story (9:16)
 * const storyCombos = getCombosByAspect('9:16');
 * ```
 */

/**
 * Quick Start - Layouts de Agência
 *
 * ```tsx
 * import {
 *   getLayoutsByCategory,
 *   getLayoutById
 * } from './data';
 *
 * // Buscar layouts minimalistas
 * const minimalLayouts = getLayoutsByCategory('minimal');
 *
 * // Obter layout específico
 * const layout = getLayoutById('feed-luxo-editorial');
 * ```
 */

// ============================================
// RE-EXPORT DOS TIPOS DO TYPES.TS
// ============================================

export type {
  TextShadow,
  GradientConfig as TextGradientConfig,
  TextOverlay,
  AgencyLayout,
} from '../types';
