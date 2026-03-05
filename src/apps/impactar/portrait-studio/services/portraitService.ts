import { ai, getTextModel, getImageModel, Modality } from '../../services/baseAi';
import {
    PortraitState,
    PortraitGeneratedItem,
    PortraitReferenceImage,
    PortraitAspectRatio
} from '../types/portraitTypes';
import { generatePortraitWithReplicate, getReplicatePortraitCostInfo } from './replicatePortraitService';

// Pricing estimates (as of late 2024)
const USD_TO_BRL_RATE = 5.70;
const COST_IMAGEN_4_USD_PER_IMAGE = 0.020;
const COST_GEMINI_FLASH_MULTIMODAL_USD_PER_IMAGE = 0.0025;
const COST_GEMINI_FLASH_TEXT_USD_PER_1K_CHARS_INPUT = 0.000125;
const COST_GEMINI_FLASH_TEXT_USD_PER_1K_CHARS_OUTPUT = 0.000375;

// Helper to calculate text generation cost
const calculateTextCost = (inputChars: number, outputChars: number): number => {
    const inputCostUSD = (inputChars / 1000) * COST_GEMINI_FLASH_TEXT_USD_PER_1K_CHARS_INPUT;
    const outputCostUSD = (outputChars / 1000) * COST_GEMINI_FLASH_TEXT_USD_PER_1K_CHARS_OUTPUT;
    return (inputCostUSD + outputCostUSD) * USD_TO_BRL_RATE;
};

// Helper to get base64 data from image string
const getBase64Data = (base64String: string) => {
    const [header, data] = base64String.split(',');
    const mimeType = header.match(/:(.*?);/)?.[1] || 'image/png';
    return { data, mimeType };
};

// Error handler
const handleApiError = (error: any, context: string): Error => {
    console.error(`Error in ${context}:`, error);
    if (error.message && (error.message.includes('429') || error.message.includes('RESOURCE_EXHAUSTED'))) {
        return new Error("Limite de uso da API atingido. Verifique seu plano e faturamento na sua conta Google AI.");
    }
    return new Error(`Não foi possível ${context}. Tente novamente.`);
};

// Process a single multimodal response
const processMultimodalResponse = (
    response: any,
    originalPrompt: string,
    cost: number,
    model: string
): PortraitGeneratedItem | null => {
    const responseParts = response?.candidates?.[0]?.content?.parts;
    if (responseParts) {
        for (const part of responseParts) {
            if (part.inlineData) {
                const base64ImageBytes: string = part.inlineData.data;
                return {
                    id: `portrait-${Date.now()}-${Math.random()}`,
                    image: `data:${part.inlineData.mimeType};base64,${base64ImageBytes}`,
                    prompt: originalPrompt,
                    cost,
                    model,
                    timestamp: Date.now()
                };
            }
        }
    }
    return null;
};

