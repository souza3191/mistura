
export type StyleCategory = 'photorealistic' | 'digital_art' | 'animation';

export interface StylePreset {
    id: string;
    label: string;
    description: string;
    prompt: string;
    category: StyleCategory;
    previewImage?: string; // Optional: for future implementation of preview images
}

export const STYLE_CATEGORIES: { id: StyleCategory; label: string; icon: string; description: string }[] = [
    {
        id: 'photorealistic',
        label: 'Fotorrealismo',
        icon: '📷',
        description: 'Imagens que parecem fotos reais, ideais para produtos e retratos.'
    },
    {
        id: 'digital_art',
        label: 'Arte Digital',
        icon: '🎨',
        description: 'Ilustrações criativas, vibrantes e conceituais.'
    },
    {
        id: 'animation',
        label: 'Animação',
        icon: '🎬',
        description: 'Estilos 3D, Anime e cartoon para narrativas divertidas.'
    }
];

export const STYLE_PRESETS: StylePreset[] = [
    // === 1. FOTORREALISMO ===
    {
        id: 'photo_portrait',
        label: 'Retrato de Estúdio',
        description: 'Foco em pessoas com iluminação dramática e pele realista.',
        category: 'photorealistic',
        prompt: 'professional portrait photography, studio lighting setup, soft shadows, Canon EOSR5, 85mm f/1.2 portrait lens, bokeh background, natural skin tones, sharp eyes, professional headshot, cinematic atmosphere'
    },
    {
        id: 'photo_product',
        label: 'Produto Comercial',
        description: 'Clean e profissional para e-commerce e anúncios.',
        category: 'photorealistic',
        prompt: 'product photography, white seamless background, studio lighting, commercial quality, sharp focus, high-end advertising, professional e-commerce, Sony A7R V, macro lens f/2.8, pristine details'
    },
    {
        id: 'photo_cinematic',
        label: 'Cinematográfico',
        description: 'Cenas de filme com narrativa visual e color grading.',
        category: 'photorealistic',
        prompt: 'cinematic shot, movie still, dramatic lighting, anamorphic lens, film grain, professional color grading, 35mm film aesthetic, emotional atmosphere, Hollywood quality, shallow depth of field'
    },
    {
        id: 'photo_lifestyle',
        label: 'Lifestyle Natural',
        description: 'Momentos espontâneos com luz natural.',
        category: 'photorealistic',
        prompt: 'lifestyle photography, natural lighting, candid moment, golden hour, authentic emotion, high resolution, sharp focus, 35mm lens, contemporary aesthetic, magazine quality'
    },

    // === 2. ARTE DIGITAL ===
    {
        id: 'art_vibrant',
        label: 'Digital Vibrante',
        description: 'Cores intensas e composições modernas.',
        category: 'digital_art',
        prompt: 'digital art, vibrant colors, bold composition, trending on ArtStation, professional illustration, dynamic lighting, painterly style, rich textures, artistic masterpiece, creative concept'
    },
    {
        id: 'art_minimalist',
        label: 'Minimalista',
        description: 'Design clean, menos elementos, foco na forma.',
        category: 'digital_art',
        prompt: 'minimalist design, clean composition, negative space, limited color palette, modern aesthetic, Bauhaus-inspired, geometric simplicity, professional branding, Swiss design style'
    },
    {
        id: 'art_cyberpunk',
        label: 'Neon Cyberpunk',
        description: 'Futurista, neons e tecnologia.',
        category: 'digital_art',
        prompt: 'cyberpunk aesthetic, neon lighting, futuristic city, vibrant purple and cyan colors, high contrast, blade runner style, rainy streets, holographic elements, dystopian atmosphere'
    },
    {
        id: 'art_watercolor',
        label: 'Aquarela',
        description: 'Suave, artístico e delicado.',
        category: 'digital_art',
        prompt: 'watercolor painting, soft brush strokes, pastel colors, artistic, hand-painted style, gallery quality, delicate textures, fluid gradients, traditional medium aesthetic'
    },

    // === 3. ANIMAÇÃO ===
    {
        id: 'anim_3d_pixar',
        label: '3D Pixar Style',
        description: 'Estilo fofo e renderizado de alta qualidade.',
        category: 'animation',
        prompt: '3D render, Pixar style, Disney animation style, cute character design, expressive facial features, soft lighting, vibrant colors, high detail, octane render, 4k, smooth textures'
    },
    {
        id: 'anim_anime',
        label: 'Anime / Mangá',
        description: 'Traços japoneses, otaku e dinâmico.',
        category: 'animation',
        prompt: 'anime art style, manga illustration, vibrant colors, clean linework, Japanese animation aesthetic, studio quality, cel-shaded, expressive characters, dynamic composition, Makoto Shinkai style'
    },
    {
        id: 'anim_clay',
        label: 'Claymation (Massinha)',
        description: 'Estilo stop-motion tátil e divertido.',
        category: 'animation',
        prompt: 'claymation style, stop motion animation, plasticine texture, handmade look, Aardman style, soft studio lighting, tilt-shift effect, playful atmosphere, detailed texture'
    },
    {
        id: 'anim_2d_modern',
        label: '2D Moderno (Corporate)',
        description: 'Flat design moderno, bom para explicativos.',
        category: 'animation',
        prompt: 'modern 2D vector animation, flat design, corporate art style, clean lines, geometric shapes, vibrant solid colors, minimal shading, professional illustration, infographic style'
    }
];

export const getPresetsByCategory = (category: StyleCategory): StylePreset[] => {
    return STYLE_PRESETS.filter(p => p.category === category);
};
