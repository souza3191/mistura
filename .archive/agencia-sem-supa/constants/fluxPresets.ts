/**
 * Optimized Visual Style Presets for Flux Image Generation Models
 * Based on dual-encoder architecture (T5 + CLIP)
 */

export interface VisualStylePreset {
    id: string;
    label: string;
    description: string;
    prompt: string;
    category: 'photography' | '3d' | 'art' | 'design';
    bestFor: 'schnell' | 'dev' | 'both';
}

export const FLUX_VISUAL_PRESETS: VisualStylePreset[] = [
    // === PHOTOGRAPHY PRESETS ===
    {
        id: 'fotografia_realista',
        label: '📸 Fotografia Realista',
        description: 'Fotos ultra-realistas com qualidade DSLR profissional',
        prompt: 'raw photo, DSLR photograph, professional photography, Canon EOSR5, 85mm f/1.4 lens, 8K resolution, natural lighting, sharp focus, ultra-realistic, crisp details, professional quality',
        category: 'photography',
        bestFor: 'dev' // Dev é melhor para pessoas e realismo
    },
    {
        id: 'produto_comercial',
        label: '🛍️ Fotografia de Produto',
        description: 'Produtos comerciais com fundo limpo e iluminação profissional',
        prompt: 'product photography, white seamless background, studio lighting, commercial quality, sharp focus, high-end advertising, professional e-commerce, Sony A7R V, macro lens f/2.8, pristine details',
        category: 'photography',
        bestFor: 'both'
    },
    {
        id: 'retrato_studio',
        label: '👤 Retrato de Estúdio',
        description: 'Retratos profissionais com iluminação cinematográfica',
        prompt: 'professional portrait photography, studio lighting setup, soft shadows, Canon EOSR5, 85mm f/1.2 portrait lens, bokeh background, natural skin tones, sharp eyes, professional headshot, cinematic atmosphere',
        category: 'photography',
        bestFor: 'dev' // Dev é superior para rostos
    },
    {
        id: 'cinematico',
        label: '🎬 Cinematográfico',
        description: 'Estilo de cinema com grão de filme e cores profissionais',
        prompt: 'cinematic shot, movie still, dramatic lighting, anamorphic lens, film grain, professional color grading, 35mm film aesthetic, emotional atmosphere, Hollywood quality, shallow depth of field',
        category: 'photography',
        bestFor: 'dev'
    },

    // === 3D & RENDER PRESETS ===
    {
        id: 'ilustracao_3d',
        label: '🎨 Ilustração 3D Premium',
        description: 'Renders 3D de alta qualidade com acabamento profissional',
        prompt: 'high-quality 3D render, Octane render, Blender, Cinema 4D, studio lighting, polished surfaces, smooth textures, professional 3D art, physically based rendering, ray tracing, vibrant colors',
        category: '3d',
        bestFor: 'schnell' // Schnell é melhor para objetos inorgânicos
    },
    {
        id: 'isometrico',
        label: '📐 Design Isométrico',
        description: 'Ilustrações isométricas limpas e modernas',
        prompt: 'isometric illustration, isometric view, clean geometric shapes, vibrant flat colors, modern design, vector-style 3D, professional game art, smooth edges, minimalist aesthetic',
        category: '3d',
        bestFor: 'schnell'
    },

    // === ARTISTIC PRESETS ===
    {
        id: 'arte_digital',
        label: '🎨 Arte Digital Vibrante',
        description: 'Ilustração digital com cores intensas e composição dinâmica',
        prompt: 'digital art, vibrant colors, bold composition, trending on ArtStation, professional illustration, dynamic lighting, painterly style, rich textures, artistic masterpiece',
        category: 'art',
        bestFor: 'both'
    },
    {
        id: 'estilo_anime',
        label: '⭐ Anime/Mangá',
        description: 'Estilo de animação japonesa com linhas limpas',
        prompt: 'anime art style, manga illustration, vibrant colors, clean linework, Japanese animation aesthetic, studio quality, cel-shaded, expressive characters, dynamic composition',
        category: 'art',
        bestFor: 'dev'
    },
    {
        id: 'aquarela',
        label: '🖌️ Aquarela Artística',
        description: 'Pintura em aquarela com traços suaves e cores pastéis',
        prompt: 'watercolor painting, soft brush strokes, pastel colors, artistic, hand-painted style, gallery quality, delicate textures, fluid gradients, traditional medium aesthetic',
        category: 'art',
        bestFor: 'dev'
    },
    {
        id: 'pintura_oleo',
        label: '🎨 Pintura a Óleo',
        description: 'Estilo de pintura clássica a óleo com textura rica',
        prompt: 'oil painting, classical art style, rich textures, thick brushstrokes, museum quality, Rembrandt lighting, traditional painting techniques, impasto texture, fine art aesthetic',
        category: 'art',
        bestFor: 'dev'
    },

    // === DESIGN PRESETS ===
    {
        id: 'minimalista',
        label: '⚪ Design Minimalista',
        description: 'Composição clean com espaços negativos e paleta limitada',
        prompt: 'minimalist design, clean composition, negative space, limited color palette, modern aesthetic, Bauhaus-inspired, geometric simplicity, professional branding, Swiss design style',
        category: 'design',
        bestFor: 'schnell'
    },
    {
        id: 'neon_cyberpunk',
        label: '🌃 Neon Cyberpunk',
        description: 'Estética futurista com neons vibrantes e alta tecnologia',
        prompt: 'cyberpunk aesthetic, neon lighting, futuristic city, vibrant purple and cyan colors, high contrast, blade runner style, rainy streets, holographic elements, dystopian atmosphere',
        category: 'design',
        bestFor: 'dev'
    },
    {
        id: 'dark_moody',
        label: '🌑 Dark & Moody',
        description: 'Atmosfera sombria com sombras dramáticas',
        prompt: 'dark moody aesthetic, dramatic shadows, low-key lighting, cinematic atmosphere, emotional intensity, high contrast, noir style, mysterious ambiance, chiaroscuro',
        category: 'design',
        bestFor: 'dev'
    },
    {
        id: 'pastel_dreamy',
        label: '🌸 Pastel Sonhador',
        description: 'Cores pastéis suaves com atmosfera onírica',
        prompt: 'dreamy pastel aesthetic, soft colors, ethereal atmosphere, gentle lighting, whimsical mood, fairy tale style, kawaii elements, cotton candy colors, peaceful ambiance',
        category: 'design',
        bestFor: 'both'
    },
    {
        id: 'vintage_retro',
        label: '📻 Vintage Retrô',
        description: 'Estética dos anos 70-80 com texturas vintage',
        prompt: 'vintage aesthetic, retro style, 1970s 1980s vibe, faded colors, film grain, nostalgic atmosphere, old photograph look, warm tones, vintage typography',
        category: 'design',
        bestFor: 'both'
    },
    {
        id: 'flat_design',
        label: '📱 Flat Design Moderno',
        description: 'Design plano com cores sólidas e formas geométricas',
        prompt: 'flat design, vector illustration, solid colors, geometric shapes, modern UI aesthetic, material design, clean lines, professional branding, minimalist icons',
        category: 'design',
        bestFor: 'schnell'
    }
];

/**
 * Get preset by ID
 */
export const getPresetById = (id: string): VisualStylePreset | undefined => {
    return FLUX_VISUAL_PRESETS.find(preset => preset.id === id);
};

/**
 * Get presets by category
 */
export const getPresetsByCategory = (category: VisualStylePreset['category']): VisualStylePreset[] => {
    return FLUX_VISUAL_PRESETS.filter(preset => preset.category === category);
};

/**
 * Get recommended presets for a specific Flux model
 */
export const getPresetsForModel = (modelType: 'schnell' | 'dev'): VisualStylePreset[] => {
    return FLUX_VISUAL_PRESETS.filter(preset => preset.bestFor === modelType || preset.bestFor === 'both');
};