// Generate portrait images
export const generatePortrait = async (
    state: PortraitState,
    numberOfImages: number = 2
): Promise<PortraitGeneratedItem[]> => {
    try {
        const {
            prompt,
            aspectRatio,
            referencePhoto,
            useBokeh,
            useCinematic
        } = state;

        // Clean prompt from any aspect ratio instructions
        const aspectRatioRegex = /A proporção de tela da imagem final DEVE SER ESTRITAMENTE [^.]+\.?/gi;
        const promptBody = prompt.replace(aspectRatioRegex, '').trim();
        const originalPromptToSave = promptBody;

        // Add special effects to prompt if enabled
        const effects = [];
        if (useBokeh) effects.push("O fundo tem um belo desfoque (bokeh).");
        if (useCinematic) effects.push("A imagem tem qualidade cinematográfica, com iluminação e composição dramáticas.");

        const finalPrompt = effects.length > 0
            ? `${promptBody} ${effects.join(' ')}`
            : promptBody;

        // SCENARIO 1: Generation with reference image (multimodal model)
        if (referencePhoto) {
            const cost = COST_GEMINI_FLASH_MULTIMODAL_USD_PER_IMAGE * USD_TO_BRL_RATE;

            const baseParts: any[] = [];
            const ref = getBase64Data(referencePhoto.base64);
            baseParts.push({ inlineData: { mimeType: ref.mimeType, data: ref.data } });

            const generationConfig = {
                responseModalities: [Modality.IMAGE, Modality.TEXT],
                imageConfig: { aspectRatio }
            };

            const activeModel = getTextModel('portraitGen'); // Usa o modelo de retratos ativo

            if (numberOfImages === 1) {
                const singlePrompt = finalPrompt;
                const parts = [{ text: singlePrompt }, ...baseParts];
                const response = await ai.models.generateContent({
                    model: activeModel,
                    contents: { parts },
                    config: generationConfig
                });
                const result = processMultimodalResponse(response, originalPromptToSave, cost, activeModel);
                if (!result) throw new Error("A geração baseada em referência não produziu uma imagem.");
                return [result];
            }

            // Generate multiple variations
            const prompt1 = `${finalPrompt} Variação #1. Crie uma pose profissional e natural.`;
            const prompt2 = `${finalPrompt} Variação #2. Crie uma pose profissional diferente da primeira variação.`;

            const parts1 = [{ text: prompt1 }, ...baseParts];
            const parts2 = [{ text: prompt2 }, ...baseParts];

            const p1 = ai.models.generateContent({ model: activeModel, contents: { parts: parts1 }, config: generationConfig });
            const p2 = ai.models.generateContent({ model: activeModel, contents: { parts: parts2 }, config: generationConfig });

            const [res1, res2] = await Promise.allSettled([p1, p2]);

            const results: PortraitGeneratedItem[] = [];
            if (res1.status === 'fulfilled') {
                const result = processMultimodalResponse(res1.value, originalPromptToSave, cost, activeModel);
                if (result) results.push(result);
            }
            if (res2.status === 'fulfilled') {
                const result = processMultimodalResponse(res2.value, originalPromptToSave, cost, activeModel);
                if (result) results.push(result);
            }

            if (results.length === 0) throw new Error("A geração baseada em referência não produziu uma imagem.");
            return results;
        }

        // SCENARIO 2: Pure Text-to-Image Generation (dedicated model)
        const cost = COST_IMAGEN_4_USD_PER_IMAGE * USD_TO_BRL_RATE;
        const model = getImageModel('imageGen'); // Usa o modelo de imagem ativo

        const variationMetaPrompt = `Sua tarefa é criar ${numberOfImages === 1 ? 'UMA' : 'DUAS'} ${numberOfImages > 1 ? 'variações fotográficas distintas' : 'fotografia'} e de alta qualidade da mesma cena, como se fossem ${numberOfImages > 1 ? 'duas fotos tiradas' : 'uma foto tirada'} na mesma sessão de fotos.
- MANTENHA O CONTEXTO: O tema principal é "${finalPrompt}". O cenário, iluminação, roupa e a pessoa devem ser consistentes entre as duas imagens.
- VARIE A POSE: Para cada uma das ${numberOfImages > 1 ? 'duas' : 'da'} imagem, crie uma pose sutilmente diferente ou um ângulo de câmera ligeiramente distinto. O objetivo é oferecer ${numberOfImages > 1 ? 'duas opções críveis' : 'uma opção crível'} e profissionais.
- CRÍTICO - NÃO ADICIONE TEXTO: As imagens finais NÃO devem conter NENHUM texto, letras, palavras, marca d'água, logotipo, assinatura ou qualquer tipo de caractere escrito. APENAS elementos visuais fotográficos.`;

        const response = await ai.models.generateImages({
            model,
            prompt: variationMetaPrompt,
            config: {
                numberOfImages: numberOfImages,
                outputMimeType: 'image/jpeg',
                aspectRatio: aspectRatio,
            },
        });

        const results = response.generatedImages.map(img => ({
            id: `portrait-${Date.now()}-${Math.random()}`,
            image: `data:image/jpeg;base64,${img.image.imageBytes}`,
            prompt: originalPromptToSave,
            cost,
            model,
            timestamp: Date.now()
        }));

        if (results.length === 0) throw new Error("A geração não produziu nenhuma imagem.");
        return results;

    } catch (error) {
        throw handleApiError(error, 'gerar retrato');
    }
};

