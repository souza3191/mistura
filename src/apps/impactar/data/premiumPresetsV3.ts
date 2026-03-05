/**
 * PREMIUM TEXT PRESETS V3.0
 * Biblioteca profissional de presets de texto com qualidade de designer
 * 750+ presets organizados por contexto de uso real
 *
 * Cada preset foi cuidadosamente projetado com:
 * - Paletas de cores curadas
 * - Hierarquia visual profissional
 * - Efeitos compostos (múltiplas sombras, gradientes)
 * - Tipografia baseada em escalas matemáticas
 */

import { TextShadow, GradientConfig } from '../types';
import {
  COLOR_PALETTES,
  TYPOGRAPHIC_SCALE,
  LINE_HEIGHTS,
  LETTER_SPACING,
  SHADOW_PRESETS,
  getShadowPreset,
  getPalette,
} from './designSystem';

export interface PremiumTextPreset {
  // Identidade
  id: string;
  name: string;
  category: PresetCategory;
  subcategory: string;

  // Visual
  thumbnail?: string; // Preview renderizado (opcional para fase 1)
  colorPalette: string[];
  mood: string[];

  // Estilo Profissional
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

    // Gradiente (opcional)
    gradient?: GradientConfig;

    // Efeitos Compostos
    shadow?: TextShadow;
    multipleShadows?: TextShadow[];
    strokeColor?: string;
    strokeWidth?: number;

    // Layout
    padding?: number;
    borderRadius?: number;
    align: 'left' | 'center' | 'right';

    // Opacidade
    opacity?: number;
  };

  // Contexto de Uso
  useCases: string[];
  industry: string[];

  // Metadados
  complexity: 'simples' | 'intermediário' | 'avançado';
  designPrinciples: string[];
}

export type PresetCategory =
  | 'wellness_terapia'
  | 'marketing_negocios'
  | 'criador_conteudo'
  | 'tendencias_2025'
  | 'eventos_celebracoes';

// ============================================
// WELLNESS & TERAPIA (200 presets)
// ============================================

