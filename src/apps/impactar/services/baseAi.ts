
import { GoogleGenAI, Modality, Type, type Schema } from "@google/genai";
import { AIConfig } from '../types';
import { generateTextWithOpenRouter } from './openRouterService';
import { groqManager } from '../../../services/GroqManager';

// Singleton para a instância do Google AI
let aiInstance: GoogleGenAI | null = null;

const getAi = () => {
    if (!aiInstance) {
        const apiKey = import.meta.env.VITE_API_KEY || "";
        if (!apiKey) {
            console.warn("[BaseAI] API Key não configurada! O SDK direto não funcionará. Configure VITE_API_KEY no arquivo .env.local");
            return null;
        }
        aiInstance = new GoogleGenAI({ apiKey });
    }
    return aiInstance;
};

// Instância exportada via Proxy para evitar crash no boot
// Só tentará inicializar (e possivelmente falhar) quando uma propriedade for acessada
export const ai = new Proxy({} as GoogleGenAI, {
    get: (_, prop) => {
        const instance = getAi();
        if (!instance) {
            throw new Error("Google AI SDK acessado mas a API Key não está configurada.");
        }
        return (instance as any)[prop];
    }
});

export const IMAGE_EDIT_MODEL = 'gemini-1.5-flash'; // Safer default for general editing

// Configuração Padrão - ALINHADA COM MISSION CONTROL v2.4
export const DEFAULT_AI_CONFIG: AIConfig = {
    textModel: 'groq/llama-3.3-70b-versatile',
    imageModel: 'imagen-4.0-fast-generate-001',
    activeModels: {
        trgAnalysis: 'groq/llama-3.3-70b-versatile',
        trgChat: 'groq/llama-3.3-70b-versatile',
        bodyReading: 'gemini-2.5-flash',
        marketing: 'groq/llama-3.3-70b-versatile',
        imageGen: 'imagen-4.0-fast-generate-001',
        portraitGen: 'gemini-2.5-flash-image'
    }
};

const AI_CONFIG_KEY = 'trgConteudo_aiConfig';

export const getAIConfig = (): AIConfig => {
    try {
        const stored = localStorage.getItem(AI_CONFIG_KEY);
        if (stored) {
            const parsed = JSON.parse(stored);
            const config = { ...DEFAULT_AI_CONFIG, ...parsed };

            // Validação de nomes de modelos (MIGRAÇÃO)
            const validTextModels = [
                'gemini-2.5-flash',
                'gemini-2.0-flash',
                'gemini-1.5-flash',
                'gemini-1.5-pro'
            ];

            if (!validTextModels.includes(config.textModel) &&
                !config.textModel.startsWith('groq/') &&
                !config.textModel.startsWith('openrouter/')) {
                console.warn(`[BaseAI] Modelo de texto inválido "${config.textModel}", resetando para o padrão.`);
                config.textModel = DEFAULT_AI_CONFIG.textModel;
            }

            // Validação de modelos de imagem (MIGRAÇÃO)
            const validImageModels = [
                'imagen-4.0-fast-generate-001',
                'gemini-2.5-flash-image',
                'gemini-2.5-flash',
                'gemini-2.0-flash'
            ];

            const invalidImageModels = [
                'imagen-3.0-generate-001',
                'imagen-2.0-generate-001',
                'gemini-2.0-flash-exp',
                'gemini-2.0-flash-preview-image-generation'
            ];

            if (invalidImageModels.includes(config.imageModel) ||
                (!validImageModels.includes(config.imageModel) &&
                    !config.imageModel.startsWith('replicate/'))) {
                console.warn(`[BaseAI] Modelo de imagem inválido "${config.imageModel}", resetando para o padrão.`);
                config.imageModel = DEFAULT_AI_CONFIG.imageModel;
            }

            // Normalizar campos de activeModels
            if (config.activeModels) {
                // Ensure all registry keys exist
                config.activeModels = { ...DEFAULT_AI_CONFIG.activeModels, ...config.activeModels };

                Object.keys(config.activeModels).forEach(key => {
                    const modelName = config.activeModels[key as keyof typeof config.activeModels];
                    if (typeof modelName === 'string' && modelName.includes('-lite')) {
                        (config.activeModels as any)[key] = modelName.replace('-lite', ''); // ex: 2.5-flash-lite -> 2.5-flash
                    }

                    // Corrigir modelos de imagem inválidos em activeModels
                    if ((key === 'imageGen' || key === 'portraitGen') && invalidImageModels.includes(modelName as string)) {
                        console.warn(`[BaseAI] Modelo de imagem inválido em activeModels.${key}: "${modelName}", resetando para o padrão.`);
                        (config.activeModels as any)[key] = DEFAULT_AI_CONFIG.activeModels[key as keyof typeof DEFAULT_AI_CONFIG.activeModels];
                    }
                });
            }

            return config;
        }
        return DEFAULT_AI_CONFIG;
    } catch {
        return DEFAULT_AI_CONFIG;
    }
};

