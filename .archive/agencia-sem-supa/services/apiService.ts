
import { GoogleGenAI, Type, Modality } from '@google/genai';
import {
    APIResponse,
    AIAnalysis,
    GeneratedLogo,
    CalendarSuggestion,
    TrendingTopic,
    FullGenerationResult,
    GeneratedInstagramContent,
    GeneratedCarouselContent,
    GeneratedBlogPostContent,
    GeneratedReelContent,
    VideoScriptContent,
    VisualAssetOptions,
    GeneratedVisualAsset,
    ViralVideoContent,
    GeneratedViralVideo,
    ContentType,
    InstagramContent,
    CarouselContent,
    BlogPostContent,
    PostingFrequency,
    CarouselSlide,
    BlogContentBlock,
    GeneratedContent,
    TextBlock,
} from '../types';
// import { supabase } from './supabase'; // Supabase desativado.

// CONFIGURAÇÃO DA CHAVE DE API
const API_KEY = import.meta.env.VITE_GOOGLE_API_KEY || 'AIzaSyDl1S3vFBZ8ASnjNsKfzHzPDrYOBX4AXj4';
const ai = new GoogleGenAI({ apiKey: API_KEY });

// --- Cost Estimation Model (Illustrative) ---
const COSTS_BRL = {
    PRO_MODEL_INPUT_PER_1K_CHARS: 0.005,
    PRO_MODEL_OUTPUT_PER_1K_CHARS: 0.015,
    FLASH_MODEL_INPUT_PER_1K_CHARS: 0.0005,
    FLASH_MODEL_OUTPUT_PER_1K_CHARS: 0.0015,
    FLASH_IMAGE_USAGE: 0.02, // Per image generation or edit with gemini-2.5-flash-image
    IMAGEN4_GENERATE: 0.08, // Per image generation with imagen-4.0-generate-001
    VEO_GENERATE: 1.50, // Per video generation
    GOOGLE_SEARCH: 0.01, // Per call with search
};

const calculateTextCost = (model: 'pro' | 'flash', inputText: string, outputText: string): number => {
    const inputCost = model === 'pro' ? COSTS_BRL.PRO_MODEL_INPUT_PER_1K_CHARS : COSTS_BRL.FLASH_MODEL_INPUT_PER_1K_CHARS;
    const outputCost = model === 'pro' ? COSTS_BRL.PRO_MODEL_OUTPUT_PER_1K_CHARS : COSTS_BRL.FLASH_MODEL_OUTPUT_PER_1K_CHARS;
    const totalCost = ((inputText.length / 1000) * inputCost) + ((outputText.length / 1000) * outputCost);
    return totalCost;
};

/**
 * Gets the selected text model from settings, with fallback to gemini-2.5-flash
 */
const getTextModel = (): string => {
    try {
        const savedSettings = localStorage.getItem('appSettings');
        if (savedSettings) {
            const settings = JSON.parse(savedSettings);
            return settings.textModelId || 'gemini-2.5-flash';
        }
    } catch (e) {
        console.warn('Failed to load text model from settings, using default', e);
    }
    return 'gemini-2.5-flash';
};


// --- Helper Functions ---

const dataURItoBlob = (dataURI: string) => {
    const byteString = atob(dataURI.split(',')[1]);
    const mimeString = dataURI.split(',')[0].split(':')[1].split(';')[0];
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) {
        ia[i] = byteString.charCodeAt(i);
    }
    return new Blob([ab], { type: mimeString });
};

const uploadDataUrlToStorage = async (dataUrl: string, bucket: string): Promise<{ url: string; size: number }> => {
    // Supabase está desativado. Retornando a Data URL diretamente.
    const blob = dataURItoBlob(dataUrl);
    return { url: dataUrl, size: blob.size };
};

const PROOFREADING_INSTRUCTION = "REQUISITO CRÍTICO E OBRIGATÓRIO: Todo o texto gerado DEVE estar em Português do Brasil impecável. Realize uma revisão detalhada e minuciosa para garantir que não haja NENHUM erro de ortografia, gramática, pontuação, acentuação ou concordância. A qualidade da escrita é o critério de maior prioridade.";

const translateToEnglishForPrompt = async (text: string): Promise<string> => {
    if (!text) return '';
    // Simple check if it contains non-ASCII characters, suggesting it might not be English.
    // This avoids unnecessary API calls for prompts already in English.
    if (/^[\x00-\x7F]*$/.test(text)) {
        return text;
    }
    try {
        const prompt = `Translate the following creative visual prompt from Brazilian Portuguese to English for an AI image generator.

        CRITICAL RULES:
        1. The translation must be descriptive and optimized for generic AI models (like Flux or Imagen).
        2. ANY TEXT strictly meant to be written/rendered inside the image (usually inside quotes like "Text") MUST REMAIN IN THE ORIGINAL LANGUAGE (Portuguese). DO NOT TRANSLATE the content of the text to be rendered.
        3. Do not add conversational filler. Return only the prompt.

        Original Prompt: "${text}"`;

        const response = await ai.models.generateContent({
            model: getTextModel(),
            contents: prompt,
        });
        return response.text.trim();
    } catch (e) {
        console.warn(`Translation to English failed for prompt: "${text}". Using original.`, e);
        return text; // Fallback to original text if translation fails
    }
};

/**
 * Uses a text model to proofread and correct text for flawless Brazilian Portuguese.
 */
const proofreadText = async (text: string): Promise<string> => {
    if (!text) return '';
    try {
        const prompt = `Critically review and correct the following text to ensure it is in flawless Brazilian Portuguese. Fix all spelling, grammar, accentuation, and punctuation errors. Return only the corrected text.

Original text: "${text}"`;

        const response = await ai.models.generateContent({
            model: getTextModel(),
            contents: prompt,
        });

        // Clean up potential markdown or quotes from the response
        return response.text.trim().replace(/^"|"$/g, '');
    } catch (e) {
        console.warn(`Proofreading failed for text: "${text}". Using original.`, e);
        return text; // Fallback to original text if proofreading fails
    }
};

/**
 * Takes a base image and burns a logo onto it using AI.
 * The text rendering is now handled by imagen-4, so this function is simplified.
 */
const overlayLogoOnImage = async (
    baseImage: { data: string; mimeType: string },
    logo: { data: string; mimeType: string }
): Promise<string> => {
    const originalImageUrl = `data:${baseImage.mimeType};base64,${baseImage.data}`;

    const parts: any[] = [
        { inlineData: baseImage },
        { inlineData: logo },
        { text: "Integre a imagem do logo fornecida de forma discreta e esteticamente agradável na composição da imagem base." }
    ];

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image', // Nano Banana for editing
            contents: { parts },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });

        const imagePart = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
        if (imagePart?.inlineData) {
            return `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`;
        }
        return originalImageUrl;

    } catch (e) {
        console.error("Erro durante a sobreposição do logo:", e);
        return originalImageUrl;
    }
};

/**
 * Creates a base64 encoded mask image from a bounding box.
 */