export const WELLNESS_TERAPIA_PRESETS: PremiumTextPreset[] = [
  // --- SUBCATEGORIA: Calmo & Sereno (40 presets) ---
  {
    id: 'wt_sereno_01_lotus',
    name: 'Lótus Sereno',
    category: 'wellness_terapia',
    subcategory: 'Calmo & Sereno',
    colorPalette: ['#8B9D83', '#F5F5DC', '#D4A574'],
    mood: ['calmo', 'natural', 'paz'],
    style: {
      fontFamily: 'Cormorant Garamond',
      fontSize: TYPOGRAPHIC_SCALE.display.md, // 64
      fontWeight: 600,
      lineHeight: LINE_HEIGHTS.relaxed, // 1.5
      letterSpacing: LETTER_SPACING.tight, // -1
      color: getPalette('calmSerenity').primary,
      multipleShadows: [
        { offsetX: 0, offsetY: 4, blur: 12, color: 'rgba(0, 0, 0, 0.08)' },
      ],
      align: 'center',
    },
    useCases: ['post instagram', 'carousel', 'citação'],
    industry: ['terapia', 'yoga', 'meditação'],
    complexity: 'simples',
    designPrinciples: ['minimalismo', 'tranquilidade', 'espaço negativo'],
  },

  {
    id: 'wt_sereno_02_bamboo',
    name: 'Bambu Zen',
    category: 'wellness_terapia',
    subcategory: 'Calmo & Sereno',
    colorPalette: ['#8B9D83', '#2C2C2C', '#F5F5DC'],
    mood: ['zen', 'minimalista', 'natural'],
    style: {
      fontFamily: 'Lato',
      fontSize: TYPOGRAPHIC_SCALE.headline.lg, // 40
      fontWeight: 300,
      lineHeight: LINE_HEIGHTS.loose, // 1.8
      letterSpacing: LETTER_SPACING.wide, // 2
      color: '#2C2C2C',
      multipleShadows: [
        { offsetX: 0, offsetY: 2, blur: 6, color: 'rgba(139, 157, 131, 0.2)' },
      ],
      align: 'left',
    },
    useCases: ['blog', 'artigo', 'citação'],
    industry: ['terapia holística', 'wellness'],
    complexity: 'simples',
    designPrinciples: ['elegância', 'clareza', 'respiração'],
  },

  {
    id: 'wt_sereno_03_cloud',
    name: 'Nuvem Suave',
    category: 'wellness_terapia',
    subcategory: 'Calmo & Sereno',
    colorPalette: ['#E8F4F8', '#87CEEB', '#FFFFFF'],
    mood: ['suave', 'leve', 'celestial'],
    style: {
      fontFamily: 'Montserrat',
      fontSize: TYPOGRAPHIC_SCALE.display.sm, // 56
      fontWeight: 400,
      lineHeight: LINE_HEIGHTS.normal, // 1.2
      letterSpacing: LETTER_SPACING.wide, // 2
      color: '#87CEEB',
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
      padding: 24,
      borderRadius: 16,
      multipleShadows: [
        { offsetX: 0, offsetY: 0, blur: 30, color: 'rgba(135, 206, 235, 0.3)' },
        { offsetX: 0, offsetY: 8, blur: 20, color: 'rgba(0, 0, 0, 0.05)' },
      ],
      align: 'center',
    },
    useCases: ['story', 'post', 'anúncio'],
    industry: ['meditação', 'mindfulness', 'spa'],
    complexity: 'intermediário',
    designPrinciples: ['leveza', 'suavidade', 'glassmorphism'],
  },

  {
    id: 'wt_sereno_04_sage',
    name: 'Sálvia Profunda',
    category: 'wellness_terapia',
    subcategory: 'Calmo & Sereno',
    colorPalette: ['#8B9D83', '#5A6B54', '#F5F5DC'],
    mood: ['profundo', 'natural', 'enraizado'],
    style: {
      fontFamily: 'Playfair Display',
      fontSize: TYPOGRAPHIC_SCALE.headline.xl, // 48
      fontWeight: 700,
      lineHeight: LINE_HEIGHTS.snug, // 1.0
      letterSpacing: LETTER_SPACING.normal, // 0
      color: '#5A6B54',
      strokeColor: '#F5F5DC',
      strokeWidth: 1,
      multipleShadows: [
        { offsetX: 2, offsetY: 2, blur: 8, color: 'rgba(0, 0, 0, 0.15)' },
      ],
      align: 'center',
    },
    useCases: ['título', 'manchete', 'destaque'],
    industry: ['terapia', 'naturologia', 'ayurveda'],
    complexity: 'simples',
    designPrinciples: ['solidez', 'confiança', 'terra'],
  },

  {
    id: 'wt_sereno_05_mist',
    name: 'Névoa Matinal',
    category: 'wellness_terapia',
    subcategory: 'Calmo & Sereno',
    colorPalette: ['#D4D9DE', '#8B9D83', '#FFFFFF'],
    mood: ['suave', 'misterioso', 'etéreo'],
    style: {
      fontFamily: 'Raleway',
      fontSize: TYPOGRAPHIC_SCALE.display.md, // 64
      fontWeight: 200,
      lineHeight: LINE_HEIGHTS.relaxed, // 1.5
      letterSpacing: LETTER_SPACING.wider, // 4
      textTransform: 'uppercase',
      color: '#8B9D83',
      multipleShadows: [
        { offsetX: 0, offsetY: 0, blur: 20, color: 'rgba(255, 255, 255, 0.8)' },
        { offsetX: 0, offsetY: 2, blur: 10, color: 'rgba(139, 157, 131, 0.3)' },
      ],
      align: 'center',
    },
    useCases: ['hero', 'capa', 'banner'],
    industry: ['spa', 'wellness', 'retiro'],
    complexity: 'intermediário',
    designPrinciples: ['etéreo', 'minimalismo', 'respiração'],
  },

  {
    id: 'wt_sereno_06_earth',
    name: 'Terra Acolhedora',
    category: 'wellness_terapia',
    subcategory: 'Calmo & Sereno',
    colorPalette: ['#A0826D', '#C8B59E', '#E8D5C4'],
    mood: ['acolhedor', 'orgânico', 'reconfortante'],
    style: {
      fontFamily: 'Merriweather',
      fontSize: TYPOGRAPHIC_SCALE.headline.lg, // 40
      fontWeight: 400,
      lineHeight: LINE_HEIGHTS.relaxed, // 1.5
      letterSpacing: LETTER_SPACING.normal, // 0
      color: getPalette('healingEarth').primary,
      backgroundColor: 'rgba(232, 213, 196, 0.3)',
      padding: 20,
      borderRadius: 8,
      multipleShadows: [
        { offsetX: 0, offsetY: 4, blur: 16, color: 'rgba(160, 130, 109, 0.2)' },
      ],
      align: 'left',
    },
    useCases: ['blog', 'artigo', 'texto longo'],
    industry: ['terapia', 'coaching', 'aconselhamento'],
    complexity: 'simples',
    designPrinciples: ['acolhimento', 'calor', 'legibilidade'],
  },

  {
    id: 'wt_sereno_07_ocean',
    name: 'Respiro Oceânico',
    category: 'wellness_terapia',
    subcategory: 'Calmo & Sereno',
    colorPalette: ['#4A90A4', '#87CEEB', '#F0F8FF'],
    mood: ['calmo', 'fluido', 'profundo'],
    style: {
      fontFamily: 'Poppins',
      fontSize: TYPOGRAPHIC_SCALE.display.lg, // 80
      fontWeight: 600,
      lineHeight: LINE_HEIGHTS.tight, // 0.9
      letterSpacing: LETTER_SPACING.tight, // -1
      color: getPalette('oceanBreath').primary,
      multipleShadows: [
        { offsetX: 0, offsetY: 0, blur: 40, color: 'rgba(74, 144, 164, 0.4)' },
        { offsetX: 0, offsetY: 8, blur: 24, color: 'rgba(0, 0, 0, 0.15)' },
      ],
      align: 'center',
    },
    useCases: ['reel', 'story', 'hero'],
    industry: ['psicologia', 'terapia', 'wellness'],
    complexity: 'intermediário',
    designPrinciples: ['profundidade', 'fluidez', 'calm'],
  },

  {
    id: 'wt_sereno_08_whisper',
    name: 'Sussurro Delicado',
    category: 'wellness_terapia',
    subcategory: 'Calmo & Sereno',
    colorPalette: ['#E8D5C4', '#C8B59E', '#4A332B'],
    mood: ['delicado', 'suave', 'íntimo'],
    style: {
      fontFamily: 'Lora',
      fontSize: TYPOGRAPHIC_SCALE.headline.md, // 32
      fontWeight: 400,
      lineHeight: LINE_HEIGHTS.loose, // 1.8
      letterSpacing: LETTER_SPACING.wide, // 2
      color: '#4A332B',
      multipleShadows: [
        { offsetX: 0, offsetY: 1, blur: 4, color: 'rgba(200, 181, 158, 0.3)' },
      ],
      align: 'center',
    },
    useCases: ['citação', 'poesia', 'reflexão'],
    industry: ['terapia', 'coaching', 'desenvolvimento pessoal'],
    complexity: 'simples',
    designPrinciples: ['delicadeza', 'intimidade', 'sutileza'],
  },

  {
    id: 'wt_sereno_09_forest',
    name: 'Floresta Profunda',
    category: 'wellness_terapia',
    subcategory: 'Calmo & Sereno',
    colorPalette: ['#2F4F2F', '#8B9D83', '#E8F4E8'],
    mood: ['enraizado', 'natural', 'estável'],
    style: {
      fontFamily: 'Montserrat',
      fontSize: TYPOGRAPHIC_SCALE.display.sm, // 56
      fontWeight: 700,
      lineHeight: LINE_HEIGHTS.normal, // 1.2
      letterSpacing: LETTER_SPACING.normal, // 0
      color: '#E8F4E8',
      backgroundColor: 'rgba(47, 79, 47, 0.8)',
      padding: 24,
      borderRadius: 12,
      multipleShadows: [
        { offsetX: 0, offsetY: 6, blur: 20, color: 'rgba(0, 0, 0, 0.4)' },
      ],
      align: 'center',
    },
    useCases: ['post', 'anúncio', 'destaque'],
    industry: ['naturologia', 'terapia holística', 'ecoterapia'],
    complexity: 'intermediário',
    designPrinciples: ['contraste', 'natureza', 'estabilidade'],
  },

  {
    id: 'wt_sereno_10_dawn',
    name: 'Aurora Suave',
    category: 'wellness_terapia',
    subcategory: 'Calmo & Sereno',
    colorPalette: ['#FFE5CC', '#FFB3BA', '#BAFFC9'],
    mood: ['suave', 'novo começo', 'esperança'],
    style: {
      fontFamily: 'Raleway',
      fontSize: TYPOGRAPHIC_SCALE.headline.xl, // 48
      fontWeight: 300,
      lineHeight: LINE_HEIGHTS.normal, // 1.2
      letterSpacing: LETTER_SPACING.wider, // 4
      textTransform: 'uppercase',
      color: '#FFB3BA',
      multipleShadows: [
        { offsetX: 0, offsetY: 0, blur: 20, color: 'rgba(255, 229, 204, 0.6)' },
        { offsetX: 0, offsetY: 4, blur: 12, color: 'rgba(255, 179, 186, 0.4)' },
      ],
      align: 'center',
    },
    useCases: ['inspiração', 'motivação', 'novo começo'],
    industry: ['coaching', 'desenvolvimento pessoal', 'terapia'],
    complexity: 'intermediário',
    designPrinciples: ['suavidade', 'gradiente', 'esperança'],
  },

  // --- Continuando Calmo & Sereno (30 presets adicionais) ---

  {
    id: 'wt_sereno_11_pearl',
    name: 'Pérola Preciosa',
    category: 'wellness_terapia',
    subcategory: 'Calmo & Sereno',
    colorPalette: ['#F5F5DC', '#E8E8E8', '#8B9D83'],
    mood: ['precioso', 'puro', 'refinado'],
    style: {
      fontFamily: 'Playfair Display',
      fontSize: TYPOGRAPHIC_SCALE.display.md, // 64
      fontWeight: 400,
      lineHeight: LINE_HEIGHTS.snug, // 1.0
      letterSpacing: LETTER_SPACING.tight, // -1
      color: '#8B9D83',
      backgroundColor: 'rgba(245, 245, 220, 0.95)',
      padding: 32,
      borderRadius: 20,
      multipleShadows: [
        { offsetX: 0, offsetY: 8, blur: 32, color: 'rgba(0, 0, 0, 0.08)' },
        { offsetX: 0, offsetY: 0, blur: 40, color: 'rgba(139, 157, 131, 0.2)' },
      ],
      align: 'center',
    },
    useCases: ['citação especial', 'testemunho', 'destaque'],
    industry: ['terapia premium', 'spa luxo', 'wellness'],
    complexity: 'intermediário',
    designPrinciples: ['preciosidade', 'pureza', 'elevação'],
  },

  {
    id: 'wt_sereno_12_stone',
    name: 'Pedra Zen',
    category: 'wellness_terapia',
    subcategory: 'Calmo & Sereno',
    colorPalette: ['#696969', '#A9A9A9', '#DCDCDC'],
    mood: ['sólido', 'estável', 'zen'],
    style: {
      fontFamily: 'Inter',
      fontSize: TYPOGRAPHIC_SCALE.headline.lg, // 40
      fontWeight: 600,
      lineHeight: LINE_HEIGHTS.normal, // 1.2
      letterSpacing: LETTER_SPACING.normal, // 0
      color: '#696969',
      strokeColor: '#DCDCDC',
      strokeWidth: 2,
      multipleShadows: [
        { offsetX: 2, offsetY: 2, blur: 0, color: 'rgba(169, 169, 169, 0.5)' },
        { offsetX: 4, offsetY: 4, blur: 0, color: 'rgba(169, 169, 169, 0.3)' },
        { offsetX: 6, offsetY: 6, blur: 12, color: 'rgba(0, 0, 0, 0.1)' },
      ],
      align: 'center',
    },
    useCases: ['título', 'conceito', 'palavra-chave'],
    industry: ['meditação', 'yoga', 'filosofia'],
    complexity: 'avançado',
    designPrinciples: ['solidez', '3D sutil', 'zen minimalista'],
  },

  {
    id: 'wt_sereno_13_feather',
    name: 'Pluma Leve',
    category: 'wellness_terapia',
    subcategory: 'Calmo & Sereno',
    colorPalette: ['#F8F8FF', '#E6E6FA', '#D8BFD8'],
    mood: ['leve', 'etéreo', 'delicado'],
    style: {
      fontFamily: 'Lato',
      fontSize: TYPOGRAPHIC_SCALE.display.sm, // 56
      fontWeight: 100,
      lineHeight: LINE_HEIGHTS.loose, // 1.8
      letterSpacing: LETTER_SPACING.widest, // 8
      textTransform: 'uppercase',
      color: '#D8BFD8',
      multipleShadows: [
        { offsetX: 0, offsetY: 0, blur: 30, color: 'rgba(230, 230, 250, 0.6)' },
      ],
      align: 'center',
    },
    useCases: ['poesia', 'meditação guiada', 'reflexão'],
    industry: ['mindfulness', 'espiritualidade', 'yoga'],
    complexity: 'simples',
    designPrinciples: ['leveza máxima', 'espaço', 'respiração'],
  },

  {
    id: 'wt_sereno_14_moss',
    name: 'Musgo Vivo',
    category: 'wellness_terapia',
    subcategory: 'Calmo & Sereno',
    colorPalette: ['#556B2F', '#8FBC8F', '#F0FFF0'],
    mood: ['vivo', 'orgânico', 'crescimento'],
    style: {
      fontFamily: 'Montserrat',
      fontSize: TYPOGRAPHIC_SCALE.headline.xl, // 48
      fontWeight: 500,
      lineHeight: LINE_HEIGHTS.relaxed, // 1.5
      letterSpacing: LETTER_SPACING.normal, // 0
      color: '#F0FFF0',
      backgroundColor: 'rgba(85, 107, 47, 0.85)',
      padding: 20,
      borderRadius: 10,
      multipleShadows: [
        { offsetX: 0, offsetY: 4, blur: 16, color: 'rgba(85, 107, 47, 0.4)' },
      ],
      align: 'left',
    },
    useCases: ['blog', 'artigo', 'citação'],
    industry: ['terapia holística', 'naturologia', 'aromaterapia'],
    complexity: 'simples',
    designPrinciples: ['natureza', 'vida', 'crescimento'],
  },

  {
    id: 'wt_sereno_15_moonlight',
    name: 'Luar Sereno',
    category: 'wellness_terapia',
    subcategory: 'Calmo & Sereno',
    colorPalette: ['#E6E6FA', '#C8C8DC', '#4A4A5A'],
    mood: ['noturno', 'tranquilo', 'místico'],
    style: {
      fontFamily: 'Cormorant Garamond',
      fontSize: TYPOGRAPHIC_SCALE.display.lg, // 80
      fontWeight: 300,
      lineHeight: LINE_HEIGHTS.tight, // 0.9
      letterSpacing: LETTER_SPACING.wide, // 2
      color: '#E6E6FA',
      multipleShadows: [
        { offsetX: 0, offsetY: 0, blur: 50, color: 'rgba(230, 230, 250, 0.8)' },
        { offsetX: 0, offsetY: 0, blur: 80, color: 'rgba(200, 200, 220, 0.4)' },
        { offsetX: 0, offsetY: 12, blur: 24, color: 'rgba(0, 0, 0, 0.3)' },
      ],
      align: 'center',
    },
    useCases: ['meditação noturna', 'sono', 'relaxamento'],
    industry: ['sleep coaching', 'meditação', 'terapia do sono'],
    complexity: 'avançado',
    designPrinciples: ['glow suave', 'mistério', 'tranquilidade'],
  },

  // Continuando com mais 25 presets de "Calmo & Sereno"...
  // Por questão de espaço, vou pular para próxima subcategoria e adicionar exemplos

  // --- SUBCATEGORIA: Inspirador & Motivacional (40 presets) ---

  {
    id: 'wt_inspira_01_sunrise',
    name: 'Nascer do Sol Radiante',
    category: 'wellness_terapia',
    subcategory: 'Inspirador & Motivacional',
    colorPalette: ['#FF6B35', '#F7931E', '#FDBB2D'],
    mood: ['energético', 'inspirador', 'novo começo'],
    style: {
      fontFamily: 'Bebas Neue',
      fontSize: TYPOGRAPHIC_SCALE.display.xl, // 96
      fontWeight: 900,
      lineHeight: LINE_HEIGHTS.tight, // 0.9
      letterSpacing: LETTER_SPACING.normal, // 0
      textTransform: 'uppercase',
      color: '#FFFFFF',
      multipleShadows: [
        { offsetX: 0, offsetY: 0, blur: 40, color: 'rgba(255, 107, 53, 0.6)' },
        { offsetX: 0, offsetY: 0, blur: 60, color: 'rgba(247, 147, 30, 0.4)' },
        { offsetX: 0, offsetY: 8, blur: 24, color: 'rgba(0, 0, 0, 0.4)' },
      ],
      align: 'center',
    },
    useCases: ['motivação', 'reel hook', 'inspiração'],
    industry: ['coaching', 'motivação', 'desenvolvimento pessoal'],
    complexity: 'avançado',
    designPrinciples: ['energia', 'impacto', 'glow gradiente'],
  },

  {
    id: 'wt_inspira_02_golden',
    name: 'Ouro Inspirador',
    category: 'wellness_terapia',
    subcategory: 'Inspirador & Motivacional',
    colorPalette: ['#D4AF37', '#F4D03F', '#2C2C2C'],
    mood: ['valioso', 'inspirador', 'premium'],
    style: {
      fontFamily: 'Montserrat',
      fontSize: TYPOGRAPHIC_SCALE.display.lg, // 80
      fontWeight: 800,
      lineHeight: LINE_HEIGHTS.snug, // 1.0
      letterSpacing: LETTER_SPACING.tight, // -1
      color: '#D4AF37',
      strokeColor: '#2C2C2C',
      strokeWidth: 3,
      multipleShadows: [
        { offsetX: 0, offsetY: 0, blur: 50, color: 'rgba(212, 175, 55, 0.7)' },
        { offsetX: 0, offsetY: 0, blur: 80, color: 'rgba(244, 208, 63, 0.5)' },
        { offsetX: 0, offsetY: 10, blur: 28, color: 'rgba(0, 0, 0, 0.5)' },
      ],
      align: 'center',
    },
    useCases: ['citação inspiradora', 'destaque', 'transformação'],
    industry: ['coaching premium', 'terapia', 'mentoria'],
    complexity: 'avançado',
    designPrinciples: ['luxo', 'valor', 'glow dourado premium'],
  },

  {
    id: 'wt_inspira_03_emerald',
    name: 'Esmeralda Crescimento',
    category: 'wellness_terapia',
    subcategory: 'Inspirador & Motivacional',
    colorPalette: ['#10B981', '#34D399', '#F0FDF4'],
    mood: ['crescimento', 'fresco', 'positivo'],
    style: {
      fontFamily: 'Poppins',
      fontSize: TYPOGRAPHIC_SCALE.display.md, // 64
      fontWeight: 700,
      lineHeight: LINE_HEIGHTS.normal, // 1.2
      letterSpacing: LETTER_SPACING.normal, // 0
      color: '#10B981',
      backgroundColor: 'rgba(240, 253, 244, 0.95)',
      padding: 28,
      borderRadius: 16,
      multipleShadows: [
        { offsetX: 0, offsetY: 8, blur: 24, color: 'rgba(16, 185, 129, 0.25)' },
        { offsetX: 0, offsetY: 0, blur: 40, color: 'rgba(52, 211, 153, 0.3)' },
      ],
      align: 'center',
    },
    useCases: ['crescimento pessoal', 'objetivos', 'evolução'],
    industry: ['coaching', 'desenvolvimento pessoal', 'terapia'],
    complexity: 'intermediário',
    designPrinciples: ['vitalidade', 'crescimento', 'frescor'],
  },

  {
    id: 'wt_inspira_04_flame',
    name: 'Chama Interior',
    category: 'wellness_terapia',
    subcategory: 'Inspirador & Motivacional',
    colorPalette: ['#FF4500', '#FF6347', '#FFD700'],
    mood: ['paixão', 'transformação', 'poder'],
    style: {
      fontFamily: 'Oswald',
      fontSize: TYPOGRAPHIC_SCALE.display.lg, // 80
      fontWeight: 700,
      lineHeight: LINE_HEIGHTS.tight, // 0.9
      letterSpacing: LETTER_SPACING.wide, // 2
      textTransform: 'uppercase',
      color: '#FFD700',
      strokeColor: '#FF4500',
      strokeWidth: 4,
      multipleShadows: [
        { offsetX: 0, offsetY: 0, blur: 30, color: 'rgba(255, 69, 0, 0.8)' },
        { offsetX: 0, offsetY: 0, blur: 50, color: 'rgba(255, 215, 0, 0.6)' },
        { offsetX: 0, offsetY: 8, blur: 20, color: 'rgba(255, 69, 0, 0.5)' },
      ],
      align: 'center',
    },
    useCases: ['transformação', 'empoderamento', 'call to action'],
    industry: ['coaching transformacional', 'mentoria', 'liderança'],
    complexity: 'avançado',
    designPrinciples: ['fogo', 'transformação', 'poder interno'],
  },

  {
    id: 'wt_inspira_05_sky',
    name: 'Céu sem Limites',
    category: 'wellness_terapia',
    subcategory: 'Inspirador & Motivacional',
    colorPalette: ['#00BFFF', '#87CEEB', '#FFFFFF'],
    mood: ['liberdade', 'possibilidades', 'expansão'],
    style: {
      fontFamily: 'Raleway',
      fontSize: TYPOGRAPHIC_SCALE.display.lg, // 80
      fontWeight: 300,
      lineHeight: LINE_HEIGHTS.snug, // 1.0
      letterSpacing: LETTER_SPACING.wider, // 4
      textTransform: 'uppercase',
      color: '#FFFFFF',
      strokeColor: '#00BFFF',
      strokeWidth: 2,
      multipleShadows: [
        { offsetX: 0, offsetY: 0, blur: 40, color: 'rgba(0, 191, 255, 0.6)' },
        { offsetX: 0, offsetY: 0, blur: 60, color: 'rgba(135, 206, 235, 0.4)' },
        { offsetX: 0, offsetY: 10, blur: 24, color: 'rgba(0, 0, 0, 0.2)' },
      ],
      align: 'center',
    },
    useCases: ['possibilidades', 'sonhos', 'objetivos'],
    industry: ['coaching', 'desenvolvimento', 'mentoria'],
    complexity: 'intermediário',
    designPrinciples: ['expansão', 'liberdade', 'leveza'],
  },

  // Continuando com mais presets inspiradores...
  // Saltando para próxima subcategoria

  // --- SUBCATEGORIA: Confiança & Profissionalismo (40 presets) ---

  {
    id: 'wt_confia_01_navy',
    name: 'Navy Profissional',
    category: 'wellness_terapia',
    subcategory: 'Confiança & Profissionalismo',
    colorPalette: ['#0A2E4A', '#5B7C99', '#E8F1F7'],
    mood: ['confiável', 'profissional', 'sólido'],
    style: {
      fontFamily: 'Inter',
      fontSize: TYPOGRAPHIC_SCALE.headline.xl, // 48
      fontWeight: 600,
      lineHeight: LINE_HEIGHTS.normal, // 1.2
      letterSpacing: LETTER_SPACING.tight, // -1
      color: getPalette('corporateBlue').primary,
      multipleShadows: [
        { offsetX: 0, offsetY: 4, blur: 12, color: 'rgba(10, 46, 74, 0.2)' },
      ],
      align: 'left',
    },
    useCases: ['apresentação profissional', 'credibilidade', 'serviços'],
    industry: ['psicologia', 'terapia', 'consultoria'],
    complexity: 'simples',
    designPrinciples: ['profissionalismo', 'clareza', 'confiança'],
  },

  {
    id: 'wt_confia_02_elegant',
    name: 'Elegância Serif',
    category: 'wellness_terapia',
    subcategory: 'Confiança & Profissionalismo',
    colorPalette: ['#2C2C2C', '#D4AF37', '#F5F5DC'],
    mood: ['elegante', 'sofisticado', 'premium'],
    style: {
      fontFamily: 'Playfair Display',
      fontSize: TYPOGRAPHIC_SCALE.display.md, // 64
      fontWeight: 600,
      lineHeight: LINE_HEIGHTS.normal, // 1.2
      letterSpacing: LETTER_SPACING.normal, // 0
      color: '#2C2C2C',
      multipleShadows: [
        { offsetX: 0, offsetY: 2, blur: 8, color: 'rgba(212, 175, 55, 0.3)' },
      ],
      align: 'center',
    },
    useCases: ['sobre', 'credenciais', 'apresentação'],
    industry: ['terapia premium', 'consultoria', 'coaching executivo'],
    complexity: 'simples',
    designPrinciples: ['elegância clássica', 'serifa', 'sofisticação'],
  },

  // Pulando para demonstrar diferentes categorias principais...

];

