/**
 * PRESET COMBOS v1.0
 * Pre-designed text style sets (Title + Subtitle + CTA) for complete social post templates
 * For Therapy & Marketing niches
 * Each combo includes coordinated styles that work together for cohesive designs
 */

import { TextPresetStyle } from './premiumPresetsTherapy';

export interface ComboLayer {
    type: 'title' | 'subtitle' | 'cta';
    position: { x: number; y: number };
    style: TextPresetStyle;
    defaultText: string;
}

export interface PresetCombo {
    id: string;
    name: string;
    description: string;
    category: 'testimonial' | 'promotion' | 'therapy' | 'wellness' | 'impact' | 'storytelling';
    thumbnail: string; // Color preview
    layers: ComboLayer[];
    tags?: string[];
}

export const PRESET_COMBOS: PresetCombo[] = [
    // ===== TESTIMONIAL COMBOS =====
    {
        id: 'combo_testimonial_elegant',
        name: 'Testemunho Elegante',
        description: 'Design sofisticado para depoimentos de clientes',
        category: 'testimonial',
        thumbnail: '#E8D5C4',
        tags: ['elegância', 'confiança', 'profissional'],
        layers: [
            {
                type: 'title',
                position: { x: 40, y: 100 },
                style: {
                    fontFamily: 'Playfair Display',
                    fontSize: 48,
                    fontWeight: 700,
                    color: '#2C3E50',
                    lineHeight: 1.2,
                    align: 'left'
                },
                defaultText: '"Transformou minha vida"'
            },
            {
                type: 'subtitle',
                position: { x: 40, y: 200 },
                style: {
                    fontFamily: 'Lato',
                    fontSize: 24,
                    fontWeight: 400,
                    color: '#5D6D7B',
                    lineHeight: 1.5,
                    align: 'left'
                },
                defaultText: 'Maria Silva, 34 anos\nMarcó sua trajetória de cura'
            },
            {
                type: 'cta',
                position: { x: 40, y: 350 },
                style: {
                    fontFamily: 'Montserrat',
                    fontSize: 16,
                    fontWeight: 600,
                    color: '#FFFFFF',
                    backgroundColor: '#C17A6A',
                    align: 'center',
                    lineHeight: 1.4
                },
                defaultText: 'Agende sua sessão →'
            }
        ]
    },

    {
        id: 'combo_testimonial_vibrant',
        name: 'Testemunho Vibrante',
        description: 'Design energético com cores vivas para depoimentos autênticos',
        category: 'testimonial',
        thumbnail: '#FF6B9D',
        tags: ['energia', 'autêntico', 'alegre'],
        layers: [
            {
                type: 'title',
                position: { x: 50, y: 80 },
                style: {
                    fontFamily: 'Poppins',
                    fontSize: 56,
                    fontWeight: 900,
                    color: '#FF6B9D',
                    lineHeight: 1.1,
                    align: 'center',
                    shadow: {
                        offsetX: 0,
                        offsetY: 4,
                        blur: 12,
                        color: 'rgba(0, 0, 0, 0.15)'
                    }
                },
                defaultText: 'Eu senti a diferença!'
            },
            {
                type: 'subtitle',
                position: { x: 50, y: 180 },
                style: {
                    fontFamily: 'Inter',
                    fontSize: 20,
                    fontWeight: 500,
                    color: '#2C2C2C',
                    lineHeight: 1.6,
                    align: 'center'
                },
                defaultText: 'João Santos\nEm apenas 3 semanas de trabalho'
            },
            {
                type: 'cta',
                position: { x: 50, y: 300 },
                style: {
                    fontFamily: 'Montserrat',
                    fontSize: 18,
                    fontWeight: 700,
                    color: '#FFFFFF',
                    backgroundColor: '#FF6B9D',
                    align: 'center',
                    lineHeight: 1.5
                },
                defaultText: 'Comece sua transformação'
            }
        ]
    },

    // ===== PROMOTION COMBOS =====
    {
        id: 'combo_promo_luxury',
        name: 'Promoção Luxo',
        description: 'Design premium para ofertas e descontos exclusivos',
        category: 'promotion',
        thumbnail: '#D4AF37',
        tags: ['luxo', 'exclusivo', 'premium'],
        layers: [
            {
                type: 'title',
                position: { x: 40, y: 120 },
                style: {
                    fontFamily: 'Bebas Neue',
                    fontSize: 72,
                    fontWeight: 400,
                    color: '#D4AF37',
                    lineHeight: 1,
                    align: 'left',
                    shadow: {
                        offsetX: 2,
                        offsetY: 2,
                        blur: 8,
                        color: 'rgba(0, 0, 0, 0.3)'
                    }
                },
                defaultText: '50% OFF'
            },
            {
                type: 'subtitle',
                position: { x: 40, y: 220 },
                style: {
                    fontFamily: 'Playfair Display',
                    fontSize: 28,
                    fontWeight: 400,
                    color: '#2C3E50',
                    lineHeight: 1.4,
                    align: 'left'
                },
                defaultText: 'Para seus sessões de terapia'
            },
            {
                type: 'cta',
                position: { x: 40, y: 320 },
                style: {
                    fontFamily: 'Montserrat',
                    fontSize: 16,
                    fontWeight: 700,
                    color: '#FFFFFF',
                    backgroundColor: '#2C3E50',
                    align: 'center',
                    lineHeight: 1.4
                },
                defaultText: 'Aproveite agora'
            }
        ]
    },

    {
        id: 'combo_promo_bold',
        name: 'Promoção Ousada',
        description: 'Design forte e chamativo para campanhas de ação rápida',
        category: 'promotion',
        thumbnail: '#FF4444',
        tags: ['urgência', 'ação', 'chamativo'],
        layers: [
            {
                type: 'title',
                position: { x: 50, y: 100 },
                style: {
                    fontFamily: 'Bebas Neue',
                    fontSize: 80,
                    fontWeight: 400,
                    color: '#FF4444',
                    lineHeight: 0.9,
                    align: 'center'
                },
                defaultText: 'HOJE É O DIA'
            },
            {
                type: 'subtitle',
                position: { x: 50, y: 220 },
                style: {
                    fontFamily: 'Montserrat',
                    fontSize: 24,
                    fontWeight: 600,
                    color: '#1A1A1A',
                    lineHeight: 1.5,
                    align: 'center'
                },
                defaultText: 'Vagas limitadas - Responda agora'
            },
            {
                type: 'cta',
                position: { x: 50, y: 320 },
                style: {
                    fontFamily: 'Montserrat',
                    fontSize: 20,
                    fontWeight: 800,
                    color: '#FFFFFF',
                    backgroundColor: '#FF4444',
                    align: 'center',
                    lineHeight: 1.5
                },
                defaultText: 'Reserve agora'
            }
        ]
    },

    // ===== THERAPY/WELLNESS COMBOS =====
    {
        id: 'combo_wellness_mindful',
        name: 'Bem-estar Mindful',
        description: 'Design calmo e centrado para conteúdo de bem-estar',
        category: 'wellness',
        thumbnail: '#7CB9A8',
        tags: ['calma', 'bem-estar', 'mindful'],
        layers: [
            {
                type: 'title',
                position: { x: 40, y: 110 },
                style: {
                    fontFamily: 'Playfair Display',
                    fontSize: 52,
                    fontWeight: 400,
                    color: '#4A6B5E',
                    lineHeight: 1.2,
                    align: 'left'
                },
                defaultText: 'Respire fundo'
            },
            {
                type: 'subtitle',
                position: { x: 40, y: 200 },
                style: {
                    fontFamily: 'Lato',
                    fontSize: 20,
                    fontWeight: 300,
                    color: '#7CB9A8',
                    lineHeight: 1.6,
                    align: 'left'
                },
                defaultText: 'Uma prática simples de meditação\npara seu dia a dia'
            },
            {
                type: 'cta',
                position: { x: 40, y: 320 },
                style: {
                    fontFamily: 'Montserrat',
                    fontSize: 16,
                    fontWeight: 600,
                    color: '#FFFFFF',
                    backgroundColor: '#7CB9A8',
                    align: 'center',
                    lineHeight: 1.4
                },
                defaultText: 'Saiba mais'
            }
        ]
    },

    {
        id: 'combo_wellness_energetic',
        name: 'Bem-estar Energético',
        description: 'Design vibrante para movimento, yoga e transformação',
        category: 'wellness',
        thumbnail: '#FF9F1C',
        tags: ['energia', 'transformação', 'movimento'],
        layers: [
            {
                type: 'title',
                position: { x: 50, y: 100 },
                style: {
                    fontFamily: 'Poppins',
                    fontSize: 60,
                    fontWeight: 900,
                    color: '#FF9F1C',
                    lineHeight: 1.1,
                    align: 'center',
                    shadow: {
                        offsetX: 0,
                        offsetY: 6,
                        blur: 16,
                        color: 'rgba(255, 159, 28, 0.3)'
                    }
                },
                defaultText: 'Mude sua vida'
            },
            {
                type: 'subtitle',
                position: { x: 50, y: 200 },
                style: {
                    fontFamily: 'Montserrat',
                    fontSize: 22,
                    fontWeight: 600,
                    color: '#1A1A1A',
                    lineHeight: 1.5,
                    align: 'center'
                },
                defaultText: 'Com yoga e terapia integrada'
            },
            {
                type: 'cta',
                position: { x: 50, y: 310 },
                style: {
                    fontFamily: 'Montserrat',
                    fontSize: 18,
                    fontWeight: 700,
                    color: '#FFFFFF',
                    backgroundColor: '#FF9F1C',
                    align: 'center',
                    lineHeight: 1.5
                },
                defaultText: 'Inicie sua jornada'
            }
        ]
    },

    // ===== IMPACT COMBOS =====
    {
        id: 'combo_impact_powerful',
        name: 'Impacto Poderoso',
        description: 'Design marcante para mensagens de transformação',
        category: 'impact',
        thumbnail: '#8B4789',
        tags: ['poderoso', 'transformação', 'impacto'],
        layers: [
            {
                type: 'title',
                position: { x: 40, y: 100 },
                style: {
                    fontFamily: 'Bebas Neue',
                    fontSize: 68,
                    fontWeight: 400,
                    color: '#FFFFFF',
                    lineHeight: 1,
                    align: 'left',
                    backgroundColor: '#8B4789',
                    shadow: {
                        offsetX: 0,
                        offsetY: 0,
                        blur: 20,
                        color: 'rgba(139, 71, 137, 0.5)'
                    }
                },
                defaultText: 'VOCÊ MERECE'
            },
            {
                type: 'subtitle',
                position: { x: 40, y: 200 },
                style: {
                    fontFamily: 'Inter',
                    fontSize: 22,
                    fontWeight: 500,
                    color: '#8B4789',
                    lineHeight: 1.6,
                    align: 'left'
                },
                defaultText: 'Viver uma vida plena e significativa.\nComece agora sua jornada.'
            },
            {
                type: 'cta',
                position: { x: 40, y: 320 },
                style: {
                    fontFamily: 'Montserrat',
                    fontSize: 16,
                    fontWeight: 700,
                    color: '#FFFFFF',
                    backgroundColor: '#8B4789',
                    align: 'center',
                    lineHeight: 1.4
                },
                defaultText: 'Conversar agora'
            }
        ]
    },

    {
        id: 'combo_impact_inspirational',
        name: 'Impacto Inspirador',
        description: 'Design inspirador para citações e histórias de sucesso',
        category: 'impact',
        thumbnail: '#E8B4D0',
        tags: ['inspiração', 'sucesso', 'motivação'],
        layers: [
            {
                type: 'title',
                position: { x: 50, y: 80 },
                style: {
                    fontFamily: 'Playfair Display',
                    fontSize: 44,
                    fontWeight: 700,
                    color: '#D4516A',
                    lineHeight: 1.3,
                    align: 'center',
                    shadow: {
                        offsetX: 0,
                        offsetY: 2,
                        blur: 8,
                        color: 'rgba(0, 0, 0, 0.1)'
                    }
                },
                defaultText: '"A cura começa com a auto-compaixão"'
            },
            {
                type: 'subtitle',
                position: { x: 50, y: 200 },
                style: {
                    fontFamily: 'Lato',
                    fontSize: 18,
                    fontWeight: 400,
                    color: '#5D5D5D',
                    lineHeight: 1.6,
                    align: 'center'
                },
                defaultText: 'Descubra como terapeutas estão\ntransformando vidas todos os dias'
            },
            {
                type: 'cta',
                position: { x: 50, y: 310 },
                style: {
                    fontFamily: 'Montserrat',
                    fontSize: 16,
                    fontWeight: 600,
                    color: '#FFFFFF',
                    backgroundColor: '#D4516A',
                    align: 'center',
                    lineHeight: 1.4
                },
                defaultText: 'Leia histórias reais'
            }
        ]
    },

    // ===== STORYTELLING COMBOS =====
    {
        id: 'combo_story_cinematic',
        name: 'História Cinemática',
        description: 'Design dramático para narrativas e casos de sucesso',
        category: 'storytelling',
        thumbnail: '#1A1A1A',
        tags: ['drama', 'cinemático', 'profundo'],
        layers: [
            {
                type: 'title',
                position: { x: 40, y: 120 },
                style: {
                    fontFamily: 'Montserrat',
                    fontSize: 54,
                    fontWeight: 900,
                    color: '#FFFFFF',
                    lineHeight: 1.2,
                    align: 'left',
                    shadow: {
                        offsetX: 0,
                        offsetY: 8,
                        blur: 24,
                        color: 'rgba(0, 0, 0, 0.8)'
                    }
                },
                defaultText: 'A História de Uma\nTransformação'
            },
            {
                type: 'subtitle',
                position: { x: 40, y: 260 },
                style: {
                    fontFamily: 'Lato',
                    fontSize: 20,
                    fontWeight: 300,
                    color: '#D0D0D0',
                    lineHeight: 1.6,
                    align: 'left'
                },
                defaultText: 'Como uma pessoa comum descobriu\no poder da terapia'
            },
            {
                type: 'cta',
                position: { x: 40, y: 370 },
                style: {
                    fontFamily: 'Montserrat',
                    fontSize: 16,
                    fontWeight: 700,
                    color: '#FFFFFF',
                    backgroundColor: 'rgba(255, 255, 255, 0.2)',
                    align: 'center',
                    lineHeight: 1.4,
                    strokeWidth: 2,
                    strokeColor: '#FFFFFF'
                },
                defaultText: 'Assistir agora'
            }
        ]
    },

    {
        id: 'combo_story_warm',
        name: 'História Acolhedora',
        description: 'Design aqueado para conexão e confiança',
        category: 'storytelling',
        thumbnail: '#D4A574',
        tags: ['acolhedor', 'confiança', 'conexão'],
        layers: [
            {
                type: 'title',
                position: { x: 40, y: 100 },
                style: {
                    fontFamily: 'Playfair Display',
                    fontSize: 50,
                    fontWeight: 700,
                    color: '#8B5A3C',
                    lineHeight: 1.2,
                    align: 'left'
                },
                defaultText: 'Uma Jornada de Cura'
            },
            {
                type: 'subtitle',
                position: { x: 40, y: 210 },
                style: {
                    fontFamily: 'Lato',
                    fontSize: 20,
                    fontWeight: 400,
                    color: '#7A6B63',
                    lineHeight: 1.7,
                    align: 'left'
                },
                defaultText: 'Encontre esperança e suporte no\ncaminho para a transformação pessoal'
            },
            {
                type: 'cta',
                position: { x: 40, y: 330 },
                style: {
                    fontFamily: 'Montserrat',
                    fontSize: 16,
                    fontWeight: 600,
                    color: '#FFFFFF',
                    backgroundColor: '#8B5A3C',
                    align: 'center',
                    lineHeight: 1.4
                },
                defaultText: 'Conheça nossa história'
            }
        ]
    }
];

// Category descriptions for UI
export const COMBO_CATEGORIES = {
    testimonial: { icon: '👥', label: 'Testemunhos', description: 'Depoimentos de clientes' },
    promotion: { icon: '🎉', label: 'Promoções', description: 'Ofertas e descontos' },
    therapy: { icon: '💆', label: 'Terapia', description: 'Conteúdo terapêutico' },
    wellness: { icon: '🧘', label: 'Bem-estar', description: 'Bem-estar e mindfulness' },
    impact: { icon: '⭐', label: 'Impacto', description: 'Mensagens de impacto' },
    storytelling: { icon: '📖', label: 'Histórias', description: 'Narrativas e casos' }
} as const;