const createMaskFromBoundingBox = (
    dimensions: { width: number; height: number },
    box: { x: number; y: number; width: number; height: number }
): string => {
    const canvas = document.createElement('canvas');
    canvas.width = dimensions.width;
    canvas.height = dimensions.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error("Could not create canvas context for mask.");

    // Fill the canvas with black (the area to keep)
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Fill the bounding box area with white (the area to edit)
    ctx.fillStyle = 'white';
    ctx.fillRect(box.x, box.y, box.width, box.height);

    // Return the base64 encoded image
    return canvas.toDataURL('image/png').split(',')[1];
};

/**
 * Corrects text in a specific region of an image using a generated mask.
 */
export const correctTextOnImage = async (
    baseImage: { data: string; mimeType: string },
    imageDimensions: { width: number; height: number },
    blockToCorrect: TextBlock,
    correctionInstruction: string
): Promise<string> => {
    const originalImageUrl = `data:${baseImage.mimeType};base64,${baseImage.data}`;

    try {
        // 1. Create the mask image from the bounding box
        const maskData = createMaskFromBoundingBox(imageDimensions, blockToCorrect.boundingBox);
        const maskImage = { data: maskData, mimeType: 'image/png' };

        // 2. Create the specialized prompt for correction with a mask
        const prompt = [
            "**FUNÇÃO CRÍTICA: Editor de Imagem de Alta Precisão (Inpainting com Máscara).**",
            "**TAREFA: Corrija o texto dentro da área branca da máscara fornecida.**",
            `**Texto Original Incorreto:** "${blockToCorrect.text}"`,
            `**Instrução de Correção do Usuário:** "${correctionInstruction}"`,
            "---",
            "**AÇÃO:** Substitua o texto incorreto pela versão corrigida, conforme a instrução. Mantenha PERFEITAMENTE o estilo do texto original (fonte, cor, tamanho) e o fundo da imagem. O resultado deve ser uma correção imperceptível."
        ].join('\n');

        // 3. Call the generic mask editing function
        return await editImageWithMask(baseImage, maskImage, prompt);

    } catch (e) {
        console.error("Erro durante a correção de texto na imagem:", e);
        return originalImageUrl;
    }
};


/**
 * Generates a single image from a prompt using imagen-4.0-generate-001 for high fidelity.
 * Returns a base64 data URL.
 */
/**
 * Builds an optimized prompt for Flux models based on their architecture
 * Flux uses dual encoders: T5 (descriptive text) + CLIP (keywords)
 */
const buildFluxPrompt = (
    basePrompt: string,
    style: string,
    modelId: string,
    textToRender?: string
): string => {
    const isSchnell = modelId.includes('schnell');
    const isDev = modelId.includes('dev') || modelId.includes('kontext');

    let prompt = "";

    if (isSchnell) {
        // Schnell: CONCISE prompt optimized for speed
        // Focus on impactful keywords, objects, inorganic subjects
        prompt = `${basePrompt}. ${style}. raw photo, DSLR, 8K, professional quality, sharp focus`;

        if (textToRender) {
            prompt += `. Bold text: "${textToRender}" in white professional font, centered, high contrast`;
        }
    } else {
        // Dev/Kontext: DETAILED layered prompt for quality
        // Better for people, faces, complex scenes
        const layers = [
            `[SUBJECT] ${basePrompt}`,
            `[STYLE] ${style}`,
            `[TECHNICAL] Canon EOSR5, 85mm f/1.4 lens, 8K resolution, raw photo, DSLR photograph, professional photography`,
            `[LIGHTING] Studio quality lighting, soft shadows, cinematic atmosphere, balanced exposure`,
            `[QUALITY] Ultra-realistic, hyper-detailed, sharp focus, crisp details, natural colors`,
        ];

        if (textToRender) {
            layers.push(`[TEXT OVERLAY] Professional typography: "${textToRender}" in bold white sans-serif font, centered, high readability, perfect contrast`);
        }

        prompt = layers.join('\n');
    }

    return prompt;
};

/**
 * Gets intelligent negative prompt for Flux (use sparingly)
 */
const getFluxNegativePrompt = (style: string): string | undefined => {
    // Don't use negative prompts for 3D, anime, or artistic styles
    if (style.toLowerCase().includes('3d') ||
        style.toLowerCase().includes('render') ||
        style.toLowerCase().includes('anime') ||
        style.toLowerCase().includes('cartoon') ||
        style.toLowerCase().includes('illustration')) {
        return undefined;
    }

    // Only for realistic photography styles
    if (style.toLowerCase().includes('photo') ||
        style.toLowerCase().includes('realistic') ||
        style.toLowerCase().includes('portrait')) {
        return "blurry, low quality, watermark, text overlay, ugly, distorted, artificial plastic look, bad anatomy";
    }

    return undefined;
};

/**
 * Rate limiting system for Replicate API
 * Prevents 429 errors by enforcing delays between sequential calls
 */
let lastReplicateCallTime = 0;
const REPLICATE_MIN_DELAY_MS = 1500; // 1.5 seconds between calls (safer than 1s)

const waitForRateLimit = async (): Promise<void> => {
    const now = Date.now();
    const timeSinceLastCall = now - lastReplicateCallTime;

    if (timeSinceLastCall < REPLICATE_MIN_DELAY_MS) {
        const waitTime = REPLICATE_MIN_DELAY_MS - timeSinceLastCall;
        console.log(`[Replicate Rate Limit] Waiting ${waitTime}ms before next request...`);
        await new Promise(resolve => setTimeout(resolve, waitTime));
    }

    lastReplicateCallTime = Date.now();
};

// Replicate Model Map
const REPLICATE_MODELS: Record<string, string> = {
    'flux-schnell': 'black-forest-labs/flux-schnell',
    'flux-dev': 'black-forest-labs/flux-dev',
    'flux-kontext-dev': 'black-forest-labs/flux-1.1-pro', // Flux Kontext Dev (1.1 Pro)
    'flux-2-flex': 'black-forest-labs/flux-2-flex',
};

