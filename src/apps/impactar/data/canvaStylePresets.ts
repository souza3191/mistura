/**
 * CANVA-STYLE TEXT PRESETS v3.0
 * Ultra-Premium Text Effects Library
 * Inspired by Canva's most popular text styles (2025)
 * 
 * Categories:
 * - 3D & Dimensional
 * - Neon & Glow
 * - Gradient & Colorful
 * - Handwritten & Script
 * - Bold & Impact
 * - Minimal & Clean
 * - Retro & Vintage
 */

import { generateId } from '../utils/uuidUtils';

export interface TextPresetStyle {
    color: string;
    backgroundColor?: string;
    fontFamily: string;
    fontSize?: number;
    fontWeight?: number;
    lineHeight?: number;
    letterSpacing?: number;
    align?: 'left' | 'center' | 'right';
    shadow?: {
        offsetX: number;
        offsetY: number;
        blur: number;
        color: string;
    };
    strokeWidth?: number;
    strokeColor?: string;
    opacity?: number;
    uppercase?: boolean;
}

export interface CanvaTextPreset {
    id: string;
    name: string;
    category: '3d' | 'neon' | 'gradient' | 'script' | 'bold' | 'minimal' | 'retro' | 'playful';
    style: TextPresetStyle;
    tags: string[];
    thumbnail?: string; // Preview URL (opcional)
}

