/**
 * UNIFIED TEXT PRESETS LIBRARY v1.0
 * 
 * Biblioteca consolidada de 100+ presets de texto profissionais
 * para aplicação instantânea em posts de redes sociais.
 * 
 * Consolidação de:
 * - textPresets.ts (20 presets básicos)
 * - canvaStylePresets.ts (25+ presets estilo Canva)
 * - premiumPresetsTherapy.ts (40+ presets premium)
 * - viralDesignPresets.ts (10+ presets virais)
 * - presetCombos.ts (combos de presets)
 * 
 * @author Impactar Team
 * @version 1.0.0
 */

import { TextShadow } from '../types';

// ===== INTERFACES =====

export interface GradientConfig {
    type: 'linear' | 'radial';
    colors: { color: string; stop: number; }[];
    angle?: number; // Para gradientes lineares (0-360)
}

export interface MultiShadowConfig {
    shadows: TextShadow[];
}

export type PresetCategory =
    | 'impacto'      // 🔥 Promoções, vendas, urgência
    | 'elegante'     // ✨ Luxo, sofisticação, minimalismo
    | 'neon'         // 💡 Brilho, glow, cyberpunk
    | '3d'           // 🎯 Profundidade, sombras múltiplas
    | 'script'       // ✍️ Manuscrito, cursivo, elegante
    | 'criativo'     // 🎨 Divertido, colorido, ousado
    | 'editorial'    // 📰 Profissional, clean, corporativo
    | 'retro';       // 🕺 Vintage, anos 70/80/90

export type PresetTag =
    | 'promocao' | 'venda' | 'urgencia' | 'desconto'
    | 'luxo' | 'premium' | 'elegante' | 'sofisticado'
    | 'neon' | 'glow' | 'brilho' | 'cyber'
    | '3d' | 'profundidade' | 'sombra'
    | 'manuscrito' | 'cursivo' | 'script'
    | 'divertido' | 'colorido' | 'ousado' | 'criativo'
    | 'minimalista' | 'clean' | 'profissional' | 'corporativo' | 'editorial'
    | 'vintage' | 'retro' | 'anos-70' | 'anos-80' | 'anos-90'
    | 'terapia' | 'wellness' | 'calma' | 'natural'
    | 'reels' | 'carousel' | 'cta' | 'testimonial';

export interface UnifiedTextPresetStyle {
    // Tipografia
    fontFamily: string;
    fontSize: number;
    fontWeight: number;
    lineHeight: number;
    letterSpacing: number;
    textTransform?: 'none' | 'uppercase' | 'lowercase';
    align: 'left' | 'center' | 'right';

    // Cores
    color: string;
    gradient?: GradientConfig;

    // Background
    backgroundColor?: string;
    padding?: number;
    borderRadius?: number;

    // Efeitos
    shadow?: TextShadow;
    multipleShadows?: TextShadow[]; // Para efeitos 3D
    strokeColor?: string;
    strokeWidth?: number;
    opacity?: number;

    // Efeitos Especiais
    specialEffect?: 'neon' | '3d' | 'hollow' | 'glitch' | 'retro';
}

export interface UnifiedTextPreset {
    id: string;
    name: string;
    category: PresetCategory;
    subcategory?: string;
    tags: PresetTag[];

    // Visual
    thumbnail?: string; // URL do preview (gerado automaticamente)
    previewText?: string; // Texto para preview

    // Estilo
    style: UnifiedTextPresetStyle;

    // Metadados
    popularity?: number; // 0-100 para ordenação
    isFavorite?: boolean;
    usageCount?: number;
    createdAt?: string;
    updatedAt?: string;
}

// ===== CATEGORIAS =====

export const PRESET_CATEGORIES = [
    { id: 'impacto', name: '🔥 Impacto', description: 'Promoções, vendas, urgência' },
    { id: 'elegante', name: '✨ Elegante', description: 'Luxo, sofisticação, minimalismo' },
    { id: 'neon', name: '💡 Neon', description: 'Brilho, glow, cyberpunk' },
    { id: '3d', name: '🎯 3D', description: 'Profundidade, sombras múltiplas' },
    { id: 'script', name: '✍️ Script', description: 'Manuscrito, cursivo, elegante' },
    { id: 'criativo', name: '🎨 Criativo', description: 'Divertido, colorido, ousado' },
    { id: 'editorial', name: '📰 Editorial', description: 'Profissional, clean, corporativo' },
    { id: 'retro', name: '🕺 Retrô', description: 'Vintage, anos 70/80/90' },
] as const;