/**
 * Generate portrait images using Replicate models
 * Supports: RealVisXL IP-Adapter, Juggernaut ControlNet Face ID, Juggernaut img2img
 */
export const generatePortraitWithReplicateModel = async (
    state: PortraitState,
    modelType: string,
    numberOfImages: number = 2
): Promise<PortraitGeneratedItem[]> => {
    try {
        return await generatePortraitWithReplicate(state, modelType, numberOfImages);
    } catch (error: any) {
        console.error('[Replicate Portrait Error]', error);
        throw new Error(`Erro ao gerar retrato com Replicate: ${error.message}`);
    }
};

/**
 * Get available Replicate portrait models with cost information
 */
export const getAvailableReplicatePortraitModels = () => {
    return getReplicatePortraitCostInfo();
};

// Generate prompt suggestions
export const generatePortraitPromptSuggestion = async (
    type: 'enhance' | 'idea' | 'variation',
    currentPrompt: string,
    referenceImage?: PortraitReferenceImage
): Promise<{ text: string, cost: number }> => {
    try {
        let instruction = '';
        if (type === 'enhance') {
            instruction = `Você é um especialista em engenharia de prompts para IA de imagem. Aprimore o prompt a seguir para gerar uma imagem fotográfica mais rica, detalhada e profissional, mantendo a intenção principal. Adicione detalhes sobre lentes da câmera, iluminação e composição. Retorne apenas o prompt aprimorado em português (Brasil).\n\nPrompt Original: "${currentPrompt}"`;
        } else if (type === 'idea') {
            instruction = `Gere uma nova ideia de prompt de imagem criativa e detalhada, no estilo de um fotógrafo profissional, em português (Brasil). Seja específico sobre iluminação, composição e atmosfera.`;
            if (referenceImage) {
                instruction += " CRÍTICO: O prompt gerado DEVE terminar com a frase: 'A foto deve ser gerada com base na pessoa da imagem de referência.'";
            }
        } else { // variation
            instruction = `Crie uma variação significativa do seguinte prompt, mantendo o assunto principal mas alterando radicalmente o estilo, cenário ou iluminação. Retorne apenas o novo prompt em português (Brasil).\n\nPrompt Original: "${currentPrompt}"`;
        }

        const model = getTextModel('trgAnalysis');
        const response = await ai.models.generateContent({
            model,
            contents: instruction,
            config: { temperature: 0.8 },
        });

        const text = response.text.trim();
        const cost = calculateTextCost(instruction.length, text.length);
        return { text, cost };

    } catch (error) {
        throw handleApiError(error, 'gerar sugestão de prompt');
    }
};

// Analyze clothing from image
export const analyzeClothingImage = async (base64Image: string): Promise<{ text: string, cost: number }> => {
    try {
        const { data, mimeType } = getBase64Data(base64Image);
        const imagePart = {
            inlineData: { mimeType, data },
        };
        const textPrompt = "Analise esta imagem de uma peça de roupa e descreva-a em detalhes para um prompt de geração de imagem. Foque no estilo, cor, material, corte e quaisquer padrões ou textos visíveis. Seja conciso e descritivo, em português (Brasil). Retorne apenas a descrição, sem introduções.";
        const textPart = { text: textPrompt };

        const model = getTextModel('bodyReading'); // Requer visão
        const response = await ai.models.generateContent({
            model,
            contents: { parts: [imagePart, textPart] },
        });

        const text = response.text.trim();
        // Cost of a multimodal call involving an image
        const cost = COST_GEMINI_FLASH_MULTIMODAL_USD_PER_IMAGE * USD_TO_BRL_RATE;
        return { text, cost };
    } catch (error) {
        throw handleApiError(error, 'analisar imagem da roupa');
    }
};