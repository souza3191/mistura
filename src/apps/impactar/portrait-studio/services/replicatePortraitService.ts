import { PortraitState, PortraitGeneratedItem, PortraitReferenceImage } from '../types/portraitTypes';
import { callReplicate } from '../../services/apiService';

// Pricing estimates (as of late 2024)
const USD_TO_BRL_RATE = 5.70;

// Costos por imagem em USD (estimados)
const COST_REALVISXL_IP_ADAPTER_USD = 0.020; // $0.015 - $0.025
const COST_JUGGERNAUT_CONTROLNET_USD = 0.020; // $0.015 - $0.025
const COST_JUGGERNAUT_IMG2IMG_USD = 0.011; // $0.007 - $0.015
const COST_FLUX_SCHNELL_USD = 0.003; // Muito barato
const COST_SDXL_TURBO_USD = 0.001; // Extremely cheap
const COST_PLAYGROUND_V25_USD = 0.005; // Standard SDXL cost
const COST_JUGGERNAUT_XL_V9_USD = 0.008; // Standard SDXL run

// Helper para converter base64 para formato de upload
const base64ToReplicateFormat = (base64String: string): string => {
    const [header, data] = base64String.split(',');
    const mimeType = header.match(/:(.*?);/)?.[1] || 'image/png';

    // Replicate aceita base64 com data URI ou URL
    // Para simplificar, vamos usar data URI
    return `data:${mimeType};base64,${data}`;
};

// Helper para processar saída do Replicate
const processReplicateOutput = (
    output: string | string[],
    prompt: string,
    model: string,
    cost: number
): PortraitGeneratedItem[] => {
    const images = Array.isArray(output) ? output : [output];

    return images.map((img, index) => ({
        id: `portrait-replicate-${Date.now()}-${index}`,
        image: img,
        prompt,
        cost,
        model,
        timestamp: Date.now()
    }));
};

// Converter aspect ratio para formato do Replicate
const convertAspectRatio = (aspectRatio: string): string => {
    const aspectMap: Record<string, string> = {
        '1:1': '1:1',
        '9:16': '9:16',
        '16:9': '16:9',
        '4:3': '4:3',
        '3:4': '3:4'
    };
    return aspectMap[aspectRatio] || '1:1';
};

/**
 * Gerar retrato usando RealVisXL v4 com IP-Adapter
 * Melhor opção para manter a identidade da pessoa em um novo estilo/cenário
 */
export const generatePortraitWithRealVisXL = async (
    state: PortraitState,
    numberOfImages: number = 2
): Promise<PortraitGeneratedItem[]> => {
    try {
        const { prompt, referencePhoto, aspectRatio, useBokeh, useCinematic } = state;

        if (!referencePhoto) {
            throw new Error("RealVisXL IP-Adapter requer uma foto de referência");
        }

        // Converter imagem para formato do Replicate
        const imageInput = base64ToReplicateFormat(referencePhoto.base64);

        // Construir prompt com efeitos
        let finalPrompt = prompt;
        const effects = [];
        if (useBokeh) effects.push("beautiful bokeh background");
        if (useCinematic) effects.push("cinematic quality with dramatic lighting and composition");

        if (effects.length > 0) {
            finalPrompt = `${prompt}, ${effects.join(', ')}`;
        }

        // Calcular custo
        const costPerImage = COST_REALVISXL_IP_ADAPTER_USD * USD_TO_BRL_RATE;
        const totalCost = costPerImage * numberOfImages;

        // Preparar input para o modelo
        const input: any = {
            prompt: finalPrompt,
            image: imageInput,
            num_outputs: numberOfImages,
            aspect_ratio: convertAspectRatio(aspectRatio),
            ip_adapter_scale: 0.9, // Alta fidelidade ao rosto
            guidance_scale: 7.5,
            num_inference_steps: 30,
            negative_prompt: "ugly, blurry, low quality, distorted, deformed, disfigured, bad anatomy, watermark, signature, text, letters, words, writing, typography, captions, labels"
        };

        console.log(`[Replicate Portrait] Gerando com RealVisXL IP-Adapter:`, input);

        // Chamar Replicate
        const output = await callReplicate('replicate/realvisxl-v4-ip-adapter', input);

        // Processar resultado
        const results = processReplicateOutput(output, prompt, 'RealVisXL v4 IP-Adapter', totalCost);

        if (results.length === 0) {
            throw new Error("A geração não produziu nenhuma imagem");
        }

        return results;

    } catch (error: any) {
        console.error('[RealVisXL IP-Adapter Error]', error);
        throw new Error(`Erro ao gerar retrato com RealVisXL: ${error.message}`);
    }
};

