import { UsageLog, UsageCategory } from '../types';
import { generateId } from '../utils/uuidUtils';

const USAGE_KEY = 'trgConteudo_apiUsage';

// UUID generation with fallback for environments without crypto.randomUUID
const generateUUID = (): string => {
    return generateId();
};

// Taxa de câmbio USD -> BRL (atualizar periodicamente)
const USD_TO_BRL = 6.00;

// Preços Estimados (USD) - Baseado no Google Cloud Vertex AI / AI Studio
// Nota: Estes são valores aproximados para referência.
const PRICING = {
    // Texto (Gemini 2.0 Flash)
    // ~$0.075 / 1M input tokens | ~$0.30 / 1M output tokens
    'text-input': 0.000000075,
    'text-output': 0.00000030,

    // Imagem (Imagen 4)
    'imagen-4-fast': 0.020,      // $0.02 por imagem (Fast)
    'imagen-4-standard': 0.040,  // $0.04 por imagem (Standard)
    'imagen-4-ultra': 0.060,     // $0.06 por imagem (Ultra)

    // Edição de Imagem (Gemini 2.0 Flash Image - Multimodal input)
    'image-edit': 0.004,
};

// Converter USD para BRL
const toBRL = (usd: number): string => {
    return `R$ ${(usd * USD_TO_BRL).toFixed(4)}`;
};

// Estimativa simples de tokens: 1 token ~= 4 caracteres
const estimateTokens = (text: string): number => {
    return Math.ceil(text.length / 4);
};

export const logTextUsage = (inputChars: number, outputChars: number, description: string, category?: UsageCategory, model: string = 'gemini-2.0-flash') => {
    const inputTokens = Math.ceil(inputChars / 4);
    const outputTokens = Math.ceil(outputChars / 4);

    const cost = (inputTokens * PRICING['text-input']) + (outputTokens * PRICING['text-output']);

    const log: UsageLog = {
        id: generateUUID(),
        timestamp: Date.now(),
        type: 'text',
        model: model,
        cost: cost,
        details: description,
        tokens: inputTokens + outputTokens,
        category: category || 'outro'
    };

    saveLog(log);
    console.log(`💰 Custo de Texto: ${toBRL(cost)} | ${description} | ${inputTokens + outputTokens} tokens | Cat: ${category || 'outro'}`);
};

export const logImageUsage = (count: number, model: string, description: string, category?: UsageCategory) => {
    let costPerUnit = 0;
    let modelName = model;

    if (model === 'gemini-image' || model.includes('flash-image')) {
        costPerUnit = PRICING['image-edit'];
        modelName = 'gemini-2.0-flash';

        // NOVOS MODELOS (Portraits & Premium)
    } else if (model.includes('flux-pulid')) {
        costPerUnit = 0.045;
        modelName = 'flux-dev-pulid';
    } else if (model.includes('instant-id')) {
        costPerUnit = 0.035;
        modelName = 'instant-id';
    } else if (model.includes('gpt-image-1.5')) {
        costPerUnit = 0.080;
        modelName = 'gpt-image-1.5';

        // IMAGEN 4 (Google Native)
    } else if (model.includes('imagen-4')) {
        if (model.includes('ultra')) {
            costPerUnit = 0.060; // Ultra
            modelName = 'imagen-4-ultra';
        } else if (model.includes('fast')) {
            costPerUnit = 0.020; // Fast
            modelName = 'imagen-4-fast';
        } else {
            costPerUnit = 0.040; // Standard (default)
            modelName = 'imagen-4-standard';
        }

    } else if (model.startsWith('replicate/')) {
        // Replicate models pricing (USD)
        switch (model) {
            case 'replicate/flux-schnell':
                costPerUnit = 0.003; // ~$0.003 USD (Muito barato)
                break;
            case 'replicate/flux-dev':
                costPerUnit = 0.030; // ~$0.03 USD
                break;
            case 'replicate/flux-pro':
                costPerUnit = 0.055; // ~$0.055 USD
                break;
            case 'replicate/z-image-turbo':
                costPerUnit = 0.040; // ~$0.04 USD (Turbo but high quality)
                break;
            case 'replicate/flux-dev-ip-adapter':
                costPerUnit = 0.050; // ~$0.05 USD
                break;
            case 'replicate/tencentarc/photomaker-v2':
                costPerUnit = 0.045; // ~$0.045 USD (Based on average GPU runtime)
                break;
            case 'replicate/ideogram-v3-turbo':
                costPerUnit = 0.030; // ~$0.03 USD
                break;
            case 'replicate/juggernaut-xl-v9':
                costPerUnit = 0.008;
                break;
            case 'replicate/juggernaut-xl-v9-controlnet-face-id':
                costPerUnit = 0.020;
                break;
            case 'replicate/sdxl-turbo':
                costPerUnit = 0.001;
                break;
            case 'replicate/playground-v2-5':
                costPerUnit = 0.005;
                break;
            case 'replicate/realvisxl-v4-ip-adapter':
                costPerUnit = 0.020;
                break;
            default:
                costPerUnit = 0.025; // Default fallback
        }
    } else {
        costPerUnit = PRICING['image-edit'];
    }

    const totalCost = count * costPerUnit;

    const log: UsageLog = {
        id: generateUUID(),
        timestamp: Date.now(),
        type: 'image',
        model: modelName,
        cost: totalCost,
        details: `${description} (${count} imagem${count > 1 ? 's' : ''})`,
        imageCount: count,
        category: category || 'outro'
    };

    saveLog(log);
    console.log(`🖼️ Custo de Imagem: ${toBRL(totalCost)} | ${count} imagem${count > 1 ? 's' : ''} × ${toBRL(costPerUnit)} | ${description} | Cat: ${category || 'outro'}`);
};

const saveLog = (log: UsageLog) => {
    try {
        const stored = localStorage.getItem(USAGE_KEY);
        const logs: UsageLog[] = stored ? JSON.parse(stored) : [];

        // Mantém apenas os últimos 500 registros para não estourar o localStorage
        const updatedLogs = [log, ...logs].slice(0, 500);

        localStorage.setItem(USAGE_KEY, JSON.stringify(updatedLogs));
    } catch (e) {
        console.error("Falha ao salvar log de uso", e);
    }
};

export const getUsageReport = (): UsageLog[] => {
    try {
        const stored = localStorage.getItem(USAGE_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch {
        return [];
    }
};

export const clearUsageLogs = () => {
    localStorage.removeItem(USAGE_KEY);
};

export const calculateTotalCost = (logs: UsageLog[]): number => {
    return logs.reduce((acc, log) => acc + log.cost, 0);
};