export const getTextModel = (key?: keyof AIConfig['activeModels']) => {
    const config = getAIConfig();
    if (key && config.activeModels && config.activeModels[key]) {
        return config.activeModels[key];
    }
    return config.textModel || DEFAULT_AI_CONFIG.textModel;
};

export const getImageModel = (key?: keyof AIConfig['activeModels']) => {
    const config = getAIConfig();
    if (key && config.activeModels && config.activeModels[key]) {
        return config.activeModels[key];
    }
    return config.imageModel || DEFAULT_AI_CONFIG.imageModel;
};

/**
 * Função helper para delay
 */
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Função para chamar o proxy local do Google AI (evita CORS)
 * Retorna null se o proxy não estiver disponível
 */
const callGoogleAIProxy = async (model: string, contents: any[], config?: any): Promise<string | null> => {
    const proxyUrl = '/api/google-ai/generate';
    const apiKey = import.meta.env.VITE_API_KEY;

    try {
        const response = await fetch(proxyUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model,
                contents,
                config,
                apiKey
            })
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ error: response.statusText }));

            // SE FOR QUOTA EXCEDIDA (429), retornamos um erro especial
            if (response.status === 429) {
                return "ERR_RATE_LIMIT";
            }

            console.warn('[BaseAI Proxy] Erro no proxy:', errorData);
            return null;
        }

        const data = await response.json();

        // Extrair texto da resposta do proxy
        if (data.candidates && data.candidates[0] && data.candidates[0].content) {
            const parts = data.candidates[0].content.parts;
            if (parts && parts[0] && parts[0].text) {
                return parts[0].text;
            }
        }

        return null;
    } catch (e) {
        console.warn('[BaseAI Proxy] Proxy não disponível ou erro:', e);
        return null;
    }
};

/**
 * Função unificada para geração de texto (suporta Google e OpenRouter)
 * Inclui retry automático e proxy para lidar com erros de rede transitórios
 */