const generateWithReplicate = async (
    prompt: string,
    modelId: string,
    apiKey: string,
    aspectRatio: string = "1:1",
    style: string = ""
): Promise<string> => {
    // CRITICAL: Enforce rate limiting to prevent 429 errors
    await waitForRateLimit();

    const slug = REPLICATE_MODELS[modelId] || modelId;
    console.log(`[Replicate] Generating image with model: ${modelId} (${slug})`);

    // Use optimized Flux prompt builder (dual encoder: T5 + CLIP)
    const optimizedPrompt = buildFluxPrompt(prompt, style, modelId);

    // Get intelligent negative prompt (if applicable)
    const negativePrompt = getFluxNegativePrompt(style);

    // Model-specific parameters based on best practices
    let modelParams: any = {
        prompt: optimizedPrompt,
        aspect_ratio: aspectRatio,
        output_format: "png",
    };

    // Add negative prompt if it exists
    if (negativePrompt) {
        modelParams.negative_prompt = negativePrompt;
        console.log(`[Replicate] Using negative prompt for quality control`);
    }

    // Optimize parameters per model
    switch (modelId) {
        case 'flux-schnell':
            // Flux Schnell: Fast model, 1-4 steps optimal
            modelParams.go_fast = true;
            modelParams.num_inference_steps = 4; // Optimal for speed
            break;

        case 'flux-dev':
            // Flux Dev: Balanced quality, 20-30 steps recommended
            modelParams.num_inference_steps = 28;
            modelParams.guidance_scale = 3.5; // Better prompt adherence
            break;

        case 'flux-kontext-dev':
            // Flux 1.1 Pro (Kontext): Advanced model, handles complex prompts
            modelParams.steps = 40; // Higher quality
            // No guidance_scale for Pro models (uses advanced internal logic)
            break;

        case 'flux-2-flex':
            // Flux 2 Flex: Experimental, use balanced settings
            modelParams.num_inference_steps = 28;
            modelParams.guidance_scale = 3.0;
            break;

        default:
            modelParams.num_inference_steps = 28;
            break;
    }

    console.log(`[Replicate] Using parameters:`, modelParams);

    const url = `https://corsproxy.io/?${encodeURIComponent(`https://api.replicate.com/v1/models/${slug}/predictions`)}`;

    try {
        // Create the prediction (without Prefer: wait for long-running models)
        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${apiKey}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                input: modelParams
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Replicate API Error: ${response.status} ${response.statusText} - ${errorText}`);
        }

        const prediction = await response.json();

        // Poll for completion
        let currentPrediction = prediction;
        const maxAttempts = 60; // 60 attempts * 2s = 2 minutes max
        let attempts = 0;

        console.log(`[Replicate] Initial status: ${currentPrediction.status}`);

        while (currentPrediction.status !== 'succeeded' && currentPrediction.status !== 'failed' && attempts < maxAttempts) {
            await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds

            const pollUrl = `https://corsproxy.io/?${encodeURIComponent(currentPrediction.urls.get)}`;
            const pollResponse = await fetch(pollUrl, {
                headers: {
                    "Authorization": `Bearer ${apiKey}`,
                }
            });

            currentPrediction = await pollResponse.json();
            attempts++;

            console.log(`[Replicate] Polling attempt ${attempts}/${maxAttempts}, status: ${currentPrediction.status}`);
        }

        if (currentPrediction.status === 'succeeded' && currentPrediction.output && Array.isArray(currentPrediction.output) && currentPrediction.output.length > 0) {
            console.log(`[Replicate] Generation succeeded after ${attempts} attempts`);
            const imageUrl = currentPrediction.output[0];
            const imageResponse = await fetch(`https://corsproxy.io/?${encodeURIComponent(imageUrl)}`);
            const imageBlob = await imageResponse.blob();

            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onloadend = () => resolve(reader.result as string);
                reader.onerror = reject;
                reader.readAsDataURL(imageBlob);
            });
        } else if (currentPrediction.status === 'failed') {
            throw new Error(`Replicate Generation Failed: ${currentPrediction.error}`);
        } else {
            throw new Error(`Replicate prediction timed out after ${attempts} attempts.`);
        }

    } catch (e) {
        console.error("Replicate Generation Error:", e);
        throw e;
    }
};

const generateImageFromPrompt = async (prompt: string, aspectRatio: '1:1' | '16:9' | '9:16' | '4:3' | '3:4' = '1:1'): Promise<string> => {
    // Check for selected model in localStorage
    const savedSettings = localStorage.getItem('appSettings');
    let useReplicate = false;
    let replicateModelId = '';
    let replicateApiKey = '';
    let useNanoBanana = false;

    if (savedSettings) {
        const settings = JSON.parse(savedSettings);
        if (settings.imageModelId && settings.imageModelId.startsWith('flux') && settings.replicateApiKey) {
            useReplicate = true;
            replicateModelId = settings.imageModelId;
            replicateApiKey = settings.replicateApiKey;
        } else if (settings.imageModelId === 'gemini-2.5-flash-image') {
            useNanoBanana = true;
        }
    }

    if (useReplicate) {
        console.log("[Image Generation] Using Replicate model:", replicateModelId);
        try {
            // Note: Style detection could be added here based on prompt analysis
            // For now, we pass empty string and let buildFluxPrompt optimize based on model only
            return await generateWithReplicate(prompt, replicateModelId, replicateApiKey, aspectRatio, "");
        } catch (e) {
            console.error("Failed to generate with Replicate, falling back to Google Imagen.", e);
            // Fallback continues below
        }
    }

    if (useNanoBanana) {
        console.log("[Image Generation] Using Nano Banana (gemini-2.5-flash-image)");
        try {
            // Note: generateContent for flash-image might expect 'responseModalities' or use generateImages if widely supported.
            // As per Google GenAI SDK, some models support generateImages, others generateContent.
            // Flash-image is typically multimodal but for generation we check if it supports plain prompt -> image. 
            // In many contexts, flash-image is for editing/captioning, but recent versions allow generation.
            // Assuming it works via generateContent with IMAGE output.

            // However, the SDK `generateImages` method is specifically for Imagen.
            // `generateContent` with `responseModalities: [Modality.IMAGE]` is the standard for Gemini image gen.

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash-image',
                contents: {
                    parts: [{ text: prompt }]
                },
                config: {
                    responseModalities: [Modality.IMAGE],
                    // Aspect ratio usually needs to be in prompt for Gemini if config doesn't support it directly in this SDK version
                },
            });

            const imagePart = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
            if (imagePart?.inlineData) {
                return `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`;
            } else {
                throw new Error("Nano Banana did not return an image.");
            }
        } catch (e) {
            console.error("Failed to generate with Nano Banana, falling back to Google Imagen.", e);
            // Fallback
        }
    }

    console.log("[Image Generation] Using Google Imagen 4 (imagen-4.0-generate-001)");
    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: prompt,
        config: {
            numberOfImages: 1,
            outputMimeType: 'image/png',
            aspectRatio: aspectRatio,
        },
    });

    const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
    return `data:image/png;base64,${base64ImageBytes}`;
};

// --- NEW ADVANCED EDITOR FUNCTION ---
export const editImageWithMask = async (
    baseImage: { data: string, mimeType: string },
    maskImage: { data: string, mimeType: string },
    prompt: string
): Promise<string> => {
    const parts: any[] = [
        { inlineData: baseImage },
        { inlineData: maskImage },
        { text: prompt }
    ];

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts },
        config: {
            responseModalities: [Modality.IMAGE],
        },
    });

    const imagePart = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
    if (imagePart?.inlineData) {
        return `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`;
    }
    throw new Error("A edição com máscara falhou em retornar uma imagem.");
}

/**
 * Analyzes the image and determines the best placement, color, and font for the text.
 * Returns layout data instead of a baked image.
 */
