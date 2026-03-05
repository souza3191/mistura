/**
 * Social Media Text Presets para Terapia & Marketing
 * Organizado por categorias (Reels, Carrossel, CTA, Depoimento, Promo, Frase)
 * Cada preset usa apenas campos exportáveis no canvas
 */

export interface TextPresetStyle {
    color: string;
    backgroundColor?: string;
    fontFamily: string;
    fontSize?: number;
    fontWeight?: number;
    lineHeight?: number;
    align?: 'left' | 'center' | 'right';
    shadow?: {
        offsetX: number;
        offsetY: number;
        blur: number;
        color: string;
    };
    strokeWidth?: number;
    strokeColor?: string;
}

export interface TextPreset {
    id: string;
    name: string;
    category: 'reels' | 'carousel' | 'cta' | 'testimonial' | 'promo' | 'impact';
    style: TextPresetStyle;
    tags?: string[];
}

export const SOCIAL_PRESETS_THERAPY: TextPreset[] = [
    // ===== GANCHO (REELS) =====
    // Big, bold, high-impact hooks for short videos
    {
        id: 'reels_bold_white',
        name: 'Bold Branco',
        category: 'reels',
        tags: ['destaque', 'simples', 'branco'],
        style: {
            fontFamily: 'Bebas Neue',
            fontSize: 72,
            fontWeight: 900,
            color: '#FFFFFF',
            shadow: {
                offsetX: 0,
                offsetY: 4,
                blur: 12,
                color: 'rgba(0, 0, 0, 0.8)',
            },
            align: 'center',
            lineHeight: 1,
        },
    },
    {
        id: 'reels_gold_impact',
        name: 'Ouro Impacto',
        category: 'reels',
        tags: ['luxo', 'dourado', 'premium'],
        style: {
            fontFamily: 'Montserrat',
            fontSize: 64,
            fontWeight: 900,
            color: '#FFD700',
            strokeWidth: 3,
            strokeColor: '#000000',
            shadow: {
                offsetX: 2,
                offsetY: 8,
                blur: 0,
                color: '#000000',
            },
            align: 'center',
            lineHeight: 1.1,
        },
    },
    {
        id: 'reels_pink_neon',
        name: 'Neon Rosa',
        category: 'reels',
        tags: ['vibrante', 'neon', 'moderno'],
        style: {
            fontFamily: 'Righteous',
            fontSize: 68,
            fontWeight: 900,
            color: '#FF1493',
            shadow: {
                offsetX: 0,
                offsetY: 0,
                blur: 30,
                color: '#FF1493',
            },
            align: 'center',
            lineHeight: 1,
        },
    },
    {
        id: 'reels_teal_gradient',
        name: 'Teal Vibrante',
        category: 'reels',
        tags: ['turquesa', 'calma', 'wellness'],
        style: {
            fontFamily: 'Poppins',
            fontSize: 70,
            fontWeight: 800,
            color: '#00CED1',
            strokeWidth: 2,
            strokeColor: '#FFFFFF',
            shadow: {
                offsetX: 0,
                offsetY: 6,
                blur: 8,
                color: 'rgba(0, 0, 0, 0.6)',
            },
            align: 'center',
            lineHeight: 1,
        },
    },
    {
        id: 'reels_purple_royal',
        name: 'Roxo Royal',
        category: 'reels',
        tags: ['premium', 'roxo', 'elegante'],
        style: {
            fontFamily: 'Oswald',
            fontSize: 66,
            fontWeight: 700,
            color: '#9D4EDD',
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
            shadow: {
                offsetX: 0,
                offsetY: 0,
                blur: 20,
                color: '#9D4EDD',
            },
            align: 'center',
            lineHeight: 1.1,
        },
    },
    {
        id: 'reels_red_bold',
        name: 'Vermelho Ousado',
        category: 'reels',
        tags: ['urgente', 'vermelho', 'impacto'],
        style: {
            fontFamily: 'Bebas Neue',
            fontSize: 76,
            fontWeight: 900,
            color: '#FF0000',
            strokeWidth: 2,
            strokeColor: '#FFFFFF',
            shadow: {
                offsetX: 0,
                offsetY: 8,
                blur: 0,
                color: '#000000',
            },
            align: 'center',
            lineHeight: 0.9,
        },
    },

    // ===== CAPA DE CARROSSEL =====
    // Headlines with editorial, sophisticated feel
    {
        id: 'carousel_elegant_serif',
        name: 'Elegância Serif',
        category: 'carousel',
        tags: ['sofisticado', 'serif', 'clássico'],
        style: {
            fontFamily: 'Playfair Display',
            fontSize: 56,
            fontWeight: 700,
            color: '#F8F8F8',
            shadow: {
                offsetX: 0,
                offsetY: 3,
                blur: 6,
                color: 'rgba(0, 0, 0, 0.4)',
            },
            align: 'center',
            lineHeight: 1.2,
        },
    },
    {
        id: 'carousel_minimal_clean',
        name: 'Minimalista Limpo',
        category: 'carousel',
        tags: ['simples', 'limpo', 'moderno'],
        style: {
            fontFamily: 'Inter',
            fontSize: 52,
            fontWeight: 600,
            color: '#FFFFFF',
            align: 'center',
            lineHeight: 1.3,
            shadow: {
                offsetX: 0,
                offsetY: 2,
                blur: 4,
                color: 'rgba(0, 0, 0, 0.3)',
            },
        },
    },
    {
        id: 'carousel_green_nature',
        name: 'Verde Natural',
        category: 'carousel',
        tags: ['natureza', 'verde', 'bem-estar'],
        style: {
            fontFamily: 'Poppins',
            fontSize: 54,
            fontWeight: 700,
            color: '#2ECC71',
            backgroundColor: 'rgba(0, 0, 0, 0.15)',
            shadow: {
                offsetX: 0,
                offsetY: 4,
                blur: 10,
                color: 'rgba(46, 204, 113, 0.3)',
            },
            align: 'center',
            lineHeight: 1.2,
        },
    },
    {
        id: 'carousel_navy_professional',
        name: 'Azul Profissional',
        category: 'carousel',
        tags: ['corporativo', 'azul', 'confiança'],
        style: {
            fontFamily: 'Montserrat',
            fontSize: 58,
            fontWeight: 700,
            color: '#001F3F',
            backgroundColor: '#FFFFFF',
            shadow: {
                offsetX: 0,
                offsetY: 6,
                blur: 12,
                color: 'rgba(0, 31, 63, 0.2)',
            },
            align: 'center',
            lineHeight: 1.1,
        },
    },
    {
        id: 'carousel_blush_soft',
        name: 'Blush Suave',
        category: 'carousel',
        tags: ['feminino', 'suave', 'delicado'],
        style: {
            fontFamily: 'Playfair Display',
            fontSize: 50,
            fontWeight: 400,
            color: '#FFB6C1',
            shadow: {
                offsetX: 0,
                offsetY: 2,
                blur: 8,
                color: 'rgba(255, 182, 193, 0.2)',
            },
            align: 'center',
            lineHeight: 1.3,
        },
    },

    // ===== CTA / BOTÃO =====
    // Call-to-action, high contrast, actionable
    {
        id: 'cta_white_on_dark',
        name: 'Branco Contraste',
        category: 'cta',
        tags: ['ação', 'contraste', 'clique'],
        style: {
            fontFamily: 'Montserrat',
            fontSize: 44,
            fontWeight: 800,
            color: '#FFFFFF',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            align: 'center',
            lineHeight: 1.1,
            shadow: {
                offsetX: 0,
                offsetY: 4,
                blur: 8,
                color: 'rgba(0, 0, 0, 0.6)',
            },
        },
    },
    {
        id: 'cta_lime_glow',
        name: 'Verde Neon Ação',
        category: 'cta',
        tags: ['vibrante', 'verde', 'urgente'],
        style: {
            fontFamily: 'Bebas Neue',
            fontSize: 48,
            fontWeight: 900,
            color: '#00FF00',
            strokeWidth: 2,
            strokeColor: '#000000',
            shadow: {
                offsetX: 0,
                offsetY: 0,
                blur: 20,
                color: '#00FF00',
            },
            align: 'center',
            lineHeight: 1,
        },
    },
    {
        id: 'cta_orange_button',
        name: 'Laranja Botão',
        category: 'cta',
        tags: ['energia', 'laranja', 'ação'],
        style: {
            fontFamily: 'Poppins',
            fontSize: 46,
            fontWeight: 700,
            color: '#FFFFFF',
            backgroundColor: '#FF8C00',
            shadow: {
                offsetX: 0,
                offsetY: 4,
                blur: 0,
                color: 'rgba(0, 0, 0, 0.4)',
            },
            align: 'center',
            lineHeight: 1.2,
        },
    },
    {
        id: 'cta_cyan_modern',
        name: 'Ciano Moderno',
        category: 'cta',
        tags: ['tech', 'ciano', 'futuro'],
        style: {
            fontFamily: 'Inter',
            fontSize: 50,
            fontWeight: 700,
            color: '#00D9FF',
            strokeWidth: 1,
            strokeColor: '#FFFFFF',
            backgroundColor: 'rgba(0, 0, 0, 0.4)',
            align: 'center',
            lineHeight: 1.1,
            shadow: {
                offsetX: 0,
                offsetY: 0,
                blur: 16,
                color: '#00D9FF',
            },
        },
    },

    // ===== DEPOIMENTO =====
    // Testimonial, readable, softer, trustworthy
    {
        id: 'testimonial_serif_quote',
        name: 'Citação Elegante',
        category: 'testimonial',
        tags: ['depoimento', 'elegante', 'confiança'],
        style: {
            fontFamily: 'Playfair Display',
            fontSize: 42,
            fontWeight: 400,
            color: '#FFFFFF',
            shadow: {
                offsetX: 0,
                offsetY: 2,
                blur: 4,
                color: 'rgba(0, 0, 0, 0.3)',
            },
            align: 'center',
            lineHeight: 1.5,
        },
    },
    {
        id: 'testimonial_warm_brown',
        name: 'Marrom Aquecido',
        category: 'testimonial',
        tags: ['caloroso', 'marrom', 'acolhedor'],
        style: {
            fontFamily: 'Lato',
            fontSize: 40,
            fontWeight: 500,
            color: '#D4A574',
            backgroundColor: 'rgba(0, 0, 0, 0.2)',
            align: 'center',
            lineHeight: 1.4,
            shadow: {
                offsetX: 0,
                offsetY: 2,
                blur: 6,
                color: 'rgba(0, 0, 0, 0.2)',
            },
        },
    },
    {
        id: 'testimonial_lavender_soft',
        name: 'Lavanda Suave',
        category: 'testimonial',
        tags: ['calma', 'roxo claro', 'tranquilo'],
        style: {
            fontFamily: 'Poppins',
            fontSize: 44,
            fontWeight: 400,
            color: '#E6D7F0',
            align: 'center',
            lineHeight: 1.5,
            shadow: {
                offsetX: 0,
                offsetY: 1,
                blur: 4,
                color: 'rgba(0, 0, 0, 0.25)',
            },
        },
    },
    {
        id: 'testimonial_slate_deep',
        name: 'Cinza Profundo',
        category: 'testimonial',
        tags: ['profissional', 'cinza', 'sério'],
        style: {
            fontFamily: 'Inter',
            fontSize: 38,
            fontWeight: 500,
            color: '#B0B0B0',
            backgroundColor: 'rgba(0, 0, 0, 0.1)',
            align: 'center',
            lineHeight: 1.5,
            shadow: {
                offsetX: 0,
                offsetY: 2,
                blur: 3,
                color: 'rgba(0, 0, 0, 0.2)',
            },
        },
    },

    // ===== PROMO / OFERTA =====
    // Promotional, thick stroke, high contrast, urgency
    {
        id: 'promo_red_sale',
        name: 'Vermelho Promoção',
        category: 'promo',
        tags: ['oferta', 'vermelho', 'urgência'],
        style: {
            fontFamily: 'Bebas Neue',
            fontSize: 72,
            fontWeight: 900,
            color: '#FFFFFF',
            backgroundColor: '#FF0000',
            strokeWidth: 3,
            strokeColor: '#FFD700',
            shadow: {
                offsetX: 0,
                offsetY: 6,
                blur: 0,
                color: '#000000',
            },
            align: 'center',
            lineHeight: 1,
        },
    },
    {
        id: 'promo_gold_premium',
        name: 'Ouro Premium Oferta',
        category: 'promo',
        tags: ['premium', 'ouro', 'exclusivo'],
        style: {
            fontFamily: 'Oswald',
            fontSize: 60,
            fontWeight: 700,
            color: '#FFD700',
            strokeWidth: 2,
            strokeColor: '#000000',
            backgroundColor: 'rgba(0, 0, 0, 0.4)',
            shadow: {
                offsetX: 0,
                offsetY: 0,
                blur: 24,
                color: '#FFD700',
            },
            align: 'center',
            lineHeight: 1.1,
        },
    },
    {
        id: 'promo_lime_sale',
        name: 'Verde Limão Venda',
        category: 'promo',
        tags: ['energia', 'verde', 'ação'],
        style: {
            fontFamily: 'Montserrat',
            fontSize: 64,
            fontWeight: 900,
            color: '#00FF00',
            strokeWidth: 2,
            strokeColor: '#FFFFFF',
            backgroundColor: '#000000',
            shadow: {
                offsetX: 0,
                offsetY: 0,
                blur: 20,
                color: '#00FF00',
            },
            align: 'center',
            lineHeight: 1,
        },
    },
    {
        id: 'promo_pink_flash',
        name: 'Rosa Flash',
        category: 'promo',
        tags: ['flash', 'rosa', 'rápido'],
        style: {
            fontFamily: 'Righteous',
            fontSize: 70,
            fontWeight: 900,
            color: '#FF00FF',
            strokeWidth: 2,
            strokeColor: '#FFFF00',
            shadow: {
                offsetX: 0,
                offsetY: 0,
                blur: 16,
                color: '#FF00FF',
            },
            align: 'center',
            lineHeight: 1,
        },
    },

    // ===== FRASE DE IMPACTO =====
    // Elegant, serif, minimal, memorable phrases
    {
        id: 'impact_playfair_gold',
        name: 'Playfair Ouro',
        category: 'impact',
        tags: ['frase', 'ouro', 'elegância'],
        style: {
            fontFamily: 'Playfair Display',
            fontSize: 48,
            fontWeight: 700,
            color: '#FFD700',
            shadow: {
                offsetX: 0,
                offsetY: 2,
                blur: 10,
                color: 'rgba(0, 0, 0, 0.5)',
            },
            align: 'center',
            lineHeight: 1.3,
        },
    },
    {
        id: 'impact_roboto_slab',
        name: 'Roboto Slab Força',
        category: 'impact',
        tags: ['força', 'moderno', 'slab'],
        style: {
            fontFamily: 'Roboto Slab',
            fontSize: 50,
            fontWeight: 700,
            color: '#FFFFFF',
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
            shadow: {
                offsetX: 0,
                offsetY: 4,
                blur: 8,
                color: 'rgba(0, 0, 0, 0.4)',
            },
            align: 'center',
            lineHeight: 1.2,
        },
    },
    {
        id: 'impact_minimal_blue',
        name: 'Minimal Azul',
        category: 'impact',
        tags: ['minimalista', 'azul', 'calma'],
        style: {
            fontFamily: 'Inter',
            fontSize: 54,
            fontWeight: 700,
            color: '#4A90E2',
            align: 'center',
            lineHeight: 1.2,
            shadow: {
                offsetX: 0,
                offsetY: 0,
                blur: 0,
                color: 'transparent',
            },
        },
    },
    {
        id: 'impact_poppins_pink',
        name: 'Poppins Rosa Impacto',
        category: 'impact',
        tags: ['rosa', 'feminino', 'força'],
        style: {
            fontFamily: 'Poppins',
            fontSize: 56,
            fontWeight: 900,
            color: '#FF1493',
            strokeWidth: 1,
            strokeColor: '#FFFFFF',
            shadow: {
                offsetX: 0,
                offsetY: 0,
                blur: 12,
                color: '#FF1493',
            },
            align: 'center',
            lineHeight: 1.1,
        },
    },
    {
        id: 'impact_open_sans_soft',
        name: 'Open Sans Macio',
        category: 'impact',
        tags: ['suave', 'readable', 'confortável'],
        style: {
            fontFamily: 'Open Sans',
            fontSize: 48,
            fontWeight: 600,
            color: '#E8D5C4',
            backgroundColor: 'rgba(0, 0, 0, 0.15)',
            shadow: {
                offsetX: 0,
                offsetY: 2,
                blur: 6,
                color: 'rgba(0, 0, 0, 0.2)',
            },
            align: 'center',
            lineHeight: 1.3,
        },
    },

    // ===== EXTRA: TERAPIA ESPECÍFICO =====
    {
        id: 'therapy_calm_green',
        name: 'Calm Verde Terapia',
        category: 'impact',
        tags: ['terapia', 'calma', 'bem-estar'],
        style: {
            fontFamily: 'Poppins',
            fontSize: 52,
            fontWeight: 600,
            color: '#52C77F',
            shadow: {
                offsetX: 0,
                offsetY: 3,
                blur: 12,
                color: 'rgba(82, 199, 127, 0.3)',
            },
            align: 'center',
            lineHeight: 1.3,
        },
    },
    {
        id: 'therapy_trust_blue',
        name: 'Confiança Azul',
        category: 'testimonial',
        tags: ['terapia', 'confiança', 'profissional'],
        style: {
            fontFamily: 'Inter',
            fontSize: 46,
            fontWeight: 600,
            color: '#5BA3C2',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            shadow: {
                offsetX: 0,
                offsetY: 2,
                blur: 8,
                color: 'rgba(0, 0, 0, 0.3)',
            },
            align: 'center',
            lineHeight: 1.4,
        },
    },
    {
        id: 'therapy_warm_earth',
        name: 'Terra Calorosa',
        category: 'testimonial',
        tags: ['terapia', 'natural', 'acolhedor'],
        style: {
            fontFamily: 'Lato',
            fontSize: 44,
            fontWeight: 500,
            color: '#C9956C',
            shadow: {
                offsetX: 0,
                offsetY: 2,
                blur: 8,
                color: 'rgba(0, 0, 0, 0.25)',
            },
            align: 'center',
            lineHeight: 1.4,
        },
    },

    // ===== EXTRA: MARKETING ESPECÍFICO =====
    {
        id: 'marketing_bold_yellow',
        name: 'Amarelo Chamativo',
        category: 'cta',
        tags: ['marketing', 'atenção', 'chamada'],
        style: {
            fontFamily: 'Bebas Neue',
            fontSize: 68,
            fontWeight: 900,
            color: '#FFFF00',
            strokeWidth: 2,
            strokeColor: '#000000',
            shadow: {
                offsetX: 0,
                offsetY: 0,
                blur: 16,
                color: '#FFFF00',
            },
            align: 'center',
            lineHeight: 1,
        },
    },
    {
        id: 'marketing_teal_modern',
        name: 'Teal Moderno',
        category: 'carousel',
        tags: ['marketing', 'tech', 'moderno'],
        style: {
            fontFamily: 'Montserrat',
            fontSize: 56,
            fontWeight: 700,
            color: '#17A2B8',
            backgroundColor: 'rgba(0, 0, 0, 0.2)',
            shadow: {
                offsetX: 0,
                offsetY: 4,
                blur: 10,
                color: 'rgba(23, 162, 184, 0.2)',
            },
            align: 'center',
            lineHeight: 1.2,
        },
    },
    {
        id: 'marketing_power_red',
        name: 'Poder Vermelho',
        category: 'reels',
        tags: ['marketing', 'poder', 'impacto'],
        style: {
            fontFamily: 'Oswald',
            fontSize: 70,
            fontWeight: 700,
            color: '#E63946',
            strokeWidth: 1,
            strokeColor: '#FFFFFF',
            backgroundColor: 'rgba(0, 0, 0, 0.25)',
            shadow: {
                offsetX: 0,
                offsetY: 0,
                blur: 20,
                color: '#E63946',
            },
            align: 'center',
            lineHeight: 1,
        },
    },
];

// Mapa de categorias com rótulos amigáveis
export const PRESET_CATEGORIES = {
    reels: { label: 'Gancho (Reels)', icon: '🎬' },
    carousel: { label: 'Capa de Carrossel', icon: '📱' },
    cta: { label: 'CTA / Botão', icon: '👆' },
    testimonial: { label: 'Depoimento', icon: '💬' },
    promo: { label: 'Promo / Oferta', icon: '🎁' },
    impact: { label: 'Frase de Impacto', icon: '✨' },
};