/**
 * Gerar retrato usando Juggernaut XL com ControlNet Face ID
 * Melhor opção para manter a pose e expressão facial exatas
 */
export const generatePortraitWithJuggernautControlNet = async (
    state: PortraitState,
    numberOfImages: number = 2
): Promise<PortraitGeneratedItem[]> => {
    try {
        const { prompt, referencePhoto, aspectRatio, useBokeh, useCinematic } = state;

        if (!referencePhoto) {
            throw new Error("Juggernaut ControlNet Face ID requer uma foto de referência");
        }

        // Converter imagem para formato do Replicate
        const imageInput = base64ToReplicateFormat(referencePhoto.base64);

        // Construir prompt com efeitos
        let finalPrompt = prompt;
        const effects = [];
        if (useBokeh) effects.push("beautiful bokeh background");
        if (useCinematic) effects.push("cinematic quality with dramatic lighting and composition");

        if (effects.length > 0) {
            finalPrompt = `${prompt}, ${effects.join(', ')}`;
        }

        // Calcular custo
        const costPerImage = COST_JUGGERNAUT_CONTROLNET_USD * USD_TO_BRL_RATE;
        const totalCost = costPerImage * numberOfImages;

        // Preparar input para o modelo
        const input: any = {
            prompt: finalPrompt,
            image: imageInput,
            num_outputs: numberOfImages,
            aspect_ratio: convertAspectRatio(aspectRatio),
            controlnet_conditioning_scale: 0.9, // Alta fidelidade à estrutura facial
            guidance_scale: 7.5,
            num_inference_steps: 30,
            negative_prompt: "ugly, blurry, low quality, distorted, deformed, disfigured, bad anatomy, watermark, signature, text, letters, words, writing, typography, captions, labels"
        };

        console.log(`[Replicate Portrait] Gerando com Juggernaut ControlNet Face ID:`, input);

        // Chamar Replicate
        const output = await callReplicate('replicate/juggernaut-xl-v9-controlnet-face-id', input);

        // Processar resultado
        const results = processReplicateOutput(output, prompt, 'Juggernaut XL v9 ControlNet Face ID', totalCost);

        if (results.length === 0) {
            throw new Error("A geração não produziu nenhuma imagem");
        }

        return results;

    } catch (error: any) {
        console.error('[Juggernaut ControlNet Error]', error);
        throw new Error(`Erro ao gerar retrato com Juggernaut ControlNet: ${error.message}`);
    }
};

/**
 * Gerar retrato usando Juggernaut XL com Image-to-Image (img2img)
 * Opção clássica para reinterpretação artística da foto original
 */
export const generatePortraitWithJuggernautImg2Img = async (
    state: PortraitState,
    numberOfImages: number = 2
): Promise<PortraitGeneratedItem[]> => {
    try {
        const { prompt, referencePhoto, aspectRatio, useBokeh, useCinematic } = state;

        if (!referencePhoto) {
            throw new Error("Juggernaut img2img requer uma foto de referência");
        }

        // Converter imagem para formato do Replicate
        const imageInput = base64ToReplicateFormat(referencePhoto.base64);

        // Construir prompt com efeitos
        let finalPrompt = prompt;
        const effects = [];
        if (useBokeh) effects.push("beautiful bokeh background");
        if (useCinematic) effects.push("cinematic quality with dramatic lighting and composition");

        if (effects.length > 0) {
            finalPrompt = `${prompt}, ${effects.join(', ')}`;
        }

        // Calcular custo
        const costPerImage = COST_JUGGERNAUT_IMG2IMG_USD * USD_TO_BRL_RATE;
        const totalCost = costPerImage * numberOfImages;

        // Preparar input para o modelo
        const input: any = {
            prompt: finalPrompt,
            image: imageInput,
            num_outputs: numberOfImages,
            aspect_ratio: convertAspectRatio(aspectRatio),
            strength: 0.75, // 75% novo, 25% baseado na original
            guidance_scale: 7.5,
            num_inference_steps: 30,
            negative_prompt: "ugly, blurry, low quality, distorted, deformed, disfigured, bad anatomy, watermark, signature, text, letters, words, writing, typography, captions, labels"
        };

        console.log(`[Replicate Portrait] Gerando com Juggernaut img2img:`, input);

        // Chamar Replicate
        const output = await callReplicate('replicate/juggernaut-xl-v9', input);

        // Processar resultado
        const results = processReplicateOutput(output, prompt, 'Juggernaut XL v9 img2img', totalCost);

        if (results.length === 0) {
            throw new Error("A geração não produziu nenhuma imagem");
        }

        return results;

    } catch (error: any) {
        console.error('[Juggernaut img2img Error]', error);
        throw new Error(`Erro ao gerar retrato com Juggernaut img2img: ${error.message}`);
    }
};