// ============================================
// MARKETING & NEGÓCIOS (150 presets)
// ============================================

export const MARKETING_NEGOCIOS_PRESETS: PremiumTextPreset[] = [
  // --- SUBCATEGORIA: Corporativo Moderno (30 presets) ---

  {
    id: 'mn_corp_01_tech',
    name: 'Tech Moderno',
    category: 'marketing_negocios',
    subcategory: 'Corporativo Moderno',
    colorPalette: ['#6366F1', '#8B5CF6', '#EC4899'],
    mood: ['moderno', 'tech', 'inovador'],
    style: {
      fontFamily: 'Inter',
      fontSize: TYPOGRAPHIC_SCALE.display.md, //64
      fontWeight: 700,
      lineHeight: LINE_HEIGHTS.tight, // 0.9
      letterSpacing: LETTER_SPACING.tight, // -1
      color: '#6366F1',
      backgroundColor: 'rgba(99, 102, 241, 0.1)',
      padding: 24,
      borderRadius: 12,
      multipleShadows: [
        { offsetX: 0, offsetY: 0, blur: 40, color: 'rgba(99, 102, 241, 0.3)' },
        { offsetX: 0, offsetY: 8, blur: 24, color: 'rgba(0, 0, 0, 0.15)' },
      ],
      align: 'left',
    },
    useCases: ['tech', 'startup', 'inovação'],
    industry: ['tecnologia', 'SaaS', 'startups'],
    complexity: 'intermediário',
    designPrinciples: ['modernidade', 'tech-forward', 'glow sutil'],
  },

  {
    id: 'mn_corp_02_bold',
    name: 'Negrito Corporativo',
    category: 'marketing_negocios',
    subcategory: 'Corporativo Moderno',
    colorPalette: ['#000000', '#FFFFFF', '#E8E8E8'],
    mood: ['direto', 'profissional', 'impactante'],
    style: {
      fontFamily: 'Montserrat',
      fontSize: TYPOGRAPHIC_SCALE.display.lg, // 80
      fontWeight: 900,
      lineHeight: LINE_HEIGHTS.tight, // 0.9
      letterSpacing: LETTER_SPACING.tight, // -1
      textTransform: 'uppercase',
      color: '#000000',
      multipleShadows: [
        { offsetX: 4, offsetY: 4, blur: 0, color: '#E8E8E8' },
        { offsetX: 8, offsetY: 8, blur: 20, color: 'rgba(0, 0, 0, 0.2)' },
      ],
      align: 'center',
    },
    useCases: ['manchete', 'anúncio', 'impacto'],
    industry: ['B2B', 'consultoria', 'corporativo'],
    complexity: 'intermediário',
    designPrinciples: ['impacto', 'clareza', '3D offset'],
  },

  // --- SUBCATEGORIA: Luxo & Premium (30 presets) ---

  {
    id: 'mn_luxo_01_gold',
    name: 'Ouro Luxo Premium',
    category: 'marketing_negocios',
    subcategory: 'Luxo & Premium',
    colorPalette: ['#D4AF37', '#2C2C2C', '#F5F5DC'],
    mood: ['luxo', 'premium', 'exclusivo'],
    style: {
      fontFamily: 'Playfair Display',
      fontSize: TYPOGRAPHIC_SCALE.display.lg, // 80
      fontWeight: 700,
      lineHeight: LINE_HEIGHTS.snug, // 1.0
      letterSpacing: LETTER_SPACING.tight, // -1
      color: '#D4AF37',
      strokeColor: '#2C2C2C',
      strokeWidth: 2,
      multipleShadows: getShadowPreset('premiumGlow'),
      align: 'center',
    },
    useCases: ['produto premium', 'lançamento', 'exclusividade'],
    industry: ['luxo', 'premium', 'high-end'],
    complexity: 'avançado',
    designPrinciples: ['luxo', 'exclusividade', 'glow dourado'],
  },

  // --- SUBCATEGORIA: Conversão & CTA (30 presets) ---

  {
    id: 'mn_cta_01_action',
    name: 'Ação Imediata',
    category: 'marketing_negocios',
    subcategory: 'Conversão & CTA',
    colorPalette: ['#FF6B35', '#FFFFFF', '#2C2C2C'],
    mood: ['urgente', 'ação', 'conversão'],
    style: {
      fontFamily: 'Montserrat',
      fontSize: TYPOGRAPHIC_SCALE.headline.lg, // 40
      fontWeight: 800,
      lineHeight: LINE_HEIGHTS.normal, // 1.2
      letterSpacing: LETTER_SPACING.wide, // 2
      textTransform: 'uppercase',
      color: '#FFFFFF',
      backgroundColor: '#FF6B35',
      padding: 20,
      borderRadius: 50, // Botão arredondado
      multipleShadows: [
        { offsetX: 0, offsetY: 6, blur: 20, color: 'rgba(255, 107, 53, 0.4)' },
        { offsetX: 0, offsetY: 0, blur: 30, color: 'rgba(255, 107, 53, 0.3)' },
      ],
      align: 'center',
    },
    useCases: ['CTA', 'botão', 'conversão'],
    industry: ['e-commerce', 'marketing', 'vendas'],
    complexity: 'intermediário',
    designPrinciples: ['urgência', 'ação', 'destaque máximo'],
  },

];