export const generateText = async (prompt: string, config?: any, maxRetries: number = 3, activeModelKey?: keyof AIConfig['activeModels']): Promise<string> => {
    const textModel = getTextModel(activeModelKey) as string;

    // CASO ESPECIAL 1: Groq direto (modelo começa com 'groq/')
    if (textModel.startsWith('groq/')) {
        const modelName = textModel.replace('groq/', '');
        console.log(`[BaseAI] Usando Groq modelo: ${modelName}`);

        const groqKey = groqManager.getNextKey();
        if (!groqKey) {
            throw new Error("Modelo Groq selecionado mas nenhuma chave foi configurada no Cofre de Chaves. Vá em Configurações > Cofre de Chaves e adicione uma chave Groq.");
        }

        try {
            // Se é pedido JSON, adiciona instrução no prompt
            let enhancedPrompt = prompt;
            if (config?.responseMimeType === "application/json") {
                enhancedPrompt = `${prompt}\n\nIMPORTANT: Return your response as a valid JSON object. Do NOT include any other text, markdown formatting, or explanation outside the JSON object.`;
            }

            const response = await groqManager.chatCompletion({
                model: modelName,
                messages: [
                    {
                        role: "user",
                        content: enhancedPrompt
                    }
                ],
                temperature: 0.7,
                max_tokens: 4096
            });

            const content = response.choices?.[0]?.message?.content;
            if (!content) {
                throw new Error("Groq não retornou conteúdo na resposta.");
            }

            console.log(`[BaseAI] ✅ Groq funcionou para ${modelName}!`);
            return content;
        } catch (e: any) {
            console.error(`[BaseAI] Erro ao chamar Groq:`, e);
            throw new Error(`Falha no modelo Groq (${modelName}): ${e.message || e}`);
        }
    }

    // CASO ESPECIAL 2: OpenRouter (Groq, Llama via OpenRouter, etc.)
    if (textModel.startsWith('openrouter/')) {
        const aiConfig = getAIConfig();
        const apiKey = aiConfig.openRouterApiKey;
        if (!apiKey) {
            throw new Error("Modelo do OpenRouter selecionado mas a API Key não está configurada no Cofre de Chaves.");
        }

        const { callOpenRouter } = await import('./openRouterService');
        return await callOpenRouter(textModel, prompt, apiKey, config);
    }

    let lastError: any;
    const apiKey = import.meta.env.VITE_API_KEY;

    if (!apiKey) {
        throw new Error("API Key do Google AI não configurada. Configure VITE_API_KEY no arquivo .env.local");
    }

    // Preparar a estrutura de contents
    const contents = [{ role: "user", parts: [{ text: prompt }] }];

    // Preparar generation config
    const generationConfig: any = {};
    if (config?.responseMimeType === "application/json") {
        generationConfig.responseMimeType = "application/json";
        if (config?.responseSchema) {
            generationConfig.responseSchema = config.responseSchema;
        }
    }

    // TENTATIVA 1: Usar proxy local (com retry para 429)
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            console.log(`[BaseAI] Solicitando ${textModel} via proxy local (tentativa ${attempt}/${maxRetries})...`);
            const proxyResult = await callGoogleAIProxy(textModel, contents, generationConfig);

            if (proxyResult === "ERR_RATE_LIMIT") {
                if (attempt < maxRetries) {
                    const waitTime = Math.pow(2, attempt) * 1000 + Math.random() * 1000;
                    console.warn(`[BaseAI] Limite de cota no proxy. Aguardando ${Math.round(waitTime / 1000)}s...`);
                    await delay(waitTime);
                    continue;
                }
            }

            if (proxyResult) {
                console.log(`[BaseAI] ✅ Proxy funcionou para o modelo ${textModel}!`);
                return proxyResult;
            }

            // Se proxyResult for null, significa que o proxy falhou de forma não-quota
            console.log(`[BaseAI] ⚠️ Proxy não disponível ou falhou, usando SDK direto como fallback...`);
            break;
        } catch (e: any) {
            console.error(`[BaseAI Proxy] Erro na tentativa ${attempt}:`, e);
            if (attempt === maxRetries) break;
            await delay(1000 * attempt);
        }
    }

    // TENTATIVA 2: Usar SDK direto com retry (fallback)
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            console.log(`[BaseAI] Gerando texto com ${textModel} (tentativa ${attempt}/${maxRetries})...`);

            const result = await ai.models.generateContent({
                model: textModel,
                contents,
                config: generationConfig
            });

            if (result.text) return result.text;
            throw new Error("A IA retornou uma resposta vazia.");

        } catch (e: any) {
            lastError = e;
            console.error(`[BaseAI SDK] Erro na tentativa ${attempt}:`, e);

            const errorStr = String(e);
            const isRateLimit = errorStr.includes('429') || errorStr.includes('RESOURCE_EXHAUSTED') || errorStr.includes('QUOTA_EXHAUSTED');

            if (isRateLimit && attempt < maxRetries) {
                const waitTime = Math.pow(2, attempt) * 1000 + Math.random() * 1000;
                console.warn(`[BaseAI] Limite de cota no SDK. Aguardando ${Math.round(waitTime / 1000)}s...`);
                await delay(waitTime);
                continue;
            }

            if (attempt < maxRetries && (errorStr.includes('fetch') || errorStr.includes('Network'))) {
                await delay(1000 * attempt);
                continue;
            }

            throw e;
        }
    }

    throw new Error(`Falha ao gerar texto após ${maxRetries} tentativas: ${lastError?.message || lastError}`);
};

export { Modality, Type, type Schema };