/**
 * Generic handler for text-to-image models (Flux, SDXL, Playground, etc.)
 */
export const generatePortraitWithGenericModel = async (
    state: PortraitState,
    modelId: string,
    modelName: string,
    numberOfImages: number = 1
): Promise<PortraitGeneratedItem[]> => {
    try {
        const { prompt, aspectRatio, useBokeh, useCinematic } = state;

        // Construir prompt com efeitos
        let finalPrompt = prompt;
        const effects = [];
        if (useBokeh) effects.push("beautiful bokeh background, shallow depth of field");
        if (useCinematic) effects.push("cinematic lighting, dramatic atmosphere, movie still");

        if (effects.length > 0) {
            finalPrompt = `${prompt}, ${effects.join(', ')}`;
        }

        // Determine params based on model
        const input: any = {
            prompt: finalPrompt,
            aspect_ratio: convertAspectRatio(aspectRatio),
            num_outputs: numberOfImages,
            output_format: "png",
            go_fast: true, // For Playground
            negative_prompt: "ugly, blurry, low quality, distorted, deformed, disfigured, bad anatomy, watermark, signature, text, letters, words, writing, typography, captions, labels"
        };

        // Model specific adjustments
        if (modelId.includes('flux')) {
            // Flux usually takes 'prompt', 'aspect_ratio'
            // Some Flux models might need disable_safety_checker, steps, etc.
            input.num_inference_steps = 4; // Default for Schnell
            input.disable_safety_checker = true;
        } else if (modelId.includes('sdxl-turbo')) {
            input.num_inference_steps = 1; // Turbo needs 1-4
            input.guidance_scale = 0.0; // Turbo often uses 0 guidance
        }

        console.log(`[Replicate Portrait] Generating with ${modelName} (${modelId}):`, input);

        // Call Replicate
        // If the modelId already contains "replicate/" prefix, use it as is, otherwise prepend
        const fullModelId = modelId.startsWith('replicate/') ? modelId : `replicate/${modelId}`;
        const output = await callReplicate(fullModelId, input);

        // Determine cost (approximate if not known)
        let costUSD = 0.01;
        if (modelId.includes('flux-schnell')) costUSD = COST_FLUX_SCHNELL_USD;
        else if (modelId.includes('sdxl-turbo')) costUSD = COST_SDXL_TURBO_USD;
        else if (modelId.includes('playground')) costUSD = COST_PLAYGROUND_V25_USD;
        else if (modelId.includes('juggernaut')) costUSD = COST_JUGGERNAUT_XL_V9_USD;

        const totalCost = costUSD * USD_TO_BRL_RATE * numberOfImages;

        // Process result
        const results = processReplicateOutput(output, prompt, modelName, totalCost);

        if (results.length === 0) {
            throw new Error("A geração não produziu nenhuma imagem");
        }

        return results;

    } catch (error: any) {
        console.error(`[${modelName} Error]`, error);
        throw new Error(`Erro ao gerar com ${modelName}: ${error.message}`);
    }
};

/**
 * Função principal para gerar retratos com Replicate
 * Escolhe automaticamente o modelo baseado na configuração
 */