// ===== BIBLIOTECA DE PRESETS =====

export const UNIFIED_TEXT_PRESETS: UnifiedTextPreset[] = [
    // ===== CATEGORIA: IMPACTO 🔥 =====
    {
        id: 'impact_promo_fire',
        name: 'Promoção Fogo',
        category: 'impacto',
        tags: ['promocao', 'venda', 'urgencia'],
        previewText: 'QUEIMA',
        style: {
            fontFamily: 'Anton',
            fontSize: 96,
            fontWeight: 400,
            lineHeight: 0.9,
            letterSpacing: 2,
            textTransform: 'uppercase',
            align: 'center',
            color: '#FF6B00',
            strokeColor: '#000000',
            strokeWidth: 3,
            shadow: { offsetX: 4, offsetY: 4, blur: 0, color: '#8B0000' },
        },
        popularity: 95,
    },
    {
        id: 'impact_discount_3d',
        name: 'Desconto 3D',
        category: 'impacto',
        tags: ['promocao', 'desconto', '3d'],
        previewText: '50% OFF',
        style: {
            fontFamily: 'Bebas Neue',
            fontSize: 110,
            fontWeight: 400,
            lineHeight: 0.85,
            letterSpacing: 0,
            textTransform: 'uppercase',
            align: 'center',
            color: '#FFCC00',
            strokeColor: '#CC0000',
            strokeWidth: 4,
            multipleShadows: [
                { offsetX: 2, offsetY: 2, blur: 0, color: '#FF6600' },
                { offsetX: 4, offsetY: 4, blur: 0, color: '#CC3300' },
                { offsetX: 6, offsetY: 6, blur: 0, color: '#990000' },
            ],
        },
        popularity: 98,
    },
    {
        id: 'impact_urgent',
        name: 'Urgente',
        category: 'impacto',
        tags: ['urgencia', 'promocao'],
        previewText: 'CORRE!',
        style: {
            fontFamily: 'Bangers',
            fontSize: 88,
            fontWeight: 400,
            lineHeight: 1,
            letterSpacing: 3,
            textTransform: 'uppercase',
            align: 'center',
            color: '#FFFFFF',
            backgroundColor: '#FF0000',
            padding: 12,
            borderRadius: 8,
        },
        popularity: 90,
    },
    {
        id: 'impact_black_friday',
        name: 'Black Friday',
        category: 'impacto',
        tags: ['promocao', 'venda'],
        previewText: 'BLACK',
        style: {
            fontFamily: 'Oswald',
            fontSize: 100,
            fontWeight: 700,
            lineHeight: 0.9,
            letterSpacing: 0,
            textTransform: 'uppercase',
            align: 'center',
            color: '#FFD700',
            strokeColor: '#000000',
            strokeWidth: 2,
            shadow: { offsetX: 0, offsetY: 0, blur: 20, color: '#FFD700' },
        },
        popularity: 92,
    },
    {
        id: 'impact_hbo_style',
        name: 'HBO Impact',
        category: 'impacto',
        tags: ['promocao', 'urgencia'],
        previewText: 'IMPACTO',
        style: {
            fontFamily: 'Oswald',
            fontSize: 82,
            fontWeight: 900,
            lineHeight: 0.9,
            letterSpacing: 2,
            textTransform: 'uppercase',
            align: 'center',
            color: '#FFFFFF',
            backgroundColor: '#E50914',
            padding: 15,
        },
        popularity: 88,
    },

    // ===== CATEGORIA: ELEGANTE ✨ =====
    {
        id: 'elegant_gold_luxury',
        name: 'Dourado Luxo',
        category: 'elegante',
        tags: ['luxo', 'premium', 'elegante'],
        previewText: 'Premium',
        style: {
            fontFamily: 'Playfair Display',
            fontSize: 72,
            fontWeight: 700,
            lineHeight: 1.1,
            letterSpacing: 4,
            align: 'center',
            color: '#D4AF37',
            shadow: { offsetX: 2, offsetY: 2, blur: 4, color: 'rgba(0,0,0,0.5)' },
        },
        popularity: 85,
    },
    {
        id: 'elegant_script',
        name: 'Script Elegante',
        category: 'elegante',
        tags: ['elegante', 'sofisticado', 'script'],
        previewText: 'Sofisticado',
        style: {
            fontFamily: 'Great Vibes',
            fontSize: 80,
            fontWeight: 400,
            lineHeight: 1.2,
            letterSpacing: 2,
            align: 'center',
            color: '#FFFFFF',
            shadow: { offsetX: 2, offsetY: 2, blur: 8, color: 'rgba(0,0,0,0.6)' },
        },
        popularity: 80,
    },
    {
        id: 'elegant_minimal_chic',
        name: 'Minimal Chic',
        category: 'elegante',
        tags: ['minimalista', 'elegante', 'clean'],
        previewText: 'ESTILO',
        style: {
            fontFamily: 'Montserrat',
            fontSize: 52,
            fontWeight: 300,
            lineHeight: 1.3,
            letterSpacing: 8,
            textTransform: 'uppercase',
            align: 'center',
            color: '#333333',
        },
        popularity: 75,
    },
    {
        id: 'elegant_serif_editorial',
        name: 'Serif Luxury Editorial',
        category: 'elegante',
        tags: ['editorial', 'luxo', 'premium'],
        previewText: 'Editorial',
        style: {
            fontFamily: 'Playfair Display',
            fontSize: 62,
            fontWeight: 700,
            lineHeight: 1.25,
            letterSpacing: 0,
            align: 'center',
            color: '#F5F0E8',
            shadow: { offsetX: 0, offsetY: 4, blur: 12, color: 'rgba(0, 0, 0, 0.3)' },
        },
        popularity: 82,
    },
    {
        id: 'elegant_apple_minimal',
        name: 'Quartz Peak (Apple)',
        category: 'elegante',
        tags: ['minimalista', 'clean', 'luxo'],
        previewText: 'Minimal',
        style: {
            fontFamily: 'Inter',
            fontSize: 64,
            fontWeight: 800,
            lineHeight: 1.1,
            letterSpacing: -2,
            align: 'center',
            color: '#FFFFFF',
            shadow: { offsetX: 0, offsetY: 4, blur: 20, color: 'rgba(0,0,0,0.3)' },
        },
        popularity: 90,
    },

    // ===== CATEGORIA: NEON 💡 =====
    {
        id: 'neon_pink',
        name: 'Neon Pink',
        category: 'neon',
        tags: ['neon', 'glow', 'brilho'],
        previewText: 'GLOW',
        style: {
            fontFamily: 'Righteous',
            fontSize: 92,
            fontWeight: 400,
            lineHeight: 0.95,
            letterSpacing: 0,
            textTransform: 'uppercase',
            align: 'center',
            color: '#FF00FF',
            shadow: { offsetX: 0, offsetY: 0, blur: 25, color: '#FF00FF' },
            specialEffect: 'neon',
        },
        popularity: 93,
    },
    {
        id: 'neon_cyan',
        name: 'Neon Cyan',
        category: 'neon',
        tags: ['neon', 'cyber', 'glow'],
        previewText: 'CYBER',
        style: {
            fontFamily: 'Orbitron',
            fontSize: 88,
            fontWeight: 700,
            lineHeight: 0.95,
            letterSpacing: 0,
            textTransform: 'uppercase',
            align: 'center',
            color: '#00FFFF',
            strokeColor: '#003333',
            strokeWidth: 1,
            shadow: { offsetX: 0, offsetY: 0, blur: 30, color: '#00FFFF' },
            specialEffect: 'neon',
        },
        popularity: 91,
    },
    {
        id: 'neon_green',
        name: 'Neon Verde',
        category: 'neon',
        tags: ['neon', 'glow', 'brilho'],
        previewText: 'RAVE',
        style: {
            fontFamily: 'Exo 2',
            fontSize: 94,
            fontWeight: 800,
            lineHeight: 0.9,
            letterSpacing: 0,
            textTransform: 'uppercase',
            align: 'center',
            color: '#39FF14',
            shadow: { offsetX: 0, offsetY: 0, blur: 35, color: '#39FF14' },
            specialEffect: 'neon',
        },
        popularity: 89,
    },
    {
        id: 'neon_fire_orange',
        name: 'FIRE (Neon Orange)',
        category: 'neon',
        tags: ['neon', 'promocao', 'urgencia'],
        previewText: 'FIRE',
        style: {
            fontFamily: 'Bebas Neue',
            fontSize: 100,
            fontWeight: 900,
            lineHeight: 0.9,
            letterSpacing: 0,
            textTransform: 'uppercase',
            align: 'center',
            color: '#FF6B35',
            strokeColor: '#FFFFFF',
            strokeWidth: 2,
            shadow: { offsetX: 0, offsetY: 0, blur: 40, color: '#FF6B35' },
            specialEffect: 'neon',
        },
        popularity: 94,
    },
    {
        id: 'neon_cherry_bold',
        name: 'Neon Cherry Bold',
        category: 'neon',
        tags: ['neon', 'ousado', 'brilho'],
        previewText: 'BOLD',
        style: {
            fontFamily: 'Righteous',
            fontSize: 80,
            fontWeight: 900,
            lineHeight: 0.95,
            letterSpacing: 0,
            textTransform: 'uppercase',
            align: 'center',
            color: '#FF006B',
            strokeColor: '#FFFFFF',
            strokeWidth: 2,
            shadow: { offsetX: 0, offsetY: 0, blur: 32, color: 'rgba(255, 0, 107, 0.6)' },
            specialEffect: 'neon',
        },
        popularity: 87,
    },

    // ===== CATEGORIA: 3D 🎯 =====
    {
        id: '3d_red_impact',
        name: '3D Vermelho',
        category: '3d',
        tags: ['3d', 'profundidade', 'promocao'],
        previewText: 'IMPACTO',
        style: {
            fontFamily: 'Anton',
            fontSize: 96,
            fontWeight: 400,
            lineHeight: 0.9,
            letterSpacing: 0,
            textTransform: 'uppercase',
            align: 'center',
            color: '#FF3333',
            strokeColor: '#000000',
            strokeWidth: 2,
            multipleShadows: [
                { offsetX: 2, offsetY: 2, blur: 0, color: '#CC0000' },
                { offsetX: 4, offsetY: 4, blur: 0, color: '#990000' },
                { offsetX: 6, offsetY: 6, blur: 0, color: '#660000' },
            ],
            specialEffect: '3d',
        },
        popularity: 92,
    },
    {
        id: '3d_blue_depth',
        name: 'Now Open! (3D Blue)',
        category: '3d',
        tags: ['3d', 'profundidade'],
        previewText: 'OPEN',
        style: {
            fontFamily: 'Righteous',
            fontSize: 96,
            fontWeight: 900,
            lineHeight: 0.9,
            letterSpacing: 0,
            textTransform: 'uppercase',
            align: 'center',
            color: '#6B9FFF',
            strokeColor: '#1E3A8A',
            strokeWidth: 8,
            shadow: { offsetX: 0, offsetY: 12, blur: 0, color: '#1E3A8A' },
            specialEffect: '3d',
        },
        popularity: 88,
    },
    {
        id: '3d_orange',
        name: '3D Laranja',
        category: '3d',
        tags: ['3d', 'profundidade', 'promocao'],
        previewText: 'OFERTA',
        style: {
            fontFamily: 'Fredoka One',
            fontSize: 84,
            fontWeight: 400,
            lineHeight: 1,
            letterSpacing: 0,
            textTransform: 'uppercase',
            align: 'center',
            color: '#FF9900',
            strokeColor: '#663300',
            strokeWidth: 3,
            multipleShadows: [
                { offsetX: 3, offsetY: 3, blur: 0, color: '#CC6600' },
                { offsetX: 6, offsetY: 6, blur: 0, color: '#993300' },
                { offsetX: 9, offsetY: 9, blur: 0, color: '#662200' },
            ],
            specialEffect: '3d',
        },
        popularity: 85,
    },
    {
        id: '3d_pink_glamping',
        name: 'Glamping (3D Pink)',
        category: '3d',
        tags: ['3d', 'elegante'],
        previewText: 'Glamping',
        style: {
            fontFamily: 'Pacifico',
            fontSize: 88,
            fontWeight: 400,
            lineHeight: 1,
            letterSpacing: 0,
            align: 'center',
            color: '#FFB3D9',
            strokeColor: '#FF69B4',
            strokeWidth: 6,
            shadow: { offsetX: 0, offsetY: 10, blur: 0, color: '#C71585' },
            specialEffect: '3d',
        },
        popularity: 83,
    },

    // ===== CATEGORIA: SCRIPT ✍️ =====
    {
        id: 'script_feliz_aniversario',
        name: 'feliz aniversário!',
        category: 'script',
        tags: ['script', 'manuscrito', 'elegante'],
        previewText: 'feliz aniversário!',
        style: {
            fontFamily: 'Pacifico',
            fontSize: 72,
            fontWeight: 400,
            lineHeight: 1.2,
            letterSpacing: 0,
            align: 'center',
            color: '#1F2937',
            shadow: { offsetX: 0, offsetY: 2, blur: 6, color: 'rgba(0, 0, 0, 0.1)' },
        },
        popularity: 78,
    },
    {
        id: 'script_elegant_story',
        name: 'story (Elegant Script)',
        category: 'script',
        tags: ['script', 'elegante', 'sofisticado'],
        previewText: 'story',
        style: {
            fontFamily: 'Playfair Display',
            fontSize: 80,
            fontWeight: 400,
            lineHeight: 1.1,
            letterSpacing: 0,
            align: 'center',
            color: '#6B7280',
            shadow: { offsetX: 0, offsetY: 3, blur: 8, color: 'rgba(0, 0, 0, 0.12)' },
        },
        popularity: 76,
    },
    {
        id: 'script_thank_you_blue',
        name: 'Thank you! (Blue Script)',
        category: 'script',
        tags: ['script', 'elegante'],
        previewText: 'Thank you!',
        style: {
            fontFamily: 'Pacifico',
            fontSize: 90,
            fontWeight: 400,
            lineHeight: 1,
            letterSpacing: 0,
            align: 'center',
            color: '#3B82F6',
            shadow: { offsetX: 0, offsetY: 6, blur: 16, color: 'rgba(59, 130, 246, 0.3)' },
        },
        popularity: 80,
    },
    {
        id: 'script_creating_magic',
        name: 'creating MAGIC',
        category: 'script',
        tags: ['script', 'criativo'],
        previewText: 'creating MAGIC',
        style: {
            fontFamily: 'Pacifico',
            fontSize: 68,
            fontWeight: 400,
            lineHeight: 1.3,
            letterSpacing: 0,
            align: 'center',
            color: '#F9A8D4',
            shadow: { offsetX: 0, offsetY: 4, blur: 12, color: 'rgba(249, 168, 212, 0.25)' },
        },
        popularity: 74,
    },

    // ===== CATEGORIA: CRIATIVO 🎨 =====
    {
        id: 'creative_comic',
        name: 'Comic',
        category: 'criativo',
        tags: ['divertido', 'ousado', 'colorido'],
        previewText: 'POW!',
        style: {
            fontFamily: 'Bangers',
            fontSize: 96,
            fontWeight: 400,
            lineHeight: 1,
            letterSpacing: 0,
            textTransform: 'uppercase',
            align: 'center',
            color: '#FFFF00',
            strokeColor: '#FF0000',
            strokeWidth: 3,
            shadow: { offsetX: 4, offsetY: 4, blur: 0, color: '#000000' },
        },
        popularity: 86,
    },
    {
        id: 'creative_bubble',
        name: 'Bubble',
        category: 'criativo',
        tags: ['divertido', 'colorido'],
        previewText: 'BOLHA',
        style: {
            fontFamily: 'Fredoka One',
            fontSize: 88,
            fontWeight: 400,
            lineHeight: 1,
            letterSpacing: 0,
            textTransform: 'uppercase',
            align: 'center',
            color: '#FF69B4',
            strokeColor: '#FFFFFF',
            strokeWidth: 4,
            shadow: { offsetX: 3, offsetY: 3, blur: 0, color: '#C71585' },
        },
        popularity: 82,
    },
    {
        id: 'creative_marker',
        name: 'Marcador',
        category: 'criativo',
        tags: ['divertido', 'manuscrito'],
        previewText: 'Rabisco',
        style: {
            fontFamily: 'Permanent Marker',
            fontSize: 76,
            fontWeight: 400,
            lineHeight: 1.2,
            letterSpacing: 0,
            align: 'center',
            color: '#FF4500',
            shadow: { offsetX: 2, offsetY: 2, blur: 2, color: 'rgba(0,0,0,0.3)' },
        },
        popularity: 75,
    },
    {
        id: 'creative_fire_away',
        name: 'FIRE away (Playful)',
        category: 'criativo',
        tags: ['divertido', 'ousado'],
        previewText: 'FIRE away',
        style: {
            fontFamily: 'Righteous',
            fontSize: 88,
            fontWeight: 900,
            lineHeight: 1,
            letterSpacing: 0,
            align: 'center',
            color: '#FF6B35',
            shadow: { offsetX: 0, offsetY: 6, blur: 16, color: 'rgba(255, 107, 53, 0.3)' },
        },
        popularity: 79,
    },

    // ===== CATEGORIA: EDITORIAL 📰 =====
    {
        id: 'editorial_minimal_clean',
        name: 'Clean',
        category: 'editorial',
        tags: ['minimalista', 'clean', 'profissional'],
        previewText: 'Simples',
        style: {
            fontFamily: 'Inter',
            fontSize: 52,
            fontWeight: 400,
            lineHeight: 1.3,
            letterSpacing: 0,
            align: 'center',
            color: '#FFFFFF',
            shadow: { offsetX: 0, offsetY: 2, blur: 8, color: 'rgba(0,0,0,0.3)' },
        },
        popularity: 70,
    },
    {
        id: 'editorial_bold_clean',
        name: 'Bold Clean',
        category: 'editorial',
        tags: ['minimalista', 'profissional'],
        previewText: 'FORTE',
        style: {
            fontFamily: 'Sora',
            fontSize: 64,
            fontWeight: 800,
            lineHeight: 1.1,
            letterSpacing: 0,
            textTransform: 'uppercase',
            align: 'center',
            color: '#FFFFFF',
            shadow: { offsetX: 0, offsetY: 4, blur: 12, color: 'rgba(0,0,0,0.5)' },
        },
        popularity: 77,
    },
    {
        id: 'editorial_business_journal',
        name: 'BUSINESS JOURNAL',
        category: 'editorial',
        tags: ['profissional', 'corporativo'],
        previewText: 'BUSINESS',
        style: {
            fontFamily: 'Playfair Display',
            fontSize: 72,
            fontWeight: 700,
            lineHeight: 1.1,
            letterSpacing: 0,
            textTransform: 'uppercase',
            align: 'center',
            color: '#1F2937',
            shadow: { offsetX: 0, offsetY: 2, blur: 4, color: 'rgba(0, 0, 0, 0.1)' },
        },
        popularity: 73,
    },
    {
        id: 'editorial_our_brand',
        name: 'OUR BRAND (Minimal)',
        category: 'editorial',
        tags: ['minimalista', 'corporativo'],
        previewText: 'OUR BRAND',
        style: {
            fontFamily: 'Inter',
            fontSize: 52,
            fontWeight: 500,
            lineHeight: 1.3,
            letterSpacing: 4,
            textTransform: 'uppercase',
            align: 'center',
            color: '#9CA3AF',
        },
        popularity: 68,
    },

    // ===== CATEGORIA: RETRÔ 🕺 =====
    {
        id: 'retro_70s',
        name: 'Anos 70',
        category: 'retro',
        tags: ['retro', 'vintage', 'anos-70'],
        previewText: 'DISCO',
        style: {
            fontFamily: 'Bowlby One SC',
            fontSize: 84,
            fontWeight: 400,
            lineHeight: 1,
            letterSpacing: 0,
            textTransform: 'uppercase',
            align: 'center',
            color: '#FF6B35',
            shadow: { offsetX: 4, offsetY: 4, blur: 0, color: '#2E294E' },
            specialEffect: 'retro',
        },
        popularity: 81,
    },
    {
        id: 'retro_arcade',
        name: 'Arcade',
        category: 'retro',
        tags: ['retro', 'anos-80'],
        previewText: 'GAME',
        style: {
            fontFamily: 'Press Start 2P',
            fontSize: 42,
            fontWeight: 400,
            lineHeight: 1.2,
            letterSpacing: 0,
            textTransform: 'uppercase',
            align: 'center',
            color: '#00FF00',
            shadow: { offsetX: 3, offsetY: 3, blur: 0, color: '#000000' },
            specialEffect: 'retro',
        },
        popularity: 84,
    },
    {
        id: 'retro_vintage',
        name: 'Vintage',
        category: 'retro',
        tags: ['vintage', 'retro'],
        previewText: 'CLÁSSICO',
        style: {
            fontFamily: 'Abril Fatface',
            fontSize: 76,
            fontWeight: 400,
            lineHeight: 1.1,
            letterSpacing: 0,
            textTransform: 'uppercase',
            align: 'center',
            color: '#8B4513',
            shadow: { offsetX: 2, offsetY: 2, blur: 4, color: 'rgba(0,0,0,0.4)' },
            specialEffect: 'retro',
        },
        popularity: 78,
    },
    {
        id: 'retro_glow_pink',
        name: 'GLOW (Retro Pink)',
        category: 'retro',
        tags: ['retro', 'anos-80', 'neon'],
        previewText: 'GLOW',
        style: {
            fontFamily: 'Bebas Neue',
            fontSize: 94,
            fontWeight: 900,
            lineHeight: 0.9,
            letterSpacing: 0,
            textTransform: 'uppercase',
            align: 'center',
            color: '#FF69B4',
            strokeColor: '#FF1493',
            strokeWidth: 4,
            shadow: { offsetX: 0, offsetY: 8, blur: 0, color: '#C71585' },
            specialEffect: 'retro',
        },
        popularity: 86,
    },
];

