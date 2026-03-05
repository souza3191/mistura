/**
 * 🚀 FLUX SCHNELL PROMPT OPTIMIZER
 * 
 * Otimizador especializado para o modelo Flux Schnell (Replicate)
 * 
 * CARACTERÍSTICAS DO FLUX SCHNELL:
 * - Ultra-rápido (1-4 inference steps)
 * - Excelente para fotorealismo
 * - Funciona melhor com prompts DIRETOS e DESCRITIVOS
 * - Não precisa de negative prompts complexos
 * - Prefere descrições naturais a listas de keywords
 * 
 * ESTRATÉGIA:
 * 1. Prompt NATURAL (como você descreveria a cena para um fotógrafo)
 * 2. Detalhes TÉCNICOS de fotografia (câmera, iluminação, composição)
 * 3. Estilo ESPECÍFICO (não genérico)
 * 4. SEM listas de keywords genéricas
 */

export interface FluxSchnellPromptOptions {
    basePrompt: string;
    style?: string;
    subject?: 'person' | 'product' | 'scene' | 'abstract' | 'portrait';
    mood?: 'dramatic' | 'calm' | 'energetic' | 'professional' | 'warm' | 'cold';
    lighting?: 'natural' | 'studio' | 'golden-hour' | 'dramatic' | 'soft' | 'neon' | 'butterfly';
    composition?: 'portrait' | 'landscape' | 'close-up' | 'wide-angle' | 'centered' | 'rule-of-thirds';
    context?: string; // Contexto do conteúdo (para análise semântica)
}

/**
 * Otimiza prompt especificamente para Flux Schnell
 */
export function optimizeForFluxSchnell(options: FluxSchnellPromptOptions): string {
    const {
        basePrompt,
        style = 'photorealistic',
        subject = 'scene',
        mood = 'professional',
        lighting = 'natural',
        composition = 'centered',
        context
    } = options;

    // PASSO 1: Construir descrição natural da cena
    let sceneDescription = basePrompt;

    // PASSO 2: Adicionar especificações técnicas de fotografia
    const technicalSpecs = buildTechnicalSpecs(subject, lighting, composition);

    // PASSO 3: Adicionar atmosfera e mood
    const atmosphereDesc = buildAtmosphere(mood, style);

    // PASSO 4: Montar prompt final (ordem importa!)
    const finalPrompt = `${sceneDescription}, ${technicalSpecs}, ${atmosphereDesc}`;

    return finalPrompt;
}

/**
 * Constrói especificações técnicas de fotografia
 */
function buildTechnicalSpecs(
    subject: string,
    lighting: string,
    composition: string
): string {
    const specs: string[] = [];

    // Câmera e lente (baseado no sujeito)
    switch (subject) {
        case 'person':
            specs.push('shot on Canon EOS R5, 85mm f/1.4 lens');
            specs.push('shallow depth of field');
            break;
        case 'product':
            specs.push('shot on Phase One XF, 80mm macro lens');
            specs.push('tack sharp focus');
            break;
        case 'scene':
            specs.push('shot on Sony A7R V, 24-70mm f/2.8 lens');
            specs.push('crisp detail throughout');
            break;
        case 'abstract':
            specs.push('shot on Hasselblad X2D, 55mm lens');
            specs.push('medium format clarity');
            break;
        case 'portrait':
            specs.push('shot on Hasselblad H6D-100c, 100mm f/2.2 lens');
            specs.push('perfect subject separation and creamy bokeh');
            specs.push('ultra-high fidelity skin textures');
            break;
    }

    // Iluminação
    switch (lighting) {
        case 'natural':
            specs.push('soft natural window light');
            specs.push('diffused shadows');
            break;
        case 'studio':
            specs.push('professional studio lighting setup');
            specs.push('three-point lighting');
            break;
        case 'golden-hour':
            specs.push('warm golden hour sunlight');
            specs.push('long soft shadows');
            break;
        case 'dramatic':
            specs.push('dramatic side lighting');
            specs.push('high contrast chiaroscuro');
            break;
        case 'soft':
            specs.push('soft diffused lighting');
            specs.push('minimal shadows');
            break;
        case 'neon':
            specs.push('vibrant neon lighting');
            specs.push('colorful light reflections');
            break;
        case 'butterfly':
            specs.push('high-end butterfly lighting setup');
            specs.push('flattering shadows, catchlights in eyes');
            specs.push('editorial beauty lighting');
            break;
    }

    // Composição
    switch (composition) {
        case 'portrait':
            specs.push('vertical portrait composition');
            break;
        case 'landscape':
            specs.push('wide landscape composition');
            break;
        case 'close-up':
            specs.push('intimate close-up framing');
            break;
        case 'wide-angle':
            specs.push('expansive wide-angle view');
            break;
        case 'centered':
            specs.push('symmetrical centered composition');
            break;
        case 'rule-of-thirds':
            specs.push('dynamic rule of thirds composition');
            break;
    }

    return specs.join(', ');
}

