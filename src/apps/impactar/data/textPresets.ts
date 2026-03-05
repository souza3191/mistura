/**
 * textPresets.ts - Presets Profissionais de Estilização de Texto
 * 20+ estilos inspirados em designs de agências profissionais
 */

import { TextShadow } from '../types';

// Interface para preset de texto
export interface TextPreset {
    id: string;
    name: string;
    category: PresetCategory;
    preview: string;
    style: TextPresetStyle;
}

export type PresetCategory = 'promocao' | 'elegante' | 'neon' | '3d' | 'minimalista' | 'retro' | 'divertido';

export interface TextPresetStyle {
    fontFamily: string;
    fontWeight: number;
    color: string;
    // Efeitos de texto
    strokeColor?: string;
    strokeWidth?: number;
    shadow?: TextShadow;
    // Múltiplas sombras para efeito 3D
    shadows?: TextShadow[];
    // Propriedades adicionais
    letterSpacing?: number;
    textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize';
    // Gradiente (simulado com múltiplas camadas)
    gradient?: {
        type: 'linear' | 'radial';
        colors: string[];
        angle?: number;
    };
    // Fundo atrás do texto
    backgroundColor?: string;
    padding?: number;
    borderRadius?: number;
}

// Presets organizados por categoria
export const TEXT_PRESETS: TextPreset[] = [
    // ===== PROMOÇÃO / VENDAS =====
    {
        id: 'promo-fogo',
        name: 'Promoção Fogo 🔥',
        category: 'promocao',
        preview: 'QUEIMA',
        style: {
            fontFamily: 'Anton',
            fontWeight: 400,
            color: '#FF6B00',
            strokeColor: '#000000',
            strokeWidth: 3,
            shadow: { offsetX: 4, offsetY: 4, blur: 0, color: '#8B0000' },
            textTransform: 'uppercase',
            letterSpacing: 2,
        }
    },
    {
        id: 'promo-desconto',
        name: 'Desconto Total',
        category: 'promocao',
        preview: '50% OFF',
        style: {
            fontFamily: 'Bebas Neue',
            fontWeight: 400,
            color: '#FFCC00',
            strokeColor: '#CC0000',
            strokeWidth: 4,
            shadows: [
                { offsetX: 2, offsetY: 2, blur: 0, color: '#FF6600' },
                { offsetX: 4, offsetY: 4, blur: 0, color: '#CC3300' },
                { offsetX: 6, offsetY: 6, blur: 0, color: '#990000' },
            ],
            textTransform: 'uppercase',
        }
    },
    {
        id: 'promo-urgente',
        name: 'Urgente',
        category: 'promocao',
        preview: 'CORRE!',
        style: {
            fontFamily: 'Bangers',
            fontWeight: 400,
            color: '#FFFFFF',
            backgroundColor: '#FF0000',
            padding: 12,
            borderRadius: 8,
            textTransform: 'uppercase',
            letterSpacing: 3,
        }
    },
    {
        id: 'promo-black',
        name: 'Black Friday',
        category: 'promocao',
        preview: 'BLACK',
        style: {
            fontFamily: 'Oswald',
            fontWeight: 700,
            color: '#FFD700',
            strokeColor: '#000000',
            strokeWidth: 2,
            shadow: { offsetX: 0, offsetY: 0, blur: 20, color: '#FFD700' },
            textTransform: 'uppercase',
        }
    },

    // ===== ELEGANTE / LUXO =====
    {
        id: 'elegante-gold',
        name: 'Dourado Luxo',
        category: 'elegante',
        preview: 'Premium',
        style: {
            fontFamily: 'Playfair Display',
            fontWeight: 700,
            color: '#D4AF37',
            shadow: { offsetX: 2, offsetY: 2, blur: 4, color: 'rgba(0,0,0,0.5)' },
            letterSpacing: 4,
        }
    },
    {
        id: 'elegante-script',
        name: 'Script Elegante',
        category: 'elegante',
        preview: 'Sofisticado',
        style: {
            fontFamily: 'Great Vibes',
            fontWeight: 400,
            color: '#FFFFFF',
            shadow: { offsetX: 2, offsetY: 2, blur: 8, color: 'rgba(0,0,0,0.6)' },
            letterSpacing: 2,
        }
    },
    {
        id: 'elegante-minimal',
        name: 'Minimal Chic',
        category: 'elegante',
        preview: 'ESTILO',
        style: {
            fontFamily: 'Montserrat',
            fontWeight: 300,
            color: '#333333',
            letterSpacing: 8,
            textTransform: 'uppercase',
        }
    },

    // ===== NEON / GLOW =====
    {
        id: 'neon-pink',
        name: 'Neon Pink',
        category: 'neon',
        preview: 'GLOW',
        style: {
            fontFamily: 'Righteous',
            fontWeight: 400,
            color: '#FF00FF',
            shadow: { offsetX: 0, offsetY: 0, blur: 25, color: '#FF00FF' },
            textTransform: 'uppercase',
        }
    },
    {
        id: 'neon-cyan',
        name: 'Neon Cyan',
        category: 'neon',
        preview: 'CYBER',
        style: {
            fontFamily: 'Orbitron',
            fontWeight: 700,
            color: '#00FFFF',
            shadow: { offsetX: 0, offsetY: 0, blur: 30, color: '#00FFFF' },
            strokeColor: '#003333',
            strokeWidth: 1,
            textTransform: 'uppercase',
        }
    },
    {
        id: 'neon-verde',
        name: 'Neon Verde',
        category: 'neon',
        preview: 'RAVE',
        style: {
            fontFamily: 'Exo 2',
            fontWeight: 800,
            color: '#39FF14',
            shadow: { offsetX: 0, offsetY: 0, blur: 35, color: '#39FF14' },
            textTransform: 'uppercase',
        }
    },

    // ===== 3D / PROFUNDIDADE =====
    {
        id: '3d-vermelho',
        name: '3D Vermelho',
        category: '3d',
        preview: 'IMPACTO',
        style: {
            fontFamily: 'Anton',
            fontWeight: 400,
            color: '#FF3333',
            strokeColor: '#000000',
            strokeWidth: 2,
            shadows: [
                { offsetX: 2, offsetY: 2, blur: 0, color: '#CC0000' },
                { offsetX: 4, offsetY: 4, blur: 0, color: '#990000' },
                { offsetX: 6, offsetY: 6, blur: 0, color: '#660000' },
            ],
            textTransform: 'uppercase',
        }
    },
    {
        id: '3d-azul',
        name: '3D Azul',
        category: '3d',
        preview: 'POWER',
        style: {
            fontFamily: 'Bebas Neue',
            fontWeight: 400,
            color: '#3399FF',
            strokeColor: '#001133',
            strokeWidth: 2,
            shadows: [
                { offsetX: 3, offsetY: 3, blur: 0, color: '#0066CC' },
                { offsetX: 6, offsetY: 6, blur: 0, color: '#003399' },
            ],
            textTransform: 'uppercase',
        }
    },
    {
        id: '3d-laranja',
        name: '3D Laranja',
        category: '3d',
        preview: 'OFERTA',
        style: {
            fontFamily: 'Fredoka One',
            fontWeight: 400,
            color: '#FF9900',
            strokeColor: '#663300',
            strokeWidth: 3,
            shadows: [
                { offsetX: 3, offsetY: 3, blur: 0, color: '#CC6600' },
                { offsetX: 6, offsetY: 6, blur: 0, color: '#993300' },
                { offsetX: 9, offsetY: 9, blur: 0, color: '#662200' },
            ],
            textTransform: 'uppercase',
        }
    },

    // ===== MINIMALISTA =====
    {
        id: 'minimal-clean',
        name: 'Clean',
        category: 'minimalista',
        preview: 'Simples',
        style: {
            fontFamily: 'Inter',
            fontWeight: 400,
            color: '#FFFFFF',
            shadow: { offsetX: 0, offsetY: 2, blur: 8, color: 'rgba(0,0,0,0.3)' },
        }
    },
    {
        id: 'minimal-bold',
        name: 'Bold Clean',
        category: 'minimalista',
        preview: 'FORTE',
        style: {
            fontFamily: 'Sora',
            fontWeight: 800,
            color: '#FFFFFF',
            shadow: { offsetX: 0, offsetY: 4, blur: 12, color: 'rgba(0,0,0,0.5)' },
            textTransform: 'uppercase',
        }
    },
    {
        id: 'minimal-outline',
        name: 'Outline',
        category: 'minimalista',
        preview: 'CONTORNO',
        style: {
            fontFamily: 'Montserrat',
            fontWeight: 700,
            color: 'transparent',
            strokeColor: '#FFFFFF',
            strokeWidth: 2,
            textTransform: 'uppercase',
            letterSpacing: 4,
        }
    },

    // ===== RETRÔ / VINTAGE =====
    {
        id: 'retro-70s',
        name: 'Anos 70',
        category: 'retro',
        preview: 'DISCO',
        style: {
            fontFamily: 'Bowlby One SC',
            fontWeight: 400,
            color: '#FF6B35',
            shadow: { offsetX: 4, offsetY: 4, blur: 0, color: '#2E294E' },
            textTransform: 'uppercase',
        }
    },
    {
        id: 'retro-arcade',
        name: 'Arcade',
        category: 'retro',
        preview: 'GAME',
        style: {
            fontFamily: 'Press Start 2P',
            fontWeight: 400,
            color: '#00FF00',
            shadow: { offsetX: 3, offsetY: 3, blur: 0, color: '#000000' },
            textTransform: 'uppercase',
        }
    },
    {
        id: 'retro-vintage',
        name: 'Vintage',
        category: 'retro',
        preview: 'CLÁSSICO',
        style: {
            fontFamily: 'Abril Fatface',
            fontWeight: 400,
            color: '#8B4513',
            shadow: { offsetX: 2, offsetY: 2, blur: 4, color: 'rgba(0,0,0,0.4)' },
            textTransform: 'uppercase',
        }
    },

    // ===== DIVERTIDO =====
    {
        id: 'fun-comic',
        name: 'Comic',
        category: 'divertido',
        preview: 'POW!',
        style: {
            fontFamily: 'Bangers',
            fontWeight: 400,
            color: '#FFFF00',
            strokeColor: '#FF0000',
            strokeWidth: 3,
            shadow: { offsetX: 4, offsetY: 4, blur: 0, color: '#000000' },
            textTransform: 'uppercase',
        }
    },
    {
        id: 'fun-bubble',
        name: 'Bubble',
        category: 'divertido',
        preview: 'BOLHA',
        style: {
            fontFamily: 'Fredoka One',
            fontWeight: 400,
            color: '#FF69B4',
            strokeColor: '#FFFFFF',
            strokeWidth: 4,
            shadow: { offsetX: 3, offsetY: 3, blur: 0, color: '#C71585' },
            textTransform: 'uppercase',
        }
    },
    {
        id: 'fun-marker',
        name: 'Marcador',
        category: 'divertido',
        preview: 'Rabisco',
        style: {
            fontFamily: 'Permanent Marker',
            fontWeight: 400,
            color: '#FF4500',
            shadow: { offsetX: 2, offsetY: 2, blur: 2, color: 'rgba(0,0,0,0.3)' },
        }
    },
];

// Categorias em português
export const PRESET_CATEGORY_NAMES: Record<PresetCategory, string> = {
    promocao: '🏷️ Promoção / Vendas',
    elegante: '✨ Elegante / Luxo',
    neon: '💡 Neon / Glow',
    '3d': '🎯 3D / Profundidade',
    minimalista: '🔲 Minimalista',
    retro: '🕺 Retrô / Vintage',
    divertido: '😄 Divertido',
};

// Buscar presets por categoria
export const getPresetsByCategory = (category: PresetCategory): TextPreset[] => {
    return TEXT_PRESETS.filter(p => p.category === category);
};

// Buscar preset por ID
export const getPresetById = (id: string): TextPreset | undefined => {
    return TEXT_PRESETS.find(p => p.id === id);
};

// Obter todas as categorias únicas
export const getPresetCategories = (): PresetCategory[] => {
    return [...new Set(TEXT_PRESETS.map(p => p.category))];
};

export default TEXT_PRESETS;