export const generateTextLayout = async (
    baseImage: { data: string; mimeType: string },
    options: {
        text: string;
        stylePrompt: string;
    }
): Promise<{
    x_percent: number;
    y_percent: number;
    color_hex: string;
    font_family: string;
    font_weight: 'bold' | 'normal';
    alignment: 'left' | 'center' | 'right';
}> => {
    const prompt = `
        Aja como um Diretor de Arte Sênior. Sua tarefa é analisar a imagem fornecida e determinar a melhor posição e estilo para sobrepor uma camada de texto editável, garantindo legibilidade máxima e harmonia estética sem poluir a imagem.

        Texto a adicionar: "${options.text}"
        Briefing de Estilo do Usuário: "${options.stylePrompt}"

        Analise o espaço negativo da imagem, o contraste e a composição.
        
        Retorne APENAS um objeto JSON com as seguintes propriedades:
        - "x_percent": (número 0-100) A posição horizontal central do texto em porcentagem relativa à largura da imagem.
        - "y_percent": (número 0-100) A posição vertical central do texto em porcentagem relativa à altura da imagem.
        - "color_hex": (string) O código hexadecimal da cor da fonte que oferece melhor contraste e estética (ex: "#FFFFFF").
        - "font_family": (string) Escolha estritamente uma destas fontes que combine melhor com a vibe da imagem: "Sora", "Montserrat", "Oswald", "Lobster", "Bebas Neue", "Roboto".
        - "font_weight": (string) "bold" ou "normal".
        - "alignment": (string) "left", "center" ou "right".
    `;

    const parts: any[] = [
        { inlineData: baseImage },
        { text: prompt }
    ];

    try {
        const response = await ai.models.generateContent({
            model: getTextModel(), // Use text/multimodal model to analyze, not generate image
            contents: { parts },
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        x_percent: { type: Type.NUMBER },
                        y_percent: { type: Type.NUMBER },
                        color_hex: { type: Type.STRING },
                        font_family: { type: Type.STRING },
                        font_weight: { type: Type.STRING, enum: ['bold', 'normal'] },
                        alignment: { type: Type.STRING, enum: ['left', 'center', 'right'] }
                    },
                    required: ["x_percent", "y_percent", "color_hex", "font_family", "font_weight", "alignment"]
                }
            }
        });

        return JSON.parse(response.text);
    } catch (e) {
        console.error("Erro ao gerar layout de texto:", e);
        // Fallback defaults
        return {
            x_percent: 50,
            y_percent: 50,
            color_hex: "#FFFFFF",
            font_family: "Sora",
            font_weight: "bold",
            alignment: "center"
        };
    }
};


// --- Exported API Functions ---

export const generateTitleFromKnowledgeBase = async (
    companyDescription: string,
    knowledgeBase: string,
    contentType: ContentType
): Promise<string> => {
    const prompt = `
        Aja como um copywriter especialista em mídias sociais e SEO. Sua tarefa é gerar um título (ou tópico) de postagem viral e atraente com base na base de conhecimento fornecida.

        **Contexto da Empresa:**
        ${companyDescription}

        **Base de Conhecimento (Fonte Principal):**
        ${knowledgeBase}

        **Formato do Conteúdo:**
        ${contentType}

        **Instruções:**
        1. Use a Base de Conhecimento como sua principal fonte de inspiração.
        2. Crie um título que seja curto, impactante e que desperte curiosidade.
        3. Adapte o tom do título ao formato do conteúdo (ex: mais casual para Instagram, mais informativo para Blog).
        4. ${PROOFREADING_INSTRUCTION}
        5. Retorne APENAS um objeto JSON com uma única chave "title".
    `;

    const response = await ai.models.generateContent({
        model: getTextModel(),
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    title: { type: Type.STRING }
                },
                required: ["title"]
            }
        }
    });

    const parsed = JSON.parse(response.text);
    return parsed.title;
};

export const analyzeProfileOrWebsite = async (url: string): Promise<string> => {
    const prompt = `Analise o conteúdo do seguinte URL: ${url}. Aja como um especialista em marketing digital e branding. Extraia as informações mais importantes sobre a empresa, seu público-alvo, tom de voz, produtos/serviços e diferenciais. Com base na sua análise, escreva uma descrição completa e detalhada da empresa, no formato de um briefing de marca. A descrição deve ser rica em detalhes para que uma IA possa usá-la para criar conteúdo de marketing. ${PROOFREADING_INSTRUCTION} Retorne apenas a descrição em texto.`;

    const response = await ai.models.generateContent({
        model: getTextModel(),
        contents: prompt,
        config: {
            tools: [{ googleSearch: {} }],
        },
    });

    return response.text;
};

export const generateCompanyDescription = async (inputs: { name: string, business: string, audience: string, unique: string, tone: string }): Promise<string> => {
    const prompt = `Crie uma descrição de empresa detalhada (briefing de marca) para a empresa chamada "${inputs.name}".
    
    Aqui estão as informações fornecidas:
    - O que a empresa faz ou vende? ${inputs.business}
    - Quem é o público-alvo principal? ${inputs.audience}
    - O que torna o negócio único ou especial? ${inputs.unique}
    - Tom de voz desejado: ${inputs.tone}

    Use essas informações para elaborar um parágrafo longo e completo que descreva a empresa, sua missão, seus valores, seu público, seu tom de voz e sua identidade visual sugerida. Este texto será usado por uma IA para gerar conteúdo de marketing, então seja o mais descritivo e detalhado possível. ${PROOFREADING_INSTRUCTION} Retorne apenas o texto da descrição.`;

    const response = await ai.models.generateContent({
        model: getTextModel(),
        contents: prompt,
    });

    return response.text;
};

export const generatePersona = async (companyDescription: string): Promise<{ name: string, description: string }[]> => {
    const prompt = `Com base na seguinte descrição da empresa, crie duas personas detalhadas para o público-alvo principal: uma feminina e uma masculina. Cada persona deve incluir um nome, idade, profissão, dores, necessidades e objetivos. ${PROOFREADING_INSTRUCTION}

    Descrição da empresa: "${companyDescription}"

    Forneça um nome criativo e uma descrição concisa para cada persona.`;

    let attempts = 0;
    while (attempts < 3) {
        try {
            const response = await ai.models.generateContent({
                model: getTextModel(),
                contents: prompt,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                name: { type: Type.STRING, description: "Um nome criativo para a persona. Ex: 'Ana, a Empreendedora Criativa'." },
                                description: { type: Type.STRING, description: "Uma descrição detalhada da persona, incluindo idade, profissão, dores e objetivos." }
                            },
                            required: ["name", "description"]
                        }
                    },
                },
            });
            return JSON.parse(response.text);
        } catch (e) {
            attempts++;
            console.warn(`Attempt ${attempts} to generate persona failed. Retrying...`);
            if (attempts >= 3) {
                console.error("Failed to generate persona after 3 attempts:", e);
                throw new Error("A IA não retornou uma persona em formato JSON válido.");
            }
        }
    }
    throw new Error("A IA não retornou uma persona em formato JSON válido.");
};