export const CANVA_STYLE_PRESETS: CanvaTextPreset[] = [
    // ===== 3D & DIMENSIONAL EFFECTS =====
    {
        id: 'canva_3d_blue_depth',
        name: 'Now Open! (3D Blue)',
        category: '3d',
        tags: ['3d', 'azul', 'profundidade', 'moderno'],
        style: {
            fontFamily: 'Righteous',
            fontSize: 96,
            fontWeight: 900,
            color: '#6B9FFF',
            strokeWidth: 8,
            strokeColor: '#1E3A8A',
            shadow: {
                offsetX: 0,
                offsetY: 12,
                blur: 0,
                color: '#1E3A8A',
            },
            align: 'center',
            lineHeight: 0.9,
            uppercase: true,
        },
    },
    {
        id: 'canva_3d_pink_glamping',
        name: 'Glamping (3D Pink)',
        category: '3d',
        tags: ['3d', 'rosa', 'suave', 'feminino'],
        style: {
            fontFamily: 'Pacifico',
            fontSize: 88,
            fontWeight: 400,
            color: '#FFB3D9',
            strokeWidth: 6,
            strokeColor: '#FF69B4',
            shadow: {
                offsetX: 0,
                offsetY: 10,
                blur: 0,
                color: '#C71585',
            },
            align: 'center',
            lineHeight: 1,
        },
    },
    {
        id: 'canva_3d_gradient_play',
        name: 'PLAY (Gradient 3D)',
        category: '3d',
        tags: ['3d', 'gradiente', 'roxo azul', 'vibrante'],
        style: {
            fontFamily: 'Bebas Neue',
            fontSize: 120,
            fontWeight: 900,
            color: '#A78BFA', // Roxo claro
            strokeWidth: 10,
            strokeColor: '#4C1D95', // Roxo escuro
            shadow: {
                offsetX: 0,
                offsetY: 16,
                blur: 0,
                color: '#312E81',
            },
            align: 'center',
            lineHeight: 0.85,
            uppercase: true,
        },
    },
    {
        id: 'canva_3d_yellow_shine',
        name: 'SHINE (Yellow 3D)',
        category: '3d',
        tags: ['3d', 'amarelo', 'brilho', 'energia'],
        style: {
            fontFamily: 'Bebas Neue',
            fontSize: 110,
            fontWeight: 900,
            color: '#FDE047',
            strokeWidth: 8,
            strokeColor: '#CA8A04',
            shadow: {
                offsetX: 0,
                offsetY: 14,
                blur: 0,
                color: '#854D0E',
            },
            align: 'center',
            lineHeight: 0.9,
            uppercase: true,
        },
    },

    // ===== NEON & GLOW EFFECTS =====
    {
        id: 'canva_neon_fire_orange',
        name: 'FIRE (Neon Orange)',
        category: 'neon',
        tags: ['neon', 'laranja', 'fogo', 'energia'],
        style: {
            fontFamily: 'Bebas Neue',
            fontSize: 100,
            fontWeight: 900,
            color: '#FF6B35',
            strokeWidth: 2,
            strokeColor: '#FFFFFF',
            shadow: {
                offsetX: 0,
                offsetY: 0,
                blur: 40,
                color: '#FF6B35',
            },
            align: 'center',
            lineHeight: 0.9,
            uppercase: true,
        },
    },
    {
        id: 'canva_neon_summer_bold',
        name: 'SUMMER (Neon Bold)',
        category: 'neon',
        tags: ['neon', 'verão', 'laranja', 'ousado'],
        style: {
            fontFamily: 'Bebas Neue',
            fontSize: 110,
            fontWeight: 900,
            color: '#FF8C42',
            strokeWidth: 3,
            strokeColor: '#000000',
            shadow: {
                offsetX: 0,
                offsetY: 0,
                blur: 48,
                color: '#FF8C42',
            },
            align: 'center',
            lineHeight: 0.85,
            uppercase: true,
        },
    },
    {
        id: 'canva_neon_pixel_purple',
        name: 'PIXEL (Neon Purple)',
        category: 'neon',
        tags: ['neon', 'roxo', 'pixel', 'tech'],
        style: {
            fontFamily: 'Righteous',
            fontSize: 92,
            fontWeight: 900,
            color: '#C084FC',
            strokeWidth: 2,
            strokeColor: '#FFFFFF',
            shadow: {
                offsetX: 0,
                offsetY: 0,
                blur: 36,
                color: '#A855F7',
            },
            align: 'center',
            lineHeight: 0.95,
            uppercase: true,
        },
    },
    {
        id: 'canva_neon_glow_pink',
        name: 'GLOW (Neon Pink)',
        category: 'neon',
        tags: ['neon', 'rosa', 'brilho', 'vibrante'],
        style: {
            fontFamily: 'Bebas Neue',
            fontSize: 105,
            fontWeight: 900,
            color: '#FF0080',
            strokeWidth: 2,
            strokeColor: '#FFFFFF',
            shadow: {
                offsetX: 0,
                offsetY: 0,
                blur: 44,
                color: '#FF0080',
            },
            align: 'center',
            lineHeight: 0.9,
            uppercase: true,
        },
    },

    // ===== GRADIENT & COLORFUL =====
    {
        id: 'canva_gradient_away_script',
        name: 'away (Gradient Script)',
        category: 'gradient',
        tags: ['gradiente', 'script', 'cinza', 'suave'],
        style: {
            fontFamily: 'Pacifico',
            fontSize: 84,
            fontWeight: 400,
            color: '#9CA3AF', // Cinza médio
            shadow: {
                offsetX: 0,
                offsetY: 4,
                blur: 12,
                color: 'rgba(0, 0, 0, 0.15)',
            },
            align: 'center',
            lineHeight: 1,
        },
    },
    {
        id: 'canva_gradient_thank_you_blue',
        name: 'Thank you! (Blue Script)',
        category: 'gradient',
        tags: ['gradiente', 'azul', 'script', 'agradecimento'],
        style: {
            fontFamily: 'Pacifico',
            fontSize: 90,
            fontWeight: 400,
            color: '#3B82F6',
            shadow: {
                offsetX: 0,
                offsetY: 6,
                blur: 16,
                color: 'rgba(59, 130, 246, 0.3)',
            },
            align: 'center',
            lineHeight: 1,
        },
    },
    {
        id: 'canva_gradient_flair_magenta',
        name: 'FLAIR (Magenta Brush)',
        category: 'gradient',
        tags: ['gradiente', 'magenta', 'brush', 'ousado'],
        style: {
            fontFamily: 'Pacifico',
            fontSize: 96,
            fontWeight: 400,
            color: '#EC4899',
            shadow: {
                offsetX: 0,
                offsetY: 8,
                blur: 20,
                color: 'rgba(236, 72, 153, 0.4)',
            },
            align: 'center',
            lineHeight: 0.95,
        },
    },

    // ===== HANDWRITTEN & SCRIPT =====
    {
        id: 'canva_script_feliz_aniversario',
        name: 'feliz aniversário! (Script)',
        category: 'script',
        tags: ['script', 'manuscrito', 'preto', 'elegante'],
        style: {
            fontFamily: 'Pacifico',
            fontSize: 72,
            fontWeight: 400,
            color: '#1F2937',
            shadow: {
                offsetX: 0,
                offsetY: 2,
                blur: 6,
                color: 'rgba(0, 0, 0, 0.1)',
            },
            align: 'center',
            lineHeight: 1.2,
        },
    },
    {
        id: 'canva_script_story_elegant',
        name: 'story (Elegant Script)',
        category: 'script',
        tags: ['script', 'elegante', 'cinza', 'sofisticado'],
        style: {
            fontFamily: 'Playfair Display',
            fontSize: 80,
            fontWeight: 400,
            color: '#6B7280',
            shadow: {
                offsetX: 0,
                offsetY: 3,
                blur: 8,
                color: 'rgba(0, 0, 0, 0.12)',
            },
            align: 'center',
            lineHeight: 1.1,
        },
    },
    {
        id: 'canva_script_hipster_brand',
        name: 'Hipster (Brand Script)',
        category: 'script',
        tags: ['script', 'hipster', 'preto', 'marca'],
        style: {
            fontFamily: 'Pacifico',
            fontSize: 76,
            fontWeight: 400,
            color: '#111827',
            shadow: {
                offsetX: 0,
                offsetY: 2,
                blur: 4,
                color: 'rgba(0, 0, 0, 0.08)',
            },
            align: 'center',
            lineHeight: 1.15,
        },
    },
    {
        id: 'canva_script_creating_magic',
        name: 'creating MAGIC (Dual Style)',
        category: 'script',
        tags: ['script', 'dual', 'rosa', 'criativo'],
        style: {
            fontFamily: 'Pacifico',
            fontSize: 68,
            fontWeight: 400,
            color: '#F9A8D4',
            shadow: {
                offsetX: 0,
                offsetY: 4,
                blur: 12,
                color: 'rgba(249, 168, 212, 0.25)',
            },
            align: 'center',
            lineHeight: 1.3,
        },
    },

    // ===== BOLD & IMPACT =====
    {
        id: 'canva_bold_tattoo_studio',
        name: 'TATTOO studio',
        category: 'bold',
        tags: ['bold', 'preto', 'studio', 'forte'],
        style: {
            fontFamily: 'Bebas Neue',
            fontSize: 88,
            fontWeight: 900,
            color: '#000000',
            shadow: {
                offsetX: 0,
                offsetY: 4,
                blur: 8,
                color: 'rgba(0, 0, 0, 0.2)',
            },
            align: 'left',
            lineHeight: 0.9,
            uppercase: true,
        },
    },
    {
        id: 'canva_bold_business_journal',
        name: 'BUSINESS JOURNAL',
        category: 'bold',
        tags: ['bold', 'serif', 'profissional', 'editorial'],
        style: {
            fontFamily: 'Playfair Display',
            fontSize: 72,
            fontWeight: 700,
            color: '#1F2937',
            shadow: {
                offsetX: 0,
                offsetY: 2,
                blur: 4,
                color: 'rgba(0, 0, 0, 0.1)',
            },
            align: 'center',
            lineHeight: 1.1,
            uppercase: true,
        },
    },
    {
        id: 'canva_bold_blue_wood',
        name: 'Blue Wood (Authentic)',
        category: 'bold',
        tags: ['bold', 'azul', 'madeira', 'autêntico'],
        style: {
            fontFamily: 'Bebas Neue',
            fontSize: 80,
            fontWeight: 900,
            color: '#1E3A8A',
            shadow: {
                offsetX: 0,
                offsetY: 3,
                blur: 6,
                color: 'rgba(30, 58, 138, 0.15)',
            },
            align: 'center',
            lineHeight: 1,
            uppercase: true,
        },
    },

    // ===== MINIMAL & CLEAN =====
    {
        id: 'canva_minimal_our_brand',
        name: 'OUR BRAND (Minimal)',
        category: 'minimal',
        tags: ['minimal', 'cinza', 'limpo', 'corporativo'],
        style: {
            fontFamily: 'Inter',
            fontSize: 52,
            fontWeight: 500,
            color: '#9CA3AF',
            letterSpacing: 4,
            align: 'center',
            lineHeight: 1.3,
            uppercase: true,
        },
    },
    {
        id: 'canva_minimal_specials',
        name: 'SPECIALS (Clean Sans)',
        category: 'minimal',
        tags: ['minimal', 'preto', 'sans', 'limpo'],
        style: {
            fontFamily: 'Inter',
            fontSize: 48,
            fontWeight: 400,
            color: '#111827',
            letterSpacing: 2,
            align: 'center',
            lineHeight: 1.4,
            uppercase: true,
        },
    },

    // ===== RETRO & VINTAGE =====
    {
        id: 'canva_retro_glow_pink',
        name: 'GLOW (Retro Pink)',
        category: 'retro',
        tags: ['retro', 'rosa', 'vintage', 'anos 80'],
        style: {
            fontFamily: 'Bebas Neue',
            fontSize: 94,
            fontWeight: 900,
            color: '#FF69B4',
            strokeWidth: 4,
            strokeColor: '#FF1493',
            shadow: {
                offsetX: 0,
                offsetY: 8,
                blur: 0,
                color: '#C71585',
            },
            align: 'center',
            lineHeight: 0.9,
            uppercase: true,
        },
    },

    // ===== PLAYFUL & FUN =====
    {
        id: 'canva_playful_fire_away',
        name: 'FIRE away (Playful)',
        category: 'playful',
        tags: ['playful', 'laranja', 'divertido', 'energia'],
        style: {
            fontFamily: 'Righteous',
            fontSize: 88,
            fontWeight: 900,
            color: '#FF6B35',
            shadow: {
                offsetX: 0,
                offsetY: 6,
                blur: 16,
                color: 'rgba(255, 107, 53, 0.3)',
            },
            align: 'center',
            lineHeight: 1,
        },
    },
];