/**
 * Constrói descrição de atmosfera e estilo
 */
function buildAtmosphere(mood: string, style: string): string {
    const elements: string[] = [];

    // Mood/Atmosfera
    switch (mood) {
        case 'dramatic':
            elements.push('intense dramatic atmosphere');
            elements.push('high emotional impact');
            break;
        case 'calm':
            elements.push('serene peaceful atmosphere');
            elements.push('tranquil mood');
            break;
        case 'energetic':
            elements.push('dynamic energetic vibe');
            elements.push('vibrant atmosphere');
            break;
        case 'professional':
            elements.push('polished professional aesthetic');
            elements.push('clean corporate feel');
            break;
        case 'warm':
            elements.push('warm inviting atmosphere');
            elements.push('cozy comfortable mood');
            break;
        case 'cold':
            elements.push('cool minimalist atmosphere');
            elements.push('crisp modern feel');
            break;
    }

    // Estilo visual
    if (style.includes('photorealistic') || style.includes('realistic')) {
        elements.push('photorealistic quality');
        elements.push('lifelike textures and details');
    } else if (style.includes('cinematic')) {
        elements.push('cinematic film aesthetic');
        elements.push('movie-quality production value');
    } else if (style.includes('editorial')) {
        elements.push('high-end editorial photography');
        elements.push('magazine cover quality');
    } else if (style.includes('commercial')) {
        elements.push('premium commercial photography');
        elements.push('advertising campaign quality');
    } else {
        elements.push(style);
    }

    // Qualidade final
    elements.push('8K resolution');
    elements.push('professional color grading');

    return elements.join(', ');
}

/**
 * Analisa o contexto do conteúdo e sugere parâmetros otimizados
 */
