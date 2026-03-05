/**
 * 🎨 ELEMENT LIBRARY DATA
 * 
 * Biblioteca de stickers, ícones e ilustrações para o editor Canva.
 */

export interface ElementAsset {
    id: string;
    name: string;
    category: 'stickers' | 'icons' | 'shapes' | 'illustrations' | 'blobs';
    url?: string;
    svg?: string;
    previewUrl: string;
}

export const ELEMENT_CATEGORIES = [
    { id: 'stickers', label: 'Stickers', icon: '✨' },
    { id: 'icons', label: 'Ícones', icon: '🎨' },
    { id: 'shapes', label: 'Formas', icon: '📐' },
    { id: 'blobs', label: 'Blobs', icon: '☁️' },
];

export const ELEMENTS_DATA: ElementAsset[] = [
    // ===== BLOBS (Orgânicos) =====
    {
        id: 'blob-1',
        name: 'Organic Purple',
        category: 'blobs',
        previewUrl: 'https://images.unsplash.com/photo-1557683316-973673baf926?q=80&w=100&auto=format&fit=crop',
        url: 'https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/spline.svg'
    },
    {
        id: 'blob-2',
        name: 'Liquid Wave',
        category: 'blobs',
        previewUrl: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?q=80&w=100&auto=format&fit=crop',
        url: 'https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/waves.svg'
    },
    {
        id: 'blob-3',
        name: 'Abstract Cloud',
        category: 'blobs',
        previewUrl: 'https://images.unsplash.com/photo-1475924156736-498221a3b400?q=80&w=100&auto=format&fit=crop',
        url: 'https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/cloud-rain.svg'
    },

    // ===== STICKERS (Premium) =====
    {
        id: 'sticker-heart',
        name: 'Coração Aquarela',
        category: 'stickers',
        previewUrl: 'https://cdn-icons-png.flaticon.com/512/833/833472.png',
        url: 'https://cdn-icons-png.flaticon.com/512/833/833472.png'
    },
    {
        id: 'sticker-brain',
        name: 'Mente Brilhante',
        category: 'stickers',
        previewUrl: 'https://cdn-icons-png.flaticon.com/512/2040/2040652.png',
        url: 'https://cdn-icons-png.flaticon.com/512/2040/2040652.png'
    },
    {
        id: 'sticker-spark',
        name: 'Brilho',
        category: 'stickers',
        previewUrl: 'https://cdn-icons-png.flaticon.com/512/10551/10551891.png',
        url: 'https://cdn-icons-png.flaticon.com/512/10551/10551891.png'
    },
    {
        id: 'sticker-verified',
        name: 'Verificado',
        category: 'stickers',
        previewUrl: 'https://cdn-icons-png.flaticon.com/512/7641/7641727.png',
        url: 'https://cdn-icons-png.flaticon.com/512/7641/7641727.png'
    },
    {
        id: 'sticker-discount',
        name: 'Desconto %',
        category: 'stickers',
        previewUrl: 'https://cdn-icons-png.flaticon.com/512/5952/5952766.png',
        url: 'https://cdn-icons-png.flaticon.com/512/5952/5952766.png'
    },

    // ===== ICONS (Clean UI) =====
    {
        id: 'icon-check',
        name: 'Checkmark',
        category: 'icons',
        previewUrl: 'https://cdn-icons-png.flaticon.com/512/5610/5610944.png',
        url: 'https://cdn-icons-png.flaticon.com/512/5610/5610944.png'
    },
    {
        id: 'icon-star',
        name: 'Estrela',
        category: 'icons',
        previewUrl: 'https://cdn-icons-png.flaticon.com/512/1828/1828884.png',
        url: 'https://cdn-icons-png.flaticon.com/512/1828/1828884.png'
    },
    {
        id: 'icon-instagram',
        name: 'Instagram',
        category: 'icons',
        previewUrl: 'https://cdn-icons-png.flaticon.com/512/2111/2111463.png',
        url: 'https://cdn-icons-png.flaticon.com/512/2111/2111463.png'
    },
    {
        id: 'icon-whatsapp',
        name: 'WhatsApp',
        category: 'icons',
        previewUrl: 'https://cdn-icons-png.flaticon.com/512/733/733585.png',
        url: 'https://cdn-icons-png.flaticon.com/512/733/733585.png'
    },
    {
        id: 'icon-calendar',
        name: 'Agendamento',
        category: 'icons',
        previewUrl: 'https://cdn-icons-png.flaticon.com/512/2838/2838779.png',
        url: 'https://cdn-icons-png.flaticon.com/512/2838/2838779.png'
    },

    // ===== SHAPES (Geometric) =====
    {
        id: 'shape-circle-stroke',
        name: 'Círculo Outline',
        category: 'shapes',
        previewUrl: 'https://cdn-icons-png.flaticon.com/512/481/481065.png',
        url: 'https://cdn-icons-png.flaticon.com/512/481/481065.png'
    },
    {
        id: 'shape-rect-round',
        name: 'Retângulo Arredondado',
        category: 'shapes',
        previewUrl: 'https://cdn-icons-png.flaticon.com/512/2445/2445961.png',
        url: 'https://cdn-icons-png.flaticon.com/512/2445/2445961.png'
    }
];

export function getElementsByCategory(category: ElementAsset['category']): ElementAsset[] {
    return ELEMENTS_DATA.filter(e => e.category === category);
}