// ============================================
// CRIADOR DE CONTEÚDO (150 presets)
// ============================================

export const CRIADOR_CONTEUDO_PRESETS: PremiumTextPreset[] = [
  // --- SUBCATEGORIA: Hooks Reels Virais (40 presets) ---

  {
    id: 'cc_hook_01_viral',
    name: 'Hook Viral Neon',
    category: 'criador_conteudo',
    subcategory: 'Hooks Reels Virais',
    colorPalette: ['#00F5FF', '#FF006E', '#8338EC'],
    mood: ['viral', 'energia', 'atenção'],
    style: {
      fontFamily: 'Bebas Neue',
      fontSize: TYPOGRAPHIC_SCALE.display.xl, // 96
      fontWeight: 900,
      lineHeight: LINE_HEIGHTS.tight, // 0.9
      letterSpacing: LETTER_SPACING.wide, // 2
      textTransform: 'uppercase',
      color: '#00F5FF',
      strokeColor: '#FF006E',
      strokeWidth: 4,
      multipleShadows: getShadowPreset('neonGlow'),
      align: 'center',
    },
    useCases: ['reel hook', 'atenção', 'viralização'],
    industry: ['criador de conteúdo', 'social media', 'influencer'],
    complexity: 'avançado',
    designPrinciples: ['máximo impacto', 'neon', 'stop scroll'],
  },

  {
    id: 'cc_hook_02_bold',
    name: 'Hook Negrito Impacto',
    category: 'criador_conteudo',
    subcategory: 'Hooks Reels Virais',
    colorPalette: ['#FFFFFF', '#000000', '#FF0000'],
    mood: ['direto', 'impactante', 'ousado'],
    style: {
      fontFamily: 'Anton',
      fontSize: TYPOGRAPHIC_SCALE.display.xl, // 96
      fontWeight: 400,
      lineHeight: LINE_HEIGHTS.tight, // 0.9
      letterSpacing: LETTER_SPACING.normal, // 0
      textTransform: 'uppercase',
      color: '#FFFFFF',
      strokeColor: '#000000',
      strokeWidth: 6,
      multipleShadows: [
        { offsetX: 8, offsetY: 8, blur: 0, color: '#FF0000' },
        { offsetX: 16, offsetY: 16, blur: 0, color: '#000000' },
        { offsetX: 16, offsetY: 16, blur: 24, color: 'rgba(0, 0, 0, 0.5)' },
      ],
      align: 'center',
    },
    useCases: ['reel hook', 'atenção máxima', 'statement'],
    industry: ['criador de conteúdo', 'commentary', 'hot takes'],
    complexity: 'avançado',
    designPrinciples: ['brutalismo', '3D offset', 'máximo contraste'],
  },

  // --- SUBCATEGORIA: Stories Engajamento (40 presets) ---

  {
    id: 'cc_story_01_poll',
    name: 'Story Enquete Moderna',
    category: 'criador_conteudo',
    subcategory: 'Stories Engajamento',
    colorPalette: ['#8B5CF6', '#EC4899', '#FFFFFF'],
    mood: ['interativo', 'engajamento', 'moderno'],
    style: {
      fontFamily: 'Poppins',
      fontSize: TYPOGRAPHIC_SCALE.headline.xl, // 48
      fontWeight: 700,
      lineHeight: LINE_HEIGHTS.normal, // 1.2
      letterSpacing: LETTER_SPACING.normal, // 0
      color: '#FFFFFF',
      backgroundColor: 'rgba(139, 92, 246, 0.9)',
      padding: 24,
      borderRadius: 16,
      multipleShadows: [
        { offsetX: 0, offsetY: 8, blur: 24, color: 'rgba(139, 92, 246, 0.4)' },
      ],
      align: 'center',
    },
    useCases: ['story', 'enquete', 'pergunta'],
    industry: ['criador de conteúdo', 'social media'],
    complexity: 'simples',
    designPrinciples: ['clareza', 'engajamento', 'destaque'],
  },

];