export const generatePortraitWithReplicate = async (
    state: PortraitState,
    modelType: string,
    numberOfImages: number = 1
): Promise<PortraitGeneratedItem[]> => {
    switch (modelType) {
        case 'realvisxl-ip-adapter':
            return await generatePortraitWithRealVisXL(state, numberOfImages);
        case 'juggernaut-controlnet':
            return await generatePortraitWithJuggernautControlNet(state, numberOfImages);
        case 'juggernaut-img2img':
            return await generatePortraitWithJuggernautImg2Img(state, numberOfImages);
        // New Models Explicit Support
        case 'flux-schnell':
            return await generatePortraitWithGenericModel(state, 'flux-schnell', 'Flux Schnell', numberOfImages);
        case 'sdxl-turbo':
            return await generatePortraitWithGenericModel(state, 'sdxl-turbo', 'SDXL Turbo', numberOfImages);
        case 'playground-v2-5':
            return await generatePortraitWithGenericModel(state, 'playground-v2-5', 'Playground v2.5', numberOfImages);
        case 'juggernaut-xl-v9':
            return await generatePortraitWithGenericModel(state, 'juggernaut-xl-v9', 'Juggernaut XL v9', numberOfImages);
        // Generic fallback for any other model ID passed
        default:
            // This ensures "ANY" model works.
            // If the user passes "replicate/foo-bar", we use it.
            return await generatePortraitWithGenericModel(state, modelType, modelType, numberOfImages);
    }
};

/**
 * Obter informações de custo para cada modelo
 */
export const getReplicatePortraitCostInfo = () => {
    return {
        'realvisxl-ip-adapter': {
            name: 'RealVisXL v4 IP-Adapter',
            costUSD: COST_REALVISXL_IP_ADAPTER_USD,
            costBRL: COST_REALVISXL_IP_ADAPTER_USD * USD_TO_BRL_RATE,
            description: 'Melhor escolha: Manter a identidade da pessoa em um novo estilo/cenário',
            features: ['Alta fidelidade ao rosto', 'Excelente para mudar estilo/cenário', 'Fácil de usar']
        },
        'juggernaut-controlnet': {
            name: 'Juggernaut XL v9 ControlNet',
            costUSD: COST_JUGGERNAUT_CONTROLNET_USD,
            costBRL: COST_JUGGERNAUT_CONTROLNET_USD * USD_TO_BRL_RATE,
            description: 'Manter a pose e a expressão facial exatas',
            features: ['Controle da estrutura facial', 'Mantém pose e expressão', 'Alto nível de controle']
        },
        'juggernaut-img2img': {
            name: 'Juggernaut XL v9 img2img',
            costUSD: COST_JUGGERNAUT_IMG2IMG_USD,
            costBRL: COST_JUGGERNAUT_IMG2IMG_USD * USD_TO_BRL_RATE,
            description: 'Reinterpretação artística, menor fidelidade',
            features: ['Reinterpretação artística', 'Custo mais baixo', 'Muito fácil de usar']
        },
        'flux-schnell': {
            name: 'Flux Schnell',
            costUSD: COST_FLUX_SCHNELL_USD,
            costBRL: COST_FLUX_SCHNELL_USD * USD_TO_BRL_RATE,
            description: 'Velocidade e aderência a texto insana.',
            features: ['Ultra Rápido', 'Ótimo texto', 'Econômico']
        },
        'sdxl-turbo': {
            name: 'SDXL Turbo',
            costUSD: COST_SDXL_TURBO_USD,
            costBRL: COST_SDXL_TURBO_USD * USD_TO_BRL_RATE,
            description: 'Velocidade em tempo real. Custo mínimo.',
            features: ['Tempo Real', 'Muito Barato', 'Boa qualidade']
        },
        'playground-v2-5': {
            name: 'Playground v2.5',
            costUSD: COST_PLAYGROUND_V25_USD,
            costBRL: COST_PLAYGROUND_V25_USD * USD_TO_BRL_RATE,
            description: 'Estética agradável e cores vibrantes.',
            features: ['Estético', 'Cores Vivas', 'Alta Qualidade']
        },
        'juggernaut-xl-v9': {
            name: 'Juggernaut XL v9',
            costUSD: COST_JUGGERNAUT_XL_V9_USD,
            costBRL: COST_JUGGERNAUT_XL_V9_USD * USD_TO_BRL_RATE,
            description: 'O "Coringa" da alta qualidade. Versátil e fotorrealista.',
            features: ['Fotorrealismo', 'Versátil', 'Alta Qualidade']
        }
    };
};
