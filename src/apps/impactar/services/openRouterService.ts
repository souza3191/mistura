// OpenRouter Service - Serviço dedicado para chamadas OpenRouter
// Criação deste arquivo separado evita dependência circular entre baseAi.ts e apiService.ts

import { getAIConfig } from './baseAi';

/**
 * Função auxiliar para chamadas OpenRouter
 */
export const callOpenRouter = async (model: string, prompt: string, apiKey: string, config?: any) => {
    try {
        const modelId = model.replace('openrouter/', '');
        console.log(`[OpenRouter] Chamando modelo: ${modelId}`);

        const isJsonResponse = config?.responseMimeType === "application/json" || config?.response_format?.type === "json_object";

        const messages: any[] = [];

        // Se for resposta JSON, injetamos um prompt de sistema para garantir robustez
        if (isJsonResponse) {
            messages.push({
                role: "system",
                content: "You are a professional assistant that responds ONLY with valid JSON. Do not include any conversational text, explanations, or markdown blocks unless explicitly requested. Ensure the JSON is perfectly formatted."
            });
        }

        messages.push({ role: "user", content: prompt });

        const body: any = {
            "model": modelId,
            "messages": messages,
            "temperature": config?.temperature ?? 0.7,
        };

        if (isJsonResponse) {
            body.response_format = { type: "json_object" };
        }

        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${apiKey}`,
                "Content-Type": "application/json",
                "HTTP-Referer": "https://impactar.prisma.ai",
                "X-Title": "Prisma AI"
            },
            body: JSON.stringify(body)
        });

        if (!response.ok) {
            const errorBody = await response.text();
            console.error(`[OpenRouter] Erro ${response.status}:`, errorBody);
            throw new Error(`OpenRouter Error (${response.status}): ${errorBody}`);
        }

        const data = await response.json();
        const content = data.choices?.[0]?.message?.content || "";

        // Log para debug interno (ajuda a identificar problemas de formato)
        if (isJsonResponse) {
            console.log(`[OpenRouter JSON Result]:`, content.substring(0, 200) + (content.length > 200 ? "..." : ""));
        }

        return content;
    } catch (e) {
        console.error("[OpenRouter] Falha na requisição:", e);
        throw e;
    }
};

/**
 * Testa se um modelo do OpenRouter está online e funcionando
 */
export const testOpenRouterModel = async (modelId: string, apiKey: string): Promise<{ success: boolean; message: string; latency: number }> => {
    const start = Date.now();
    try {
        await callOpenRouter(modelId, "Hello", apiKey);
        const latency = Date.now() - start;
        return { success: true, message: "Online", latency };
    } catch (e: any) {
        const latency = Date.now() - start;
        let errorMsg = "Erro desconhecido";
        if (e.message.includes("404")) errorMsg = "Modelo não encontrado (404)";
        else if (e.message.includes("429")) errorMsg = "Limite excedido (429)";
        else if (e.message.includes("401")) errorMsg = "Chave Inválida (401)";
        else errorMsg = e.message.substring(0, 50) + "...";

        return { success: false, message: errorMsg, latency };
    }
};

/**
 * Gera texto usando OpenRouter
 * Função dedicada para evitar dependência circular
 */
export const generateTextWithOpenRouter = async (
    prompt: string,
    config?: any
): Promise<string> => {
    const aiConfig = getAIConfig();
    const apiKey = aiConfig.openRouterApiKey;

    if (!apiKey) {
        throw new Error("Modelo do OpenRouter selecionado mas a API Key não está configurada no Cofre de Chaves.");
    }

    const model = aiConfig.textModel as string;
    return await callOpenRouter(model, prompt, apiKey, config);
};