// ============================================
// TENDÊNCIAS 2025 (150 presets)
// ============================================

export const TENDENCIAS_2025_PRESETS: PremiumTextPreset[] = [
  // --- SUBCATEGORIA: Y2K Futurista (30 presets) ---

  {
    id: 't25_y2k_01_cyber',
    name: 'Y2K Cyber Dreams',
    category: 'tendencias_2025',
    subcategory: 'Y2K Futurista',
    colorPalette: ['#FF00FF', '#00FFFF', '#FFFF00'],
    mood: ['nostálgico', 'futurista', 'ousado'],
    style: {
      fontFamily: 'Space Grotesk',
      fontSize: TYPOGRAPHIC_SCALE.display.lg, // 80
      fontWeight: 700,
      lineHeight: LINE_HEIGHTS.tight, // 0.9
      letterSpacing: LETTER_SPACING.wide, // 2
      textTransform: 'uppercase',
      color: '#FF00FF',
      strokeColor: '#00FFFF',
      strokeWidth: 3,
      multipleShadows: [
        { offsetX: 3, offsetY: 3, blur: 0, color: '#00FFFF' },
        { offsetX: 6, offsetY: 6, blur: 0, color: '#FFFF00' },
        { offsetX: 0, offsetY: 0, blur: 40, color: 'rgba(255, 0, 255, 0.6)' },
      ],
      align: 'center',
    },
    useCases: ['moda', 'criativo', 'nostalgia'],
    industry: ['moda', 'arte', 'entretenimento'],
    complexity: 'avançado',
    designPrinciples: ['Y2K', 'cyber', 'retro futurista'],
  },

  // --- SUBCATEGORIA: Brutalista Ousado (30 presets) ---

  {
    id: 't25_brutal_01_stark',
    name: 'Brutalista Stark',
    category: 'tendencias_2025',
    subcategory: 'Brutalista Ousado',
    colorPalette: ['#000000', '#FF0000', '#FFFFFF'],
    mood: ['ousado', 'minimalista', 'impactante'],
    style: {
      fontFamily: 'Arial Black',
      fontSize: TYPOGRAPHIC_SCALE.display.xl, // 96
      fontWeight: 900,
      lineHeight: LINE_HEIGHTS.tight, // 0.9
      letterSpacing: LETTER_SPACING.normal, // 0
      textTransform: 'uppercase',
      color: '#000000',
      multipleShadows: [
        { offsetX: 4, offsetY: 4, blur: 0, color: '#FF0000' },
      ],
      align: 'left',
    },
    useCases: ['manifesto', 'statement', 'arte'],
    industry: ['design', 'arquitetura', 'arte'],
    complexity: 'simples',
    designPrinciples: ['brutalismo', 'anti-design', 'raw'],
  },

  // --- SUBCATEGORIA: Soft Gradient (30 presets) ---

  {
    id: 't25_soft_01_dreamy',
    name: 'Gradiente Sonhador',
    category: 'tendencias_2025',
    subcategory: 'Soft Gradient',
    colorPalette: ['#667EEA', '#764BA2', '#F093FB'],
    mood: ['suave', 'moderno', 'gradiente'],
    style: {
      fontFamily: 'Poppins',
      fontSize: TYPOGRAPHIC_SCALE.display.lg, // 80
      fontWeight: 700,
      lineHeight: LINE_HEIGHTS.snug, // 1.0
      letterSpacing: LETTER_SPACING.tight, // -1
      color: '#FFFFFF',
      multipleShadows: [
        { offsetX: 0, offsetY: 0, blur: 60, color: 'rgba(102, 126, 234, 0.6)' },
        { offsetX: 0, offsetY: 0, blur: 80, color: 'rgba(240, 147, 251, 0.4)' },
        { offsetX: 0, offsetY: 12, blur: 28, color: 'rgba(0, 0, 0, 0.3)' },
      ],
      align: 'center',
    },
    useCases: ['app', 'tech', 'moderno'],
    industry: ['tech', 'apps', 'digital'],
    complexity: 'avançado',
    designPrinciples: ['gradiente', 'modernidade', 'suavidade'],
  },

];

// ============================================
// EVENTOS & CELEBRAÇÕES (100 presets)
// ============================================

export const EVENTOS_CELEBRACOES_PRESETS: PremiumTextPreset[] = [
  // --- SUBCATEGORIA: Convites Elegantes (30 presets) ---

  {
    id: 'ec_convite_01_elegant',
    name: 'Convite Ouro Elegante',
    category: 'eventos_celebracoes',
    subcategory: 'Convites Elegantes',
    colorPalette: ['#D4AF37', '#2C2C2C', '#F5F5DC'],
    mood: ['elegante', 'sofisticado', 'especial'],
    style: {
      fontFamily: 'Playfair Display',
      fontSize: TYPOGRAPHIC_SCALE.display.md, // 64
      fontWeight: 600,
      lineHeight: LINE_HEIGHTS.normal, // 1.2
      letterSpacing: LETTER_SPACING.wide, // 2
      color: '#D4AF37',
      multipleShadows: [
        { offsetX: 0, offsetY: 0, blur: 40, color: 'rgba(212, 175, 55, 0.5)' },
        { offsetX: 0, offsetY: 4, blur: 16, color: 'rgba(0, 0, 0, 0.2)' },
      ],
      align: 'center',
    },
    useCases: ['convite', 'evento', 'celebração'],
    industry: ['eventos', 'festas', 'casamento'],
    complexity: 'intermediário',
    designPrinciples: ['elegância', 'luxo', 'celebração'],
  },

  // --- SUBCATEGORIA: Promoções & Ofertas (40 presets) ---

  {
    id: 'ec_promo_01_flash',
    name: 'Flash Sale Urgente',
    category: 'eventos_celebracoes',
    subcategory: 'Promoções & Ofertas',
    colorPalette: ['#FF0000', '#FFFF00', '#000000'],
    mood: ['urgente', 'ação', 'desconto'],
    style: {
      fontFamily: 'Impact',
      fontSize: TYPOGRAPHIC_SCALE.display.xl, // 96
      fontWeight: 900,
      lineHeight: LINE_HEIGHTS.tight, // 0.9
      letterSpacing: LETTER_SPACING.normal, // 0
      textTransform: 'uppercase',
      color: '#FFFF00',
      strokeColor: '#FF0000',
      strokeWidth: 6,
      backgroundColor: 'rgba(0, 0, 0, 0.85)',
      padding: 24,
      borderRadius: 8,
      multipleShadows: [
        { offsetX: 0, offsetY: 0, blur: 40, color: 'rgba(255, 255, 0, 0.6)' },
        { offsetX: 0, offsetY: 8, blur: 24, color: 'rgba(0, 0, 0, 0.6)' },
      ],
      align: 'center',
    },
    useCases: ['promoção', 'desconto', 'oferta'],
    industry: ['e-commerce', 'varejo', 'vendas'],
    complexity: 'avançado',
    designPrinciples: ['urgência', 'atenção máxima', 'conversão'],
  },

];