export const generateLogo = async (companyDescription: string): Promise<Omit<GeneratedLogo, 'id' | 'company_id'>[]> => {
    const basePrompt = `Crie um conceito de logo para uma empresa com a seguinte descrição: "${companyDescription}". O logo deve ser moderno, vetorial, minimalista e adequado para uso em redes sociais, com fundo branco.`;

    const logoPromises = Array.from({ length: 4 }).map(async (_, index) => {
        const variationPrompt = `${basePrompt} Gere a variação número ${index + 1} de 4, garantindo que seja visualmente distinta das outras.`;

        try {
            const response = await ai.models.generateImages({
                model: 'imagen-4.0-generate-001',
                prompt: variationPrompt,
                config: {
                    numberOfImages: 1,
                    outputMimeType: 'image/png',
                    aspectRatio: '1:1',
                }
            });

            if (response.generatedImages?.[0]?.image?.imageBytes) {
                const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
                return {
                    url: `data:image/png;base64,${base64ImageBytes}`,
                    prompt: variationPrompt,
                };
            }
        } catch (e) {
            console.error(`Failed to generate logo variation ${index + 1}`, e);
        }
        return null;
    });

    const logos = (await Promise.all(logoPromises)).filter((logo): logo is Exclude<typeof logo, null> => logo !== null);

    return logos;
};

export const generateContentPlan = async (companyDescription: string, postingFrequency: PostingFrequency): Promise<CalendarSuggestion[]> => {
    const prompt = `Aja como um estrategista de conteúdo sênior. Crie um plano de conteúdo para uma semana (Segunda a Domingo) para uma empresa com a seguinte descrição: "${companyDescription}".

    A frequência de postagem desejada é:
    - Posts Únicos no Instagram: ${postingFrequency.instagramPostsPerWeek} por semana
    - Posts de Carrossel no Instagram: ${postingFrequency.carouselPostsPerWeek} por semana
    - Artigos de Blog: ${postingFrequency.blogPostsPerWeek} por semana
    - Reels (roteiros de vídeo): ${postingFrequency.reelsPerWeek} por semana
    
    Distribua esses posts ao longo dos 7 dias da semana. Para cada sugestão, forneça o dia da semana, um tópico de conteúdo específico, o tipo de conteúdo (use os valores exatos: 'INSTAGRAM_POST', 'CAROUSEEL_POST', 'BLOG_POST', 'REEL'), e uma breve justificativa (rationale) explicando por que o tópico é relevante para o público da marca. ${PROOFREADING_INSTRUCTION}`;

    const response = await ai.models.generateContent({
        model: getTextModel(),
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        day: { type: Type.STRING, description: "O dia da semana para a postagem (ex: 'Segunda-feira')." },
                        topic: { type: Type.STRING, description: "O tópico específico do conteúdo." },
                        contentType: {
                            type: Type.STRING,
                            "enum": [ContentType.Instagram, ContentType.Carousel, ContentType.Blog, ContentType.Reel],
                            description: "O tipo de conteúdo."
                        },
                        rationale: { type: Type.STRING, description: "A justificativa para a sugestão." }
                    },
                    required: ["day", "topic", "contentType", "rationale"]
                }
            },
        },
    });

    return JSON.parse(response.text);
};

export const fetchTrendingTopics = async (companyDescription: string): Promise<TrendingTopic[]> => {
    const prompt = `Pesquise na web por tópicos de conteúdo em alta, notícias recentes e discussões populares relevantes para o nicho de uma empresa com a seguinte descrição: "${companyDescription}".
    
    Com base na sua pesquisa, identifique 5 tópicos de tendência. Para cada tópico, forneça uma breve justificativa (rationale) explicando por que ele é relevante para a empresa e seu público.

    ${PROOFREADING_INSTRUCTION} Formate sua resposta como um JSON array de objetos. Cada objeto deve ter as chaves "topic" e "rationale". Não inclua nenhum outro texto ou formatação, apenas o JSON.`;

    const response = await ai.models.generateContent({
        model: getTextModel(),
        contents: prompt,
        config: {
            tools: [{ googleSearch: {} }],
        },
    });

    try {
        // Attempt to extract JSON from the response, which might be wrapped in markdown backticks
        const responseText = response.text.trim();
        const jsonMatch = responseText.match(/```json\n([\s\S]*?)\n```|(\[[\s\S]*\])/);

        if (jsonMatch) {
            // Use the content of the json block if found, otherwise assume the whole thing is json
            const jsonString = jsonMatch[1] || jsonMatch[2] || responseText;
            return JSON.parse(jsonString);
        } else {
            // If no clear JSON structure is found, try parsing the whole text as a fallback
            return JSON.parse(responseText);
        }
    } catch (e) {
        console.error("Failed to parse trending topics JSON from response:", response.text, e);
        throw new Error("A IA retornou uma resposta em formato inválido para os tópicos em alta. Por favor, tente novamente.");
    }
};

export const generateSingleImage = async (prompt: string, aspectRatio: '1:1' | '16:9' | '9:16' | '4:3' | '3:4' = '1:1'): Promise<string> => {
    const englishPrompt = await translateToEnglishForPrompt(prompt);
    // This function returns a data URL, but it's used by the Visual Studio, which handles its own uploads.
    // So we keep it returning a data URL for that context.
    return generateImageFromPrompt(englishPrompt, aspectRatio);
};