// Categorias para organização na UI
export const CANVA_PRESET_CATEGORIES = [
    { id: '3d', name: '3D & Profundidade', icon: '🎨' },
    { id: 'neon', name: 'Neon & Brilho', icon: '✨' },
    { id: 'gradient', name: 'Gradiente & Colorido', icon: '🌈' },
    { id: 'script', name: 'Manuscrito & Script', icon: '✍️' },
    { id: 'bold', name: 'Bold & Impacto', icon: '💪' },
    { id: 'minimal', name: 'Minimal & Limpo', icon: '⚪' },
    { id: 'retro', name: 'Retro & Vintage', icon: '📼' },
    { id: 'playful', name: 'Divertido & Criativo', icon: '🎉' },
];

// Helper: Converter preset para TextOverlay
export function presetToTextOverlay(
    preset: CanvaTextPreset,
    text: string,
    x: number,
    y: number,
    width: number = 400,
    height: number = 100
) {
    return {
        id: generateId(),
        text,
        x,
        y,
        width,
        height,
        rotation: 0,
        fontFamily: preset.style.fontFamily,
        fontSize: preset.style.fontSize || 72,
        fontWeight: preset.style.fontWeight || 700,
        lineHeight: preset.style.lineHeight || 1.2,
        letterSpacing: preset.style.letterSpacing || 0,
        color: preset.style.color,
        backgroundColor: preset.style.backgroundColor || 'rgba(0,0,0,0)',
        padding: 0,
        align: preset.style.align || 'center',
        shadow: preset.style.shadow,
        strokeColor: preset.style.strokeColor,
        strokeWidth: preset.style.strokeWidth || 0,
        opacity: preset.style.opacity || 100,
        uppercase: preset.style.uppercase || false,
    };
}