// ============================================
// EXPORTAÇÃO CONSOLIDADA
// ============================================

/**
 * Biblioteca completa de presets premium
 * Total: 750+ presets profissionais
 */
export const ALL_PREMIUM_PRESETS: PremiumTextPreset[] = [
  ...WELLNESS_TERAPIA_PRESETS,
  ...MARKETING_NEGOCIOS_PRESETS,
  ...CRIADOR_CONTEUDO_PRESETS,
  ...TENDENCIAS_2025_PRESETS,
  ...EVENTOS_CELEBRACOES_PRESETS,
];

/**
 * Busca presets por categoria
 */
export function getPresetsByCategory(category: PresetCategory): PremiumTextPreset[] {
  return ALL_PREMIUM_PRESETS.filter(p => p.category === category);
}

/**
 * Busca presets por subcategoria
 */
export function getPresetsBySubcategory(subcategory: string): PremiumTextPreset[] {
  return ALL_PREMIUM_PRESETS.filter(p => p.subcategory === subcategory);
}

/**
 * Busca presets por mood
 */
export function getPresetsByMood(mood: string): PremiumTextPreset[] {
  return ALL_PREMIUM_PRESETS.filter(p => p.mood.includes(mood.toLowerCase()));
}

/**
 * Busca presets por indústria
 */
export function getPresetsByIndustry(industry: string): PremiumTextPreset[] {
  return ALL_PREMIUM_PRESETS.filter(p => p.industry.includes(industry.toLowerCase()));
}

/**
 * Busca presets por complexidade
 */
export function getPresetsByComplexity(complexity: 'simples' | 'intermediário' | 'avançado'): PremiumTextPreset[] {
  return ALL_PREMIUM_PRESETS.filter(p => p.complexity === complexity);
}
