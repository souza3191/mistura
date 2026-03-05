import { TextPreset } from './premiumPresetsTherapy';

/**
 * VIRAL DESIGN PRESETS v1.0
 * Inspirados em conceitos de sucesso: Apple, Netflix, Pinterest, e Tendências 2025.
 */
export const VIRAL_DESIGN_PRESETS: TextPreset[] = [
    // ===== CATEGORIA: MAESTRIA MINIMALISTA (Apple Style) =====
    {
        id: 'viral_minimal_apple',
        name: 'Quartz Peak (Apple)',
        category: 'impact',
        level: 'premium',
        tags: ['minimalista', 'apple', 'limpo', 'luxo'],
        style: {
            fontFamily: 'Inter',
            fontSize: 64,
            fontWeight: 800,
            color: '#FFFFFF',
            lineHeight: 1.1,
            letterSpacing: -2,
            shadow: { offsetX: 0, offsetY: 4, blur: 20, color: 'rgba(0,0,0,0.3)' },
            align: 'center'
        }
    },
    {
        id: 'viral_minimal_dark_glass',
        name: 'Dark Glassmorphism',
        category: 'impact',
        level: 'premium',
        tags: ['glassmorphism', 'dark', 'transparente'],
        style: {
            fontFamily: 'Montserrat',
            fontSize: 52,
            fontWeight: 700,
            color: '#FFFFFF',
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            padding: 20,
            lineHeight: 1.2,
            align: 'center',
            strokeWidth: 1,
            strokeColor: 'rgba(255, 255, 255, 0.2)'
        }
    },

    // ===== CATEGORIA: IMPACTO CINEMATOGRÁFICO (Netflix/HBO) =====
    {
        id: 'viral_cinema_red_impact',
        name: 'HBO Impact',
        category: 'impact',
        level: 'premium',
        tags: ['cinema', 'forte', 'impacto', 'vermelho'],
        style: {
            fontFamily: 'Oswald',
            fontSize: 82,
            fontWeight: 900,
            color: '#FFFFFF',
            backgroundColor: '#E50914',
            padding: 15,
            lineHeight: 0.9,
            letterSpacing: 2,
            align: 'center'
        }
    },
    {
        id: 'viral_cinema_subtitles_trending',
        name: 'Video Subtitles Viral',
        category: 'reels',
        level: 'premium',
        tags: ['reels', 'legenda', 'viral', 'amarelo'],
        style: {
            fontFamily: 'Montserrat',
            fontSize: 58,
            fontWeight: 900,
            color: '#FFFF00',
            strokeWidth: 4,
            strokeColor: '#000000',
            shadow: { offsetX: 4, offsetY: 4, blur: 0, color: 'rgba(0,0,0,0.8)' },
            align: 'center'
        }
    },

    // ===== CATEGORIA: ESTÉTICA EDITORIAL (Vogue/Lifestyle) =====
    {
        id: 'viral_editorial_luxury_serif',
        name: 'Vogue Luxe',
        category: 'premium',
        level: 'premium',
        tags: ['luxo', 'serif', 'fashion', 'vogue'],
        style: {
            fontFamily: 'Playfair Display',
            fontSize: 72,
            fontWeight: 400,
            color: '#1a1a1a',
            lineHeight: 1,
            letterSpacing: -1,
            align: 'center'
        }
    },
    {
        id: 'viral_editorial_soft_cream',
        name: 'Organic Lifestyle',
        category: 'wellness',
        level: 'premium',
        tags: ['lifestyle', 'soft', 'pastel', 'beige'],
        style: {
            fontFamily: 'Poppins',
            fontSize: 48,
            fontWeight: 500,
            color: '#5D5C4C',
            backgroundColor: '#F5F0E1',
            padding: 15,
            align: 'center',
            lineHeight: 1.4
        }
    },

    // ===== CATEGORIA: TECH & FUTURO (SaaS/Startup) =====
    {
        id: 'viral_tech_gradient_flow',
        name: 'Linear Tech SaaS',
        category: 'premium',
        level: 'premium',
        tags: ['tech', 'startup', 'gradiente', 'moderno'],
        style: {
            fontFamily: 'Inter',
            fontSize: 60,
            fontWeight: 800,
            color: '#FFFFFF',
            shadow: { offsetX: 0, offsetY: 0, blur: 30, color: 'rgba(56, 189, 248, 0.6)' },
            align: 'center'
        }
    },
    {
        id: 'viral_tech_cyber_pixel',
        name: 'Retro Future Coding',
        category: 'premium',
        level: 'premium',
        tags: ['pixel', 'retro', 'tech', 'cyber'],
        style: {
            fontFamily: 'Roboto Mono',
            fontSize: 42,
            fontWeight: 700,
            color: '#00FF41',
            backgroundColor: 'rgba(0,0,0,0.8)',
            padding: 10,
            align: 'center'
        }
    },

    // ===== CATEGORIA: BENTO BOX & UI (Pinterest Trends) =====
    {
        id: 'viral_bento_pill',
        name: 'Bento UI Pill',
        category: 'carousel',
        level: 'premium',
        tags: ['bento', 'ui', 'pill', 'moderno'],
        style: {
            fontFamily: 'Sora',
            fontSize: 32,
            fontWeight: 600,
            color: '#FFFFFF',
            backgroundColor: '#000000',
            padding: 12,
            align: 'center',
            lineHeight: 1
        }
    },
    {
        id: 'viral_tiktok_sticker',
        name: 'TikTok Bold Sticker',
        category: 'reels',
        level: 'premium',
        tags: ['tiktok', 'reels', 'sticker', 'legenda'],
        style: {
            fontFamily: 'Montserrat',
            fontSize: 48,
            fontWeight: 900,
            color: '#FFFFFF',
            backgroundColor: '#FF0050',
            padding: 10,
            align: 'center',
            lineHeight: 1.1,
            shadow: { offsetX: 4, offsetY: 4, blur: 0, color: '#00F2EA' }
        }
    },
    {
        id: 'viral_glitch_vibe',
        name: 'Retro Glitch Vibe',
        category: 'impact',
        level: 'premium',
        tags: ['glitch', 'retro', 'vibe', 'impacto'],
        style: {
            fontFamily: 'Oswald',
            fontSize: 68,
            fontWeight: 700,
            color: '#FFFFFF',
            shadow: { offsetX: -3, offsetY: 0, blur: 0, color: '#FF00FF' },
            strokeWidth: 2,
            strokeColor: '#00FFFF',
            align: 'center',
            lineHeight: 1
        }
    },
    {
        id: 'viral_pinterest_vaporwave',
        name: 'Vaporwave Aesthetic',
        category: 'impact',
        level: 'premium',
        tags: ['vaporwave', 'pinterest', 'aesthetic', 'dreamy'],
        style: {
            fontFamily: 'Pacifico',
            fontSize: 72,
            fontWeight: 400,
            color: '#F9A8D4',
            shadow: { offsetX: 0, offsetY: 0, blur: 40, color: '#FFFFFF' },
            align: 'center',
            lineHeight: 1.2
        }
    },
    {
        id: 'viral_netflix_headline',
        name: 'Streaming Main Title',
        category: 'impact',
        level: 'premium',
        tags: ['netflix', 'hbo', 'streaming', 'bold'],
        style: {
            fontFamily: 'Oswald',
            fontSize: 90,
            fontWeight: 700,
            color: '#E50914',
            letterSpacing: 4,
            align: 'center',
            lineHeight: 0.9,
            textTransform: 'uppercase'
        }
    },
    {
        id: 'viral_magazine_subcut',
        name: 'Vogue Cut Outline',
        category: 'premium',
        level: 'premium',
        tags: ['vogue', 'editorial', 'outline'],
        style: {
            fontFamily: 'Playfair Display',
            fontSize: 84,
            fontWeight: 900,
            color: 'transparent',
            strokeWidth: 2,
            strokeColor: '#1a1a1a',
            align: 'center',
            lineHeight: 1
        }
    },
    {
        id: 'viral_hyperpop_yellow',
        name: 'Hyperpop Energy',
        category: 'impact',
        level: 'premium',
        tags: ['hype', 'hyperpop', 'yellow', 'vibrant'],
        style: {
            fontFamily: 'Bebas Neue',
            fontSize: 100,
            fontWeight: 900,
            color: '#FFEA00',
            strokeWidth: 8,
            strokeColor: '#000000',
            shadow: { offsetX: 8, offsetY: 8, blur: 0, color: '#FF00FF' },
            align: 'center',
            lineHeight: 0.85
        }
    },
    {
        id: 'viral_luxury_script_gold',
        name: 'Royal Gold Script',
        category: 'premium',
        level: 'premium',
        tags: ['luxury', 'gold', 'script', 'royal'],
        style: {
            fontFamily: 'Great Vibes',
            fontSize: 88,
            fontWeight: 400,
            color: '#D4AF37',
            shadow: { offsetX: 0, offsetY: 4, blur: 15, color: 'rgba(0,0,0,0.3)' },
            align: 'center',
            lineHeight: 1.1
        }
    },
    {
        id: 'viral_brutalist_mono',
        name: 'Neo-Brutalist Mono',
        category: 'impact',
        level: 'premium',
        tags: ['brutalist', 'mono', 'raw', 'modern'],
        style: {
            fontFamily: 'Roboto Mono',
            fontSize: 54,
            fontWeight: 700,
            color: '#000000',
            backgroundColor: '#FFFFFF',
            shadow: { offsetX: 10, offsetY: 10, blur: 0, color: '#000000' },
            padding: 20,
            align: 'center',
            lineHeight: 1.1
        }
    },
];