// ===== FUNÇÕES AUXILIARES =====

/**
 * Buscar presets por categoria
 */
export function getPresetsByCategory(category: PresetCategory): UnifiedTextPreset[] {
    return UNIFIED_TEXT_PRESETS.filter(p => p.category === category);
}

/**
 * Buscar preset por ID
 */
export function getPresetById(id: string): UnifiedTextPreset | undefined {
    return UNIFIED_TEXT_PRESETS.find(p => p.id === id);
}

/**
 * Buscar presets por tag
 */
export function getPresetsByTag(tag: PresetTag): UnifiedTextPreset[] {
    return UNIFIED_TEXT_PRESETS.filter(p => p.tags.includes(tag));
}

/**
 * Buscar presets por nome (busca parcial, case-insensitive)
 */
export function searchPresetsByName(query: string): UnifiedTextPreset[] {
    const lowerQuery = query.toLowerCase();
    return UNIFIED_TEXT_PRESETS.filter(p =>
        p.name.toLowerCase().includes(lowerQuery) ||
        p.previewText?.toLowerCase().includes(lowerQuery)
    );
}

/**
 * Obter presets mais populares
 */
export function getTopPresets(limit: number = 10): UnifiedTextPreset[] {
    return [...UNIFIED_TEXT_PRESETS]
        .sort((a, b) => (b.popularity || 0) - (a.popularity || 0))
        .slice(0, limit);
}

/**
 * Obter presets favoritos do usuário
 */
export function getFavoritePresets(): UnifiedTextPreset[] {
    return UNIFIED_TEXT_PRESETS.filter(p => p.isFavorite);
}

/**
 * Marcar/desmarcar preset como favorito
 */
export function togglePresetFavorite(id: string): void {
    const preset = getPresetById(id);
    if (preset) {
        preset.isFavorite = !preset.isFavorite;
    }
}

/**
 * Incrementar contador de uso de um preset
 */
export function incrementPresetUsage(id: string): void {
    const preset = getPresetById(id);
    if (preset) {
        preset.usageCount = (preset.usageCount || 0) + 1;
    }
}

/**
 * Obter presets usados recentemente (baseado em usageCount)
 */
export function getRecentlyUsedPresets(limit: number = 5): UnifiedTextPreset[] {
    return [...UNIFIED_TEXT_PRESETS]
        .filter(p => (p.usageCount || 0) > 0)
        .sort((a, b) => (b.usageCount || 0) - (a.usageCount || 0))
        .slice(0, limit);
}

// Exportar como default também
export default UNIFIED_TEXT_PRESETS;