export function analyzeContextForFlux(contentContext: string): Partial<FluxSchnellPromptOptions> {
    const lowerContext = contentContext.toLowerCase();

    // Detectar sujeito
    let subject: FluxSchnellPromptOptions['subject'] = 'scene';
    if (lowerContext.includes('pessoa') || lowerContext.includes('rosto') || lowerContext.includes('retrato') || lowerContext.includes('mulher') || lowerContext.includes('homem') || lowerContext.includes('criança') || lowerContext.includes('terapeuta') || lowerContext.includes('paciente')) {
        subject = 'person';
    } else if (lowerContext.includes('produto') || lowerContext.includes('objeto') || lowerContext.includes('livro') || lowerContext.includes('ferramenta')) {
        subject = 'product';
    } else if (lowerContext.includes('abstrato') || lowerContext.includes('conceito') || lowerContext.includes('mente') || lowerContext.includes('cérebro') || lowerContext.includes('pensamento')) {
        subject = 'abstract';
    }

    // Detectar mood (Expandido para TRG/Terapia)
    let mood: FluxSchnellPromptOptions['mood'] = 'professional';

    // Temas de Dor/Problema -> Dramático ou Frio
    if (lowerContext.includes('medo') || lowerContext.includes('pânico') || lowerContext.includes('terror') || lowerContext.includes('trauma') || lowerContext.includes('abuso') || lowerContext.includes('violência') || lowerContext.includes('grito') || lowerContext.includes('pesadelo')) {
        mood = 'dramatic';
    } else if (lowerContext.includes('depressão') || lowerContext.includes('tristeza') || lowerContext.includes('solidão') || lowerContext.includes('luto') || lowerContext.includes('frio') || lowerContext.includes('vazio') || lowerContext.includes('escuro')) {
        mood = 'cold'; // Novo: Para temas de tristeza profunda
    }
    // Temas de Ansiedade/Ação -> Energético (Tensão)
    else if (lowerContext.includes('ansiedade') || lowerContext.includes('estresse') || lowerContext.includes('correria') || lowerContext.includes('caos') || lowerContext.includes('pressão')) {
        mood = 'energetic'; // Usado aqui como "Alta Energia/Tensão"
    }
    // Temas de Cura/Bem-Estar -> Calmo ou Quente
    else if (lowerContext.includes('calma') || lowerContext.includes('paz') || lowerContext.includes('relaxamento') || lowerContext.includes('meditação') || lowerContext.includes('silêncio') || lowerContext.includes('equilíbrio')) {
        mood = 'calm';
    } else if (lowerContext.includes('acolhimento') || lowerContext.includes('conforto') || lowerContext.includes('amor') || lowerContext.includes('abraço') || lowerContext.includes('família') || lowerContext.includes('felicidade') || lowerContext.includes('gratidão') || lowerContext.includes('cura') || lowerContext.includes('superação')) {
        mood = 'warm';
    }
    // Temas Profissionais/Educação -> Profissional
    else if (lowerContext.includes('sucesso') || lowerContext.includes('foco') || lowerContext.includes('disciplina') || lowerContext.includes('estudo') || lowerContext.includes('carreira') || lowerContext.includes('dinheiro') || lowerContext.includes('meta')) {
        mood = 'professional';
    }

    // Detectar lighting (Sincronizado com o Mood)
    let lighting: FluxSchnellPromptOptions['lighting'] = 'natural';

    if (mood === 'dramatic') lighting = 'dramatic';
    else if (mood === 'cold') lighting = 'dramatic'; // Frio também pede luz dramática ou "cold" se tivesse
    else if (mood === 'warm') lighting = 'golden-hour';
    else if (mood === 'calm') lighting = 'soft';
    else if (mood === 'professional') lighting = 'studio';
    else if (mood === 'energetic') lighting = 'neon'; // Ou dramatic

    // Overrides específicos de iluminação
    if (lowerContext.includes('sol') || lowerContext.includes('manhã') || lowerContext.includes('amanhecer')) {
        lighting = 'golden-hour';
    } else if (lowerContext.includes('noite') || lowerContext.includes('lua') || lowerContext.includes('sombra')) {
        lighting = 'dramatic';
    }

    return { subject, mood, lighting };
}

/**
 * Exemplos de prompts otimizados para Flux Schnell
 */
export const FLUX_SCHNELL_EXAMPLES = {
    therapy_anxiety: {
        basePrompt: "A person sitting on a therapist's couch, looking contemplative and hopeful, modern minimalist therapy office with plants",
        style: 'photorealistic editorial',
        subject: 'person' as const,
        mood: 'calm' as const,
        lighting: 'soft' as const,
        composition: 'portrait' as const,
    },
    therapy_fear: {
        basePrompt: "A person facing their fear with determination, standing at the edge of a symbolic challenge, supportive environment",
        style: 'cinematic photorealistic',
        subject: 'person' as const,
        mood: 'dramatic' as const,
        lighting: 'dramatic' as const,
        composition: 'rule-of-thirds' as const,
    },
    wellness_calm: {
        basePrompt: "A serene meditation space with natural elements, soft textures, peaceful atmosphere, zen aesthetic",
        style: 'editorial photography',
        subject: 'scene' as const,
        mood: 'calm' as const,
        lighting: 'natural' as const,
        composition: 'centered' as const,
    },
    professional_corporate: {
        basePrompt: "A modern professional workspace, clean lines, minimalist design, natural light streaming through windows",
        style: 'commercial photography',
        subject: 'scene' as const,
        mood: 'professional' as const,
        lighting: 'natural' as const,
        composition: 'wide-angle' as const,
    },
};