// FIX: Implementação completa da função generateVisualAsset
export const generateVisualAsset = async (baseImage: { data: string, mimeType: string } | null, options: VisualAssetOptions): Promise<FullGenerationResult> => {
    let cost = 0;

    // --- 1. CONSTRUIR O PROMPT COM DIREÇÃO DE ARTE PROFISSIONAL ---
    const promptParts = [
        "Act as a Senior Art Director and Professional Graphic Designer.",
        `Material Type: ${options.materialType}`,
        `Visual Style Brief: ${options.briefing}`,
        "",
        "═══ CRITICAL TEXT RENDERING RULES ═══",
        "1. Write each text element EXACTLY ONCE - NO DUPLICATION",
        "2. Perfect spelling in Portuguese (check every word)",
        "3. High readability with optimal contrast (minimum WCAG AA)",
        "4. Professional typography hierarchy",
        "",
        "═══ PROFESSIONAL ART DIRECTION ═══",
        "• COMPOSITION: Apply rule of thirds, balanced visual weight",
        "• TYPOGRAPHY: Use professional font pairing, clear hierarchy (title > subtitle > body)",
        "• COLOR THEORY: Harmonious palette, strategic accent colors, proper saturation",
        "• CONTRAST: Ensure text stands out with drop shadows, outlines, or contrasting backgrounds",
        "• SPACING: Professional margins and breathing room (minimum 5% padding)",
        "• VISUAL STYLE: Modern, clean, premium aesthetic",
        "• FINISHING: Subtle gradients, professional effects, polish",
        "",
        "═══ TEXT CONTENT TO RENDER ═══",
        `PRIMARY TITLE: "${options.texts.title}"`,
    ];

    if (options.texts.cta) promptParts.push(`CALL TO ACTION: "${options.texts.cta}"`);
    if (options.texts.contact) promptParts.push(`CONTACT INFO: "${options.texts.contact}"`);

    promptParts.push(
        "",
        "═══ EXECUTION REQUIREMENTS ═══",
        "• Render text with premium quality and perfect legibility",
        "• Apply professional design principles throughout",
        "• Create a visually stunning, publication-ready result",
        "• Maintain brand consistency and professional aesthetics"
    );

    let finalPrompt = promptParts.join('\n');

    try {
        let imageUrl: string;

        if (baseImage) {
            // --- EDIÇÃO DE IMAGEM ---
            const editPrompt = `${finalPrompt}\n\n**AÇÃO:** Use a imagem base fornecida e aplique os textos e o briefing criativo sobre ela para criar a arte final.`
            const parts: any[] = [{ inlineData: baseImage }, { text: editPrompt }];
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash-image', // Nano Banana for editing
                contents: { parts },
                config: {
                    responseModalities: [Modality.IMAGE],
                },
            });

            cost += COSTS_BRL.FLASH_IMAGE_USAGE;

            const candidate = response.candidates?.[0];
            const imagePart = candidate?.content?.parts?.find(p => p.inlineData);

            if (imagePart?.inlineData) {
                imageUrl = `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`;
            } else {
                throw new Error("A IA não retornou uma imagem editada.");
            }
        } else {
            // --- GERAÇÃO DE IMAGEM DO ZERO ---

            // Usamos o prompt estruturado em português e o traduzimos, mas agora o tradutor está protegido para não traduzir o texto entre aspas.
            const englishPrompt = await translateToEnglishForPrompt(finalPrompt);

            const generatedImageBase64 = await generateImageFromPrompt(englishPrompt, '1:1'); // assuming 1:1, could be based on materialType
            imageUrl = generatedImageBase64;
            finalPrompt = englishPrompt;
            cost += COSTS_BRL.IMAGEN4_GENERATE;
        }

        const result: FullGenerationResult = {
            analysis: null,
            content: {
                type: ContentType.VisualAsset,
                imageUrl: imageUrl,
                prompt: finalPrompt,
                options: options,
            } as GeneratedVisualAsset,
            cost_brl: cost,
        };

        return result;

    } catch (e) {
        console.error("Erro ao gerar o material visual:", e);
        throw e;
    }
};

// ADD: Implementação da função ausente generateVideoFromPrompt
export const generateVideoFromPrompt = async (prompt: string, aspectRatio: '9:16' | '16:9' = '9:16'): Promise<string> => {
    console.log("Gerando vídeo com o prompt:", prompt);
    let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: prompt,
        config: {
            numberOfVideos: 1,
            resolution: '720p',
            aspectRatio: aspectRatio
        }
    });

    while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await ai.operations.getVideosOperation({ operation: operation });
        console.log("Status da geração de vídeo:", operation.status.state);
    }

    if (operation.status.state === 'SUCCEEDED' && operation.response?.generatedVideos?.[0]?.video?.uri) {
        const downloadLink = operation.response.generatedVideos[0].video.uri;

        // Fetch the video and create a blob URL
        const videoResponse = await fetch(`${downloadLink}&key=${API_KEY}`);
        if (!videoResponse.ok) {
            throw new Error(`Falha ao baixar o vídeo gerado: ${videoResponse.statusText}`);
        }
        const videoBlob = await videoResponse.blob();
        return URL.createObjectURL(videoBlob);
    } else {
        console.error("Falha na geração do vídeo:", operation.status.message);
        throw new Error(`Falha na geração do vídeo: ${operation.status.message || 'Erro desconhecido'}`);
    }
};

// ADD: Implementação da função ausente generateReelVideo
export const generateReelVideo = async (script: VideoScriptContent): Promise<string> => {
    const videoPrompt = `
        Crie um vídeo com base no seguinte roteiro. O vídeo deve ser dinâmico e envolvente para as redes sociais (Reels/TikTok).

        Título: ${script.title}
        Gancho inicial: ${script.hook}
        
        Roteiro:
        ${script.scenes.map(s => `Cena ${s.scene}: ${s.visual}. Narração: "${s.narration}". Texto na tela: "${s.onScreenText}". Transição: ${s.sceneTransition}.`).join('\n')}

        Chamada para Ação (CTA) Final: ${script.cta}
        Sugestão de música: ${script.musicSuggestion}
    `;

    return generateVideoFromPrompt(videoPrompt, '9:16');
};

// ADD: Implementação da função ausente generatePhotoStudioPrompt
export const generatePhotoStudioPrompt = async (profession: string): Promise<{ clothing: string; prompt: string }> => {
    const prompt = `
        Aja como um consultor de imagem e fotógrafo profissional. Para a profissão de "${profession}", sugira um tipo de roupa e um cenário/prompt para uma sessão de fotos corporativas.

        Seja específico e criativo. O objetivo é criar uma imagem profissional e impactante.

        Exemplo para "Engenheiro de Software":
        - Roupa: "Camisa social de cor sólida (azul ou cinza), sem gravata, com um blazer casual."
        - Cenário/Prompt: "Em um escritório moderno e iluminado, com monitores exibindo código em segundo plano (desfocado). A pessoa está olhando para a câmera com uma expressão confiante e acessível."
        
        Retorne APENAS um objeto JSON com as chaves "clothing" e "prompt".
    `;

    const response = await ai.models.generateContent({
        model: getTextModel(),
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    clothing: { type: Type.STRING, description: "Sugestão de vestuário detalhada." },
                    prompt: { type: Type.STRING, description: "Sugestão de cenário, ação e estilo da foto." }
                },
                required: ["clothing", "prompt"]
            }
        }
    });

    return JSON.parse(response.text);
};

// ADD: Implementação da função ausente generateProfessionalPhotos
export const generateProfessionalPhotos = async (
    referenceImage: { data: string; mimeType: string },
    profession: string,
    clothing: string,
    prompt: string
): Promise<(string | null)[]> => {

    const photoPromises: Promise<string | null>[] = [];

    for (let i = 0; i < 4; i++) {
        const fullPrompt = [
            "Aja como um fotógrafo profissional de retratos corporativos. Sua tarefa é transformar a foto de referência fornecida em uma foto de estúdio de alta qualidade.",
            `A pessoa na foto é um(a) ${profession}.`,
            `Vestuário: ${clothing}.`,
            `Cenário e Estilo: ${prompt}`,
            "A foto resultante deve manter a identidade da pessoa da foto de referência, mas com qualidade de estúdio profissional, iluminação perfeita e um fundo adequado.",
            "Certifique-se de que a expressão facial seja apropriada para um retrato profissional (geralmente um leve sorriso confiante).",
            `Gere a variação número ${i + 1} de 4.`
        ].join('\n');

        const parts: any[] = [
            { inlineData: referenceImage },
            { text: fullPrompt }
        ];

        const promise = ai.models.generateContent({
            model: 'gemini-2.5-flash-image', // Nano Banana for portraits
            contents: { parts },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        }).then(response => {
            const candidate = response.candidates?.[0];
            const imagePart = candidate?.content?.parts?.find(p => p.inlineData);
            if (imagePart?.inlineData) {
                return `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`;
            }
            return null;
        }).catch(err => {
            console.error(`Error generating photo variation ${i + 1}:`, err);
            return null;
        });

        photoPromises.push(promise);
    }

    return await Promise.all(photoPromises);
};

