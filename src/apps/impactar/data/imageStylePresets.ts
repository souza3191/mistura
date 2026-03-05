/**
 * 🎨 IMAGE STYLE PRESETS - 3 GRANDES CATEGORIAS
 * 
 * Estrutura simplificada:
 * 1. REALISMO - Fotografia profissional
 * 2. ARTE DIGITAL - Ilustração digital moderna
 * 3. ANIMAÇÃO - 3D e cartoon
 */

export interface ImageStylePreset {
    id: string;
    name: string;
    description: string;
    category: 'realismo' | 'arte-digital' | 'animacao';
    subcategory?: string; // Subcategoria opcional para organização
    fluxParams: {
        subject: 'person' | 'product' | 'scene' | 'abstract';
        mood: 'dramatic' | 'calm' | 'energetic' | 'professional' | 'warm' | 'cold';
        lighting: 'natural' | 'studio' | 'golden-hour' | 'dramatic' | 'soft' | 'neon';
        composition: 'portrait' | 'landscape' | 'close-up' | 'wide-angle' | 'centered' | 'rule-of-thirds';
    };
    stylePrompt: string;
    icon: string;
}

export const IMAGE_STYLE_PRESETS: ImageStylePreset[] = [
    // ═══════════════════════════════════════════════════════════════════
    // 📸 CATEGORIA 1: REALISMO (Fotografia Profissional)
    // ═══════════════════════════════════════════════════════════════════
    {
        id: 'foto-realista',
        name: 'Fotografia Realista',
        description: 'Foto profissional hiper-realista com iluminação cinematográfica',
        category: 'realismo',
        subcategory: 'Fotografia Clássica',
        fluxParams: {
            subject: 'person',
            mood: 'professional',
            lighting: 'studio',
            composition: 'rule-of-thirds'
        },
        stylePrompt: 'Cinematic professional photography, hyper-realistic, 8k resolution, Rembrandt lighting, shallow depth of field f/1.4, sharp focus on subject, masterpiece quality, shot on Sony A7R V',
        icon: '📸'
    },
    {
        id: 'foto-produto',
        name: 'Fotografia de Produto',
        description: 'Estilo comercial clean com foco no detalhe',
        category: 'realismo',
        subcategory: 'Fotografia Comercial',
        fluxParams: {
            subject: 'product',
            mood: 'professional',
            lighting: 'studio',
            composition: 'centered'
        },
        stylePrompt: 'Commercial product photography, studio lighting setup, white seamless background, ultra-sharp details, professional color grading, advertising quality, 8k',
        icon: '📦'
    },
    {
        id: 'golden-hour',
        name: 'Golden Hour',
        description: 'Luz dourada natural quente e cinematográfica',
        category: 'realismo',
        subcategory: 'Fotografia Natural',
        fluxParams: {
            subject: 'scene',
            mood: 'warm',
            lighting: 'golden-hour',
            composition: 'landscape'
        },
        stylePrompt: 'Golden hour photography, warm natural sunlight, soft rim lighting, cinematic color grading, atmospheric haze, dreamy bokeh, shot during magic hour, professional landscape photography',
        icon: '🌅'
    },
    {
        id: 'dramatico',
        name: 'Dramático',
        description: 'Alto contraste com sombras marcantes e impacto visual',
        category: 'realismo',
        subcategory: 'Fotografia Artística',
        fluxParams: {
            subject: 'person',
            mood: 'dramatic',
            lighting: 'dramatic',
            composition: 'close-up'
        },
        stylePrompt: 'Dramatic portrait photography, high contrast lighting, deep shadows, Rembrandt lighting technique, moody atmosphere, film noir aesthetic, professional studio setup, 8k',
        icon: '🎭'
    },

    // ═══════════════════════════════════════════════════════════════════
    // 🎨 CATEGORIA 2: ARTE DIGITAL (Ilustração Moderna)
    // ═══════════════════════════════════════════════════════════════════
    {
        id: 'arte-digital-vibrante',
        name: 'Arte Digital Vibrante',
        description: 'Ilustração digital moderna com cores saturadas',
        category: 'arte-digital',
        subcategory: 'Ilustração Comercial',
        fluxParams: {
            subject: 'abstract',
            mood: 'energetic',
            lighting: 'neon',
            composition: 'centered'
        },
        stylePrompt: 'Modern digital illustration, vibrant saturated colors, Artstation trending, smooth gradients, bold graphic design, commercial art quality, vector-inspired aesthetic',
        icon: '🎨'
    },
    {
        id: 'aquarela-digital',
        name: 'Aquarela Digital',
        description: 'Estilo aquarela artístico com texturas suaves',
        category: 'arte-digital',
        subcategory: 'Ilustração Artística',
        fluxParams: {
            subject: 'abstract',
            mood: 'calm',
            lighting: 'soft',
            composition: 'portrait'
        },
        stylePrompt: 'Digital watercolor illustration, soft brush strokes, pastel color palette, artistic texture, hand-painted aesthetic, dreamy atmosphere, high-end editorial illustration',
        icon: '🖌️'
    },
    {
        id: 'minimalista',
        name: 'Design Minimalista',
        description: 'Composição limpa com foco em formas e cores',
        category: 'arte-digital',
        subcategory: 'Design Gráfico',
        fluxParams: {
            subject: 'abstract',
            mood: 'professional',
            lighting: 'soft',
            composition: 'centered'
        },
        stylePrompt: 'Minimalist graphic design, clean composition, bold solid colors, geometric shapes, negative space, modern Scandinavian aesthetic, flat design, high-end branding quality',
        icon: '⬜'
    },
    {
        id: 'neon-cyberpunk',
        name: 'Neon/Cyberpunk',
        description: 'Estilo futurista com luzes neon vibrantes',
        category: 'arte-digital',
        subcategory: 'Arte Conceitual',
        fluxParams: {
            subject: 'scene',
            mood: 'dramatic',
            lighting: 'neon',
            composition: 'wide-angle'
        },
        stylePrompt: 'Cyberpunk digital art, neon lights, futuristic atmosphere, vibrant purple and cyan color scheme, high contrast, sci-fi aesthetic, Blade Runner inspired, concept art quality',
        icon: '🌃'
    },

    // ═══════════════════════════════════════════════════════════════════
    // 🎬 CATEGORIA 3: ANIMAÇÃO (3D e Cartoon)
    // ═══════════════════════════════════════════════════════════════════
    {
        id: 'pixar-3d',
        name: 'Animação 3D (Pixar)',
        description: 'Estilo Pixar/Disney com personagens expressivos',
        category: 'animacao',
        subcategory: 'Animação 3D',
        fluxParams: {
            subject: 'person',
            mood: 'energetic',
            lighting: 'soft',
            composition: 'portrait'
        },
        stylePrompt: 'Pixar-style 3D animation, expressive character design, vibrant colors, soft volumetric lighting, subsurface scattering, Octane render, Disney quality, high detail',
        icon: '🎬'
    },
    {
        id: 'anime-manga',
        name: 'Anime/Mangá',
        description: 'Estilo anime japonês moderno e detalhado',
        category: 'animacao',
        subcategory: 'Animação 2D',
        fluxParams: {
            subject: 'person',
            mood: 'dramatic',
            lighting: 'dramatic',
            composition: 'close-up'
        },
        stylePrompt: 'Modern anime art style, detailed character design, cel-shaded coloring, dynamic composition, Studio Ghibli inspired, high-quality manga illustration, vibrant colors',
        icon: '👁️'
    },
    {
        id: 'cartoon-flat',
        name: 'Cartoon Flat',
        description: 'Desenho estilizado com cores chapadas e linhas marcantes',
        category: 'animacao',
        subcategory: 'Cartoon 2D',
        fluxParams: {
            subject: 'abstract',
            mood: 'energetic',
            lighting: 'soft',
            composition: 'centered'
        },
        stylePrompt: 'Flat cartoon illustration, bold outlines, solid colors, playful character design, vector art aesthetic, modern kids book illustration style, vibrant and fun',
        icon: '🎠'
    },
    {
        id: 'claymation',
        name: 'Claymation/Stop-Motion',
        description: 'Estilo massinha com textura tátil e charme artesanal',
        category: 'animacao',
        subcategory: 'Animação 3D',
        fluxParams: {
            subject: 'product',
            mood: 'warm',
            lighting: 'studio',
            composition: 'centered'
        },
        stylePrompt: 'Claymation style, stop-motion animation aesthetic, tactile clay texture, handcrafted feel, soft studio lighting, Aardman Animations inspired, charming and whimsical',
        icon: '🧱'
    }
];

// ═══════════════════════════════════════════════════════════════════
// 🔧 HELPER FUNCTIONS
// ═══════════════════════════════════════════════════════════════════

export function getPresetById(id: string): ImageStylePreset | undefined {
    return IMAGE_STYLE_PRESETS.find(preset => preset.id === id);
}

export function getPresetsByCategory(category: 'realismo' | 'arte-digital' | 'animacao'): ImageStylePreset[] {
    return IMAGE_STYLE_PRESETS.filter(preset => preset.category === category);
}

export function getAllCategories(): Array<{ id: string; name: string; icon: string; description: string }> {
    return [
        {
            id: 'realismo',
            name: 'Realismo',
            icon: '📸',
            description: 'Fotografia profissional hiper-realista'
        },
        {
            id: 'arte-digital',
            name: 'Arte Digital',
            icon: '🎨',
            description: 'Ilustração digital moderna e sofisticada'
        },
        {
            id: 'animacao',
            name: 'Animação',
            icon: '🎬',
            description: '3D, anime, cartoon e stop-motion'
        }
    ];
}

export function extractFluxParams(styleInput: string): Partial<ImageStylePreset['fluxParams']> | null {
    const preset = IMAGE_STYLE_PRESETS.find(p => p.id === styleInput);
    if (preset) return preset.fluxParams;

    // Fallback detection
    const params: Partial<ImageStylePreset['fluxParams']> = {};
    const lowerInput = styleInput.toLowerCase();

    if (lowerInput.includes('person')) params.subject = 'person';
    if (lowerInput.includes('dramatic')) params.mood = 'dramatic';
    if (lowerInput.includes('studio')) params.lighting = 'studio';

    return Object.keys(params).length > 0 ? params : null;
}
