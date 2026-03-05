
import { AgencyLayout } from '../types';

export const AGENCY_LAYOUTS: AgencyLayout[] = [
    // ===== FEED (1:1) =====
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
                    x: 540, y: 540, width: 900, height: 400,
                    fontFamily: 'Sora', fontSize: 80, fontWeight: 800,
                    align: 'center', color: '#FFFFFF', letterSpacing: -2, lineHeight: 1.1
                }
            }
        ]
    },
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
                    x: 100, y: 800, width: 400, height: 50,
                    fontFamily: 'Montserrat', fontSize: 24, fontWeight: 400,
                    align: 'left', color: '#D4AF37', textTransform: 'uppercase', letterSpacing: 4
                }
            },
            {
                role: 'headline',
                style: {
                    x: 100, y: 850, width: 880, height: 150,
                    fontFamily: 'Playfair Display', fontSize: 72, fontWeight: 700,
                    align: 'left', color: '#FFFFFF', lineHeight: 1.2
                }
            }
        ]
    },

    // ===== STORIES (9:16) =====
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
                    x: 100, y: 450, width: 880, height: 600,
                    fontFamily: 'Sora', fontSize: 96, fontWeight: 800,
                    align: 'left', color: '#FFFFFF', letterSpacing: -3, lineHeight: 1.05
                }
            },
            {
                role: 'cta',
                style: {
                    x: 540, y: 1700, width: 400, height: 60,
                    fontFamily: 'Inter', fontSize: 28, fontWeight: 600,
                    align: 'center', color: '#000000', backgroundColor: '#FFFFFF',
                    padding: 20, borderRadius: 50, textTransform: 'uppercase'
                }
            }
        ]
    },
    {
        id: 'story-bold-center',
        name: 'Impacto Central',
        category: 'bold',
        aspectRatio: '9:16',
        preview: '🔥',
        logoSlot: { x: 540, y: 1750, width: 140, height: 140, align: 'center' },
        textLayers: [
            {
                role: 'headline',
                style: {
                    x: 540, y: 960, width: 950, height: 800,
                    fontFamily: 'Anton', fontSize: 140, fontWeight: 400,
                    align: 'center', color: '#FFFFFF', textTransform: 'uppercase', lineHeight: 0.9,
                    shadow: { offsetX: 10, offsetY: 10, blur: 0, color: 'rgba(0,0,0,0.5)' }
                }
            }
        ]
    }
];