// ADD: Implementação da função ausente generateContentAndImage
export const generateContentAndImage = async (
    contentType: ContentType,
    companyDescription: string,
    videoDuration: number,
    videoAspectRatio: '9:16' | '16:9',
    videoBackgroundMusic: string,
    brandLogo: { data: string; mimeType: string } | null,
    shouldApplyLogo: boolean,
    topic?: string,
    addImageText?: boolean,
    userImages?: { data: string; mimeType: string }[],
    imageStylePrompt?: string,
    personaDescription?: string,
    knowledgeBase?: string | null,
): Promise<{ result: FullGenerationResult, totalSize: number }> => {

    let cost = 0;
    let totalSize = 0;
    const masterPromptParts = [
        `Aja como um especialista em marketing de conteúdo e mídias sociais. Você está criando conteúdo para uma empresa com a seguinte descrição: "${companyDescription}".`,
        `O tom de voz deve ser consistente com a identidade da marca. ${PROOFREADING_INSTRUCTION}`
    ];

    if (personaDescription) masterPromptParts.push(`O conteúdo deve ser direcionado especificamente para a seguinte persona: "${personaDescription}".`);
    if (topic) masterPromptParts.push(`O tópico específico do conteúdo é: "${topic}".`);
    if (knowledgeBase) masterPromptParts.push(`Use a seguinte Base de Conhecimento como fonte principal de informações e inspiração: \n---\n${knowledgeBase}\n---`);

    let generatedContent: GeneratedContent = null;

    try {
        switch (contentType) {
            case ContentType.Instagram: {
                let prompt = `${masterPromptParts.join('\n\n')}\n\nCrie o conteúdo para um post de Instagram. O conteúdo deve incluir uma legenda (legenda), uma lista de hashtags relevantes e um título curto e impactante (headline). Gere um prompt de imagem (image_prompt) para a IA criar o visual.`;

                if (imageStylePrompt) {
                    prompt += `\n\nO estilo visual da imagem deve ser: ${imageStylePrompt}.`;
                }

                const response = await ai.models.generateContent({
                    model: getTextModel(),
                    contents: prompt,
                    config: {
                        responseMimeType: "application/json", responseSchema: {
                            type: Type.OBJECT, properties: {
                                legenda: { type: Type.STRING },
                                hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
                                headline: { type: Type.OBJECT, properties: { include: { type: Type.BOOLEAN }, text: { type: Type.STRING } } },
                                image_prompt: { type: Type.STRING }
                            }, required: ["legenda", "hashtags", "headline", "image_prompt"]
                        }
                    }
                });
                cost += calculateTextCost('pro', prompt, response.text);
                const content: InstagramContent = JSON.parse(response.text);

                let imageUrl = '';
                let imageError: string | null = null;
                try {
                    let finalImagePrompt = await translateToEnglishForPrompt(content.image_prompt!);
                    // ALWAYS include text in the image prompt
                    if (content.headline.text) {
                        finalImagePrompt += `\n\n**TEXT REQUIREMENT:** Render the following text prominently and legibly on the image: "${content.headline.text}". The text must be rendered perfectly, with no spelling or accentuation errors.`;
                    }

                    let base64ImageDataUrl = await generateImageFromPrompt(finalImagePrompt, '1:1');
                    cost += COSTS_BRL.IMAGEN4_GENERATE;

                    if (shouldApplyLogo && brandLogo) {
                        const imageToEdit = { data: base64ImageDataUrl.split(',')[1], mimeType: 'image/png' };
                        base64ImageDataUrl = await overlayLogoOnImage(imageToEdit, brandLogo);
                        cost += COSTS_BRL.FLASH_IMAGE_USAGE; // Cost for editing
                    }

                    const { url, size } = await uploadDataUrlToStorage(base64ImageDataUrl, 'creations');
                    imageUrl = url;
                    totalSize += size;

                } catch (e) {
                    imageError = (e as Error).message;
                }

                generatedContent = { type: ContentType.Instagram, content, imageUrl, imageError };
                break;
            }
            case ContentType.Carousel: {
                const slideCount = userImages?.length || 4;
                let prompt = `${masterPromptParts.join('\n\n')}\n\nCrie o conteúdo para um post de carrossel no Instagram com ${slideCount} slides. Gere um título (title) e um prompt de imagem (image_prompt) para cada slide. Crie uma legenda final unificada (legenda_final) e uma lista de hashtags.`;

                if (imageStylePrompt) {
                    prompt += `\n\nO estilo visual das imagens deve ser: ${imageStylePrompt}.`;
                }

                const response = await ai.models.generateContent({
                    model: getTextModel(),
                    contents: prompt,
                    config: {
                        responseMimeType: "application/json", responseSchema: {
                            type: Type.OBJECT, properties: {
                                slides: {
                                    type: Type.ARRAY, items: {
                                        type: Type.OBJECT, properties: {
                                            image_prompt: { type: Type.STRING },
                                            title: { type: Type.STRING }
                                        }, required: ["image_prompt", "title"]
                                    }
                                },
                                legenda_final: { type: Type.STRING },
                                hashtags: { type: Type.ARRAY, items: { type: Type.STRING } }
                            }, required: ["slides", "legenda_final", "hashtags"]
                        }
                    }
                });
                cost += calculateTextCost('pro', prompt, response.text);
                const content: CarouselContent = JSON.parse(response.text);

                const imageUrls: string[] = [];
                const imageErrors: (string | null)[] = [];

                for (const slide of content.slides) {
                    try {
                        let finalImagePrompt = await translateToEnglishForPrompt(slide.image_prompt!);
                        // ALWAYS include text in carousel slides
                        if (slide.title) {
                            finalImagePrompt += `\n\n**TEXT REQUIREMENT:** Render the following text prominently and legibly: "${slide.title}". The text must be rendered perfectly, with no spelling or accentuation errors.`;
                        }

                        let base64ImageDataUrl = await generateImageFromPrompt(finalImagePrompt, '1:1');
                        cost += COSTS_BRL.IMAGEN4_GENERATE;

                        if (shouldApplyLogo && brandLogo) {
                            const imageToEdit = { data: base64ImageDataUrl.split(',')[1], mimeType: 'image/png' };
                            base64ImageDataUrl = await overlayLogoOnImage(imageToEdit, brandLogo);
                            cost += COSTS_BRL.FLASH_IMAGE_USAGE;
                        }

                        const { url, size } = await uploadDataUrlToStorage(base64ImageDataUrl, 'creations');
                        imageUrls.push(url);
                        totalSize += size;
                        imageErrors.push(null);

                    } catch (e) {
                        imageUrls.push('');
                        imageErrors.push((e as Error).message);
                    }
                }

                generatedContent = { type: ContentType.Carousel, content, imageUrls, imageErrors };
                break;
            }
            case ContentType.Blog: {
                let prompt = `${masterPromptParts.join('\n\n')}\n\nCrie um artigo de blog completo. O conteúdo deve incluir um título (title), uma meta-descrição (meta_description), um prompt de imagem para o banner (banner_image_prompt), e uma série de blocos de conteúdo (blocks). Os blocos podem ser de texto (com formatação HTML como <p>, <h2>, <strong>, <ul>, <li>) ou de imagem (contendo um prompt para a IA gerar a imagem). Alterne entre blocos de texto e imagem. Crie pelo menos 2 blocos de imagem.`;

                if (imageStylePrompt) {
                    prompt += `\n\nO estilo visual das imagens deve ser: ${imageStylePrompt}.`;
                }

                const response = await ai.models.generateContent({
                    model: getTextModel(),
                    contents: prompt,
                    config: {
                        responseMimeType: "application/json", responseSchema: {
                            type: Type.OBJECT, properties: {
                                title: { type: Type.STRING },
                                meta_description: { type: Type.STRING },
                                banner_image_prompt: { type: Type.STRING },
                                blocks: {
                                    type: Type.ARRAY, items: {
                                        type: Type.OBJECT, properties: {
                                            type: { type: Type.STRING, "enum": ["text", "image"] },
                                            content: { type: Type.STRING }
                                        }, required: ["type", "content"]
                                    }
                                }
                            }, required: ["title", "meta_description", "banner_image_prompt", "blocks"]
                        }
                    }
                });
                cost += calculateTextCost('pro', prompt, response.text);
                const content: BlogPostContent = JSON.parse(response.text);

                let bannerImageUrl = '';
                let bannerImageError: string | null = null;
                const bodyImageUrls: string[] = [];
                const bodyImageErrors: (string | null)[] = [];

                try {
                    let finalBannerPrompt = await translateToEnglishForPrompt(content.banner_image_prompt!);
                    // ALWAYS include text in blog banner
                    if (content.title) {
                        finalBannerPrompt += `\n\n**TEXT REQUIREMENT:** Render the following text prominently and legibly on the image: "${content.title}". The text must be rendered perfectly.`;
                    }

                    let base64ImageDataUrl = await generateImageFromPrompt(finalBannerPrompt, '16:9');
                    cost += COSTS_BRL.IMAGEN4_GENERATE;

                    if (shouldApplyLogo && brandLogo) {
                        const imageToEdit = { data: base64ImageDataUrl.split(',')[1], mimeType: 'image/png' };
                        base64ImageDataUrl = await overlayLogoOnImage(imageToEdit, brandLogo);
                        cost += COSTS_BRL.FLASH_IMAGE_USAGE;
                    }

                    const { url, size } = await uploadDataUrlToStorage(base64ImageDataUrl, 'creations');
                    bannerImageUrl = url;
                    totalSize += size;

                } catch (e) {
                    bannerImageError = (e as Error).message;
                }

                for (const block of content.blocks) {
                    if (block.type === 'image') {
                        try {
                            const englishPrompt = await translateToEnglishForPrompt(block.content);
                            const dataUrl = await generateImageFromPrompt(englishPrompt, '16:9');
                            cost += COSTS_BRL.IMAGEN4_GENERATE;

                            const { url, size } = await uploadDataUrlToStorage(dataUrl, 'creations');
                            bodyImageUrls.push(url);
                            totalSize += size;
                            bodyImageErrors.push(null);
                        } catch (e) {
                            bodyImageUrls.push('');
                            bodyImageErrors.push((e as Error).message);
                        }
                    }
                }

                generatedContent = { type: ContentType.Blog, content, bannerImageUrl, bannerImageError, bodyImageUrls, bodyImageErrors };
                break;
            }
            case ContentType.Reel: {
                const prompt = `${masterPromptParts.join('\n\n')}\n\nCrie um roteiro detalhado para um vídeo curto (Reel/TikTok) de ${videoDuration} segundos, no formato ${videoAspectRatio}. O roteiro deve incluir um título (title), um gancho de 3 segundos (hook), uma sequência de cenas (scenes), uma chamada para ação (cta) e uma sugestão de música de fundo (musicSuggestion). Para cada cena, descreva o visual, a narração, o texto na tela, a transição e a animação do texto.`;
                const response = await ai.models.generateContent({
                    model: getTextModel(), contents: prompt,
                    config: {
                        responseMimeType: "application/json", responseSchema: {
                            type: Type.OBJECT, properties: {
                                title: { type: Type.STRING }, hook: { type: Type.STRING },
                                scenes: {
                                    type: Type.ARRAY, items: {
                                        type: Type.OBJECT, properties: {
                                            scene: { type: Type.NUMBER }, visual: { type: Type.STRING }, narration: { type: Type.STRING }, onScreenText: { type: Type.STRING }, sceneTransition: { type: Type.STRING }, onScreenTextAnimation: { type: Type.STRING }
                                        }, required: ["scene", "visual", "narration", "onScreenText", "sceneTransition", "onScreenTextAnimation"]
                                    }
                                },
                                cta: { type: Type.STRING }, musicSuggestion: { type: Type.STRING }
                            }, required: ["title", "hook", "scenes", "cta", "musicSuggestion"]
                        }
                    }
                });
                cost += calculateTextCost('pro', prompt, response.text);
                const script: VideoScriptContent = JSON.parse(response.text);
                generatedContent = { type: ContentType.Reel, script };
                break;
            }
            case ContentType.ViralVideo: {
                const prompt = `${masterPromptParts.join('\n\n')}\n\nCrie um conceito para um vídeo viral usando o modelo VEO. O resultado deve incluir o conceito geral (concept), uma sugestão de música (musicSuggestion), uma legenda para a rede social (legenda), hashtags, e uma lista de 2 a 3 prompts de vídeo (video_prompts) detalhados e em inglês para gerar as cenas do vídeo.`;
                const response = await ai.models.generateContent({
                    model: getTextModel(), contents: prompt,
                    config: {
                        responseMimeType: "application/json", responseSchema: {
                            type: Type.OBJECT, properties: {
                                concept: { type: Type.STRING }, musicSuggestion: { type: Type.STRING }, legenda: { type: Type.STRING },
                                hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
                                video_prompts: {
                                    type: Type.ARRAY, items: {
                                        type: Type.OBJECT, properties: {
                                            prompt: { type: Type.STRING },
                                            part: { type: Type.NUMBER }
                                        }, required: ["prompt"]
                                    }
                                }
                            }, required: ["concept", "musicSuggestion", "legenda", "hashtags", "video_prompts"]
                        }
                    }
                });
                cost += calculateTextCost('pro', prompt, response.text);
                const content: ViralVideoContent = JSON.parse(response.text);
                generatedContent = {
                    type: ContentType.ViralVideo, content,
                    videos: content.video_prompts.map(() => ({ url: null, status: 'idle', error: null }))
                };
                break;
            }
            default: throw new Error(`Content type ${contentType} not supported.`);
        }

        const result: FullGenerationResult = { analysis: null, content: generatedContent, cost_brl: cost };
        return { result, totalSize };

    } catch (e) {
        console.error(`Error generating content for ${contentType}:`, e);
        throw e;
    }
};
