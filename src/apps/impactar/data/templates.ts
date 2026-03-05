import { Template, CanvasElement } from '../types';

/**
 * 🎨 TEMPLATE LIBRARY
 * 
 * Biblioteca de templates prontos para o editor Canva.
 * Cada template define o tamanho do canvas e todos os elementos iniciais.
 */

export const TEMPLATES: Template[] = [
    // ===== SOCIAL POST (1080x1080) =====
    {
        id: 'quote-minimal',
        name: 'Citação Minimalista',
        category: 'social',
        thumbnail: 'https://images.unsplash.com/photo-1499209974431-9dac3adaf471?q=80&w=200&auto=format&fit=crop',
        width: 1080,
        height: 1080,
        elements: [
            {
                type: 'shape',
                zIndex: 0,
                data: {
                    id: 'bg-shape',
                    type: 'rectangle',
                    x: 0,
                    y: 0,
                    width: 1080,
                    height: 1080,
                    rotation: 0,
                    fillColor: '#F5EFE6',
                    strokeColor: 'transparent',
                    strokeWidth: 0,
                    opacity: 100
                }
            },
            {
                type: 'text',
                zIndex: 1,
                data: {
                    id: 'quote-text',
                    text: '"A jornada de mil milhas começa com um único passo."',
                    x: 140,
                    y: 400,
                    width: 800,
                    height: 200,
                    rotation: 0,
                    fontFamily: 'Playfair Display',
                    fontSize: 64,
                    fontWeight: 700,
                    lineHeight: 1.2,
                    letterSpacing: 0,
                    color: '#4A5568',
                    backgroundColor: 'transparent',
                    padding: 0,
                    align: 'center',
                    italic: true
                } as any
            },
            {
                type: 'text',
                zIndex: 2,
                data: {
                    id: 'author-text',
                    text: '— Lao Tzu',
                    x: 140,
                    y: 650,
                    width: 800,
                    height: 50,
                    rotation: 0,
                    fontFamily: 'Nunito Sans',
                    fontSize: 32,
                    fontWeight: 400,
                    lineHeight: 1,
                    letterSpacing: 2,
                    color: '#A0AEC0',
                    backgroundColor: 'transparent',
                    padding: 0,
                    align: 'center',
                    uppercase: true
                } as any
            }
        ]
    },
    {
        id: 'sale-promo',
        name: 'Promoção Flash',
        category: 'ad',
        thumbnail: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?q=80&w=200&auto=format&fit=crop',
        width: 1080,
        height: 1080,
        elements: [
            {
                type: 'shape',
                zIndex: 0,
                data: {
                    id: 'bg-promo',
                    type: 'rectangle',
                    x: 0,
                    y: 0,
                    width: 1080,
                    height: 1080,
                    rotation: 0,
                    fillColor: '#E53E3E',
                    strokeColor: 'transparent',
                    strokeWidth: 0,
                    opacity: 100
                }
            },
            {
                type: 'text',
                zIndex: 1,
                data: {
                    id: 'title-promo',
                    text: 'OFERTA RELÂMPAGO',
                    x: 90,
                    y: 200,
                    width: 900,
                    height: 120,
                    rotation: 0,
                    fontFamily: 'Inter',
                    fontSize: 96,
                    fontWeight: 900,
                    lineHeight: 1,
                    letterSpacing: -2,
                    color: '#FFFFFF',
                    backgroundColor: 'transparent',
                    padding: 0,
                    align: 'center',
                    uppercase: true
                } as any
            },
            {
                type: 'shape',
                zIndex: 2,
                data: {
                    id: 'badge-promo',
                    type: 'circle',
                    x: 390,
                    y: 400,
                    width: 300,
                    height: 300,
                    rotation: 0,
                    fillColor: '#F6E05E',
                    strokeColor: '#FFFFFF',
                    strokeWidth: 8,
                    opacity: 100
                }
            },
            {
                type: 'text',
                zIndex: 3,
                data: {
                    id: 'pct-promo',
                    text: '50%',
                    x: 390,
                    y: 450,
                    width: 300,
                    height: 100,
                    rotation: 0,
                    fontFamily: 'Inter',
                    fontSize: 120,
                    fontWeight: 900,
                    lineHeight: 1,
                    letterSpacing: 0,
                    color: '#E53E3E',
                    backgroundColor: 'transparent',
                    padding: 0,
                    align: 'center'
                } as any
            },
            {
                type: 'text',
                zIndex: 4,
                data: {
                    id: 'off-promo',
                    text: 'OFF',
                    x: 390,
                    y: 580,
                    width: 300,
                    height: 50,
                    rotation: 0,
                    fontFamily: 'Inter',
                    fontSize: 48,
                    fontWeight: 700,
                    lineHeight: 1,
                    letterSpacing: 4,
                    color: '#E53E3E',
                    backgroundColor: 'transparent',
                    padding: 0,
                    align: 'center',
                    uppercase: true
                } as any
            }
        ]
    },

    // ===== STORY (1080x1920) =====
    {
        id: 'therapy-story',
        name: 'Dica de Terapia',
        category: 'story',
        thumbnail: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=200&auto=format&fit=crop',
        width: 1080,
        height: 1920,
        elements: [
            {
                type: 'image',
                zIndex: 0,
                data: {
                    id: 'bg-image',
                    src: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=1080&auto=format&fit=crop',
                    x: 0,
                    y: 0,
                    width: 1080,
                    height: 1920,
                    rotation: 0,
                    opacity: 100,
                    filter: {
                        brightness: 70,
                        contrast: 100,
                        saturate: 80,
                        blur: 5,
                        overlayColor: 'rgba(0,0,0,0.3)'
                    }
                }
            },
            {
                type: 'shape',
                zIndex: 1,
                data: {
                    id: 'card-overlay',
                    type: 'rectangle',
                    x: 100,
                    y: 600,
                    width: 880,
                    height: 700,
                    rotation: 0,
                    fillColor: 'rgba(255, 255, 255, 0.9)',
                    strokeColor: 'transparent',
                    strokeWidth: 0,
                    opacity: 100,
                    borderRadius: 40
                }
            },
            {
                type: 'text',
                zIndex: 2,
                data: {
                    id: 'tip-label',
                    text: 'DICA DO DIA',
                    x: 140,
                    y: 660,
                    width: 800,
                    height: 40,
                    rotation: 0,
                    fontFamily: 'Nunito Sans',
                    fontSize: 28,
                    fontWeight: 800,
                    lineHeight: 1,
                    letterSpacing: 4,
                    color: '#A3B899',
                    backgroundColor: 'transparent',
                    padding: 0,
                    align: 'center',
                    uppercase: true
                } as any
            },
            {
                type: 'text',
                zIndex: 3,
                data: {
                    id: 'tip-content',
                    text: 'Respira. Não é o fim do mundo, é apenas um momento difícil. Você é mais forte do que acredita.',
                    x: 160,
                    y: 750,
                    width: 760,
                    height: 400,
                    rotation: 0,
                    fontFamily: 'Playfair Display',
                    fontSize: 56,
                    fontWeight: 700,
                    lineHeight: 1.3,
                    letterSpacing: 0,
                    color: '#4A5568',
                    backgroundColor: 'transparent',
                    padding: 0,
                    align: 'center'
                } as any
            }
        ]
    }
];

export function getTemplatesByCategory(category: Template['category']): Template[] {
    return TEMPLATES.filter(t => t.category === category);
}

export function getTemplateById(id: string): Template | undefined {
    return TEMPLATES.find(t => t.id === id);
}
