import { Modality, Type, type Schema, generateText, getAIConfig, DEFAULT_AI_CONFIG, ai, IMAGE_EDIT_MODEL } from './baseAi';
import { ContentType, type FullGenerationResult, type APIResponse, type PostingFrequency, type CalendarSuggestion, type VideoScriptContent, type TrendingTopic, GeneratedLogo, DetectedGender, TextOverlay, AIConfig, TextModelId, ImageModelId, GeneratedVisualAsset, VisualAssetOptions } from '../types';
import { logTextUsage, logImageUsage } from './usageService';
import { generateWithFullTeam, generateMagneticHeadlines, generateEngagingCaption, addEngagementElements, generateStrategicHashtags, generateVideoHook, type EnhancedContent } from './contentTeamService';
import { generatePortraitPromptSuggestion } from '../portrait-studio/services/portraitService';
import { emitProgress } from '../components/GeneratingScreen';
import { callOpenRouter, testOpenRouterModel } from './openRouterService';

// Helper para delay
const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Salvar configuracao
export const saveAIConfig = (config: AIConfig) => {
    localStorage.setItem('trgConteudo_aiConfig', JSON.stringify(config));
};

// O apiService agora usa as funções exportadas diretamente do baseAi.ts
// para garantir consistência em todo o app.
import { getTextModel, getImageModel } from './baseAi';

const getOpenRouterKey = () => getAIConfig().openRouterApiKey;


// Re-exportar generateText para manter compatibilidade com componentes que importam de apiService
export { generateText };

/**
 * Sanitiza uma string JSON, removendo ou corrigindo caracteres inválidos
 * que a IA pode retornar (backticks, quebras de linha malformadas, etc.)
 */
const sanitizeJsonString = (text: string): string => {
    // Remove zero-width chars e caracteres invisíveis
    let sanitized = text.replace(/[\u200B-\u200D\uFEFF\u00A0]/g, '');

    // Processa conteúdo dentro de strings (entre aspas duplas)
    sanitized = sanitized.replace(/"((?:[^"\\]|\\.)*)"/g, (match, content) => {
        // Escapa caracteres de controle no conteúdo da string
        const escapedContent = content
            .replace(/\\/g, '\\\\')  // Escapa backslashes
            .replace(/\n/g, '\\n')   // Escapa quebras de linha
            .replace(/\r/g, '\\r')   // Escapa carriage return
            .replace(/\t/g, '\\t')   // Escapa tabs
            .replace(/"/g, '\\"');    // Escapa aspas duplas
        return `"${escapedContent}"`;
    });

    // Normaliza quebras de linha fora de strings
    sanitized = sanitized.replace(/\r\n/g, '\n');

    // Substitui aspas triplas por nada (comum em alguns modelos como Llama/Groq)
    sanitized = sanitized.replace(/"""json\s*/g, '');
    sanitized = sanitized.replace(/"""\s*/g, '');

    // Substitui backticks por aspas duplas (apenas se parecerem estar sendo usados como aspas, 
    // mas cuidado para não quebrar JSON válido que já foi extraído)
    // sanitized = sanitized.replace(/`([^`]*)`/g, '"$1"'); // Desativado para evitar falsos positivos

    // Remove trailing commas antes de } ou ]
    sanitized = sanitized.replace(/,\s*([}\]])/g, '$1');

    return sanitized.trim();
};

const extractJson = (text: string): string | null => {
    console.log('[extractJson] Iniciando extração de JSON. Tamanho do texto:', text?.length);
    if (!text) return null;

    // 1. Tentar encontrar bloco markdown de JSON (backticks ou aspas triplas)
    // Regex aprimorada para ser menos gananciosa e mais flexível
    const markdownRegex = /(?:```json|"""json|```|""")\n?([\s\S]+?)\n?(?:```|""")/i;
    const match = markdownRegex.exec(text);

    let contentToParse = text.trim();
    if (match && match[1]) {
        contentToParse = match[1].trim();
        console.log('[extractJson] JSON extraído de bloco markdown.');
    } else {
        // Se não houver markdown, tenta encontrar pelos delimitadores { } ou [ ]
        const firstBrace = text.indexOf('{');
        const firstBracket = text.indexOf('[');
        const lastBrace = text.lastIndexOf('}');
        const lastBracket = text.lastIndexOf(']');

        let startIdx = -1;
        let endIdx = -1;

        if (firstBrace !== -1 && (firstBracket === -1 || firstBrace < firstBracket)) {
            startIdx = firstBrace;
            endIdx = lastBrace;
        } else if (firstBracket !== -1) {
            startIdx = firstBracket;
            endIdx = lastBracket;
        }

        if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
            contentToParse = text.substring(startIdx, endIdx + 1);
            console.log('[extractJson] JSON extraído por delimitadores físicos.');
        }
    }

    // 2. Verificar o balanceamento do JSON extraído
    const openBraces = (contentToParse.match(/{/g) || []).length;
    const closeBraces = (contentToParse.match(/}/g) || []).length;
    const openBrackets = (contentToParse.match(/\[/g) || []).length;
    const closeBrackets = (contentToParse.match(/\]/g) || []).length;

    console.log('[extractJson] Balance de colchetes:', {
        braces: `${openBraces} abertas / ${closeBraces} fechadas`,
        brackets: `${openBrackets} abertas / ${closeBrackets} fechadas`
    });

    if (openBraces === closeBraces && openBrackets === closeBrackets && openBraces > 0) {
        return contentToParse;
    }

    console.warn('[extractJson] ⚠️ JSON com balanceamento incorreto ou vazio, tentando reparação parcial...');

    // Tentar encontrar um ponto de fechamento válido (reparação)
    let balanceBraces = 0;
    let balanceBrackets = 0;
    let validEndIdx = -1;

    for (let i = 0; i < contentToParse.length; i++) {
        const char = contentToParse[i];
        if (char === '{') balanceBraces++;
        if (char === '}') balanceBraces--;
        if (char === '[') balanceBrackets++;
        if (char === ']') balanceBrackets--;

        if (i > 0 && balanceBraces === 0 && balanceBrackets === 0) {
            validEndIdx = i;
            break; // Para no primeiro objeto completo encontrado
        }
    }

    if (validEndIdx !== -1) {
        return contentToParse.substring(0, validEndIdx + 1);
    }

    console.warn('[extractJson] ❌ Não foi possível extrair um JSON válido do texto');
    return null;
};

const parseJsonResponse = <T>(text: string, errorMessage: string): T => {
    // Aplicar sanitização completa no texto
    let cleanedText = sanitizeJsonString(text);

    if (!cleanedText) {
        throw new Error("A IA retornou uma resposta vazia.");
    }

    try {
        return JSON.parse(cleanedText) as T;
    } catch (e) {
        console.warn("Falha na analise direta do JSON, tentando extrair do markdown.", e);

        // Tentar extrair de bloco markdown primeiro
        const markdownMatch = cleanedText.match(/```json\s*([\s\S]+?)\s*```/)
            || cleanedText.match(/```\s*([\s\S]+?)\s*```/);

        if (markdownMatch) {
            const sanitized = sanitizeJsonString(markdownMatch[1].trim());
            try {
                return JSON.parse(sanitized) as T;
            } catch (e2) {
                console.warn("Falha ao analisar JSON do markdown, tentando extração por índices.");
            }
        }

        // Tentar encontrar o primeiro { ou [ e o último } ou ]
        const extractedJson = extractJson(cleanedText);
        if (extractedJson) {
            const sanitized = sanitizeJsonString(extractedJson);
            try {
                return JSON.parse(sanitized) as T;
            } catch (e2) {
                console.error("Falha ao analisar o JSON extraido:", e2);
                console.error("Texto problemático (primeiros 200 chars):", sanitized.substring(0, 200));

                // 🆕 TENTATIVA DE REPARAÇÃO DE JSON TRUNCADO
                console.warn("[parseJsonResponse] 🆕 Tentando reparar JSON truncado...");

                // Procura o último valor completo antes de onde o JSON foi cortado
                const truncatedRepaired = attemptRepairTruncatedJson(sanitized);

                if (truncatedRepaired) {
                    try {
                        return JSON.parse(truncatedRepaired) as T;
                    } catch (e3) {
                        console.warn("Falha ao analisar JSON reparado, tentando outra abordagem.");
                        // Tenta remover trailing comma e parsear
                        const noTrailingComma = sanitized.replace(/,(\s*[}\]])/g, '$1');
                        try {
                            return JSON.parse(noTrailingComma) as T;
                        } catch (e4) {
                            throw new Error(`${errorMessage} (mesmo apos a extracao e reparacao).`);
                        }
                    }
                }

                throw new Error(`${errorMessage} (mesmo apos a extracao).`);
            }
        } else {
            console.error("Nao foi possivel extrair um objeto JSON do texto da IA.");
            console.error("Texto recebido (primeiros 500 chars):", cleanedText.substring(0, 500));
            throw new Error(errorMessage);
        }
    }
};

/**
 * Tenta reparar um JSON truncado fechando objetos/arrays incompletos
 */
const attemptRepairTruncatedJson = (jsonStr: string): string | null => {
    console.log('[attemptRepairTruncatedJson] Analisando JSON truncado para reparação...');

    // Remove espaços extras
    let cleaned = jsonStr.trim();

    console.log('[attemptRepairTruncatedJson] Últimos 200 chars antes da reparação:', cleaned.slice(-200));
    console.log('[attemptRepairTruncatedJson] Comprimento do JSON:', cleaned.length);

    // 🆕 ESTRATÉGIA 1: Identificar propriedade incompleta no final e removê-la
    // Procura por: "key": "valor incompleto sem fechamento
    // Exemplo: "image_prompt": "texto muito longo cortado aqui sem fechar aspas
    const incompletePropertyMatch = cleaned.match(/,\s*"([^"]+)":\s*"([^"]*)$/);
    if (incompletePropertyMatch) {
        console.log('[attemptRepairTruncatedJson] 🔧 Detectado propriedade incompleta no final, removendo...');
        // Remove a propriedade incompleta até a vírgula anterior ou o início do objeto
        const lastCommaIndex = cleaned.lastIndexOf(',');
        if (lastCommaIndex > 0) {
            cleaned = cleaned.substring(0, lastCommaIndex);
            console.log('[attemptRepairTruncatedJson] 🔧 Propriedade incompleta removida');
        }
    }

    // 🆕 ESTRATÉGIA 2: Encontrar string aberta no final e fechá-la
    // Procura por: "key": "valor incompleto sem fechamento
    const openStringMatch = cleaned.match(/:\s*"([^"]*)$/);
    if (openStringMatch && !cleaned.endsWith('}') && !cleaned.endsWith(']')) {
        console.log('[attemptRepairTruncatedJson] 🔧 Detectado string aberta no final, fechando...');
        // Fecha a string aberta
        cleaned = cleaned.replace(/:\s*"([^"]*)$/, ': ""');
    }

    // 🆕 ESTRATÉGIA 3: Encontrar valor string incompleto entre aspas e remover
    // Procura por: "texto sem fechamento ou "texto com mais uma aspa no meio
    const lastOpenQuoteIndex = cleaned.lastIndexOf('"');
    const lastCloseQuoteIndex = cleaned.lastIndexOf('"', lastOpenQuoteIndex + 1);

    // Se há uma aspa aberta que não foi fechada
    if (lastOpenQuoteIndex > -1 && lastCloseQuoteIndex === -1) {
        console.log('[attemptRepairTruncatedJson] 🔧 Detectado aspa não fechada, procurando ponto de corte...');
        // Encontra a última vírgula ou dois pontos antes da aspa aberta
        const lastCommaIndex = cleaned.lastIndexOf(',', lastOpenQuoteIndex);
        const lastColonIndex = cleaned.lastIndexOf(':', lastOpenQuoteIndex);

        const cutoffIndex = Math.max(lastCommaIndex, lastColonIndex);

        if (cutoffIndex > 0) {
            cleaned = cleaned.substring(0, cutoffIndex);
            // Remove a vírgula se ela for o que sobrou no final
            cleaned = cleaned.replace(/,\s*$/, '');
            console.log('[attemptRepairTruncatedJson] 🔧 Texto incompleto removido');
        }
    }

    // Remove trailing commas se existirem
    cleaned = cleaned.replace(/,(\s*[}\]])/g, '$1');

    // 🆕 ESTRATÉGIA 4: Verificar e corrigir balanceamento de chaves/colchetes
    const openBraces = (cleaned.match(/{/g) || []).length;
    const closeBraces = (cleaned.match(/}/g) || []).length;
    const openBrackets = (cleaned.match(/\[/g) || []).length;
    const closeBrackets = (cleaned.match(/\]/g) || []).length;

    console.log('[attemptRepairTruncatedJson] Balanceamento após reparação:', {
        braces: `${openBraces}/${closeBraces}`,
        brackets: `${openBrackets}/${closeBrackets}`
    });

    // Adiciona fechamentos faltantes
    let repaired = cleaned;
    const missingBraces = openBraces - closeBraces;
    const missingBrackets = openBrackets - closeBrackets;

    if (missingBraces > 0) {
        repaired += '}'.repeat(missingBraces);
        console.log(`[attemptRepairTruncatedJson] 🔧 Adicionou ${missingBraces} fechamento(s) de objeto`);
    }
    if (missingBrackets > 0) {
        repaired += ']'.repeat(missingBrackets);
        console.log(`[attemptRepairTruncatedJson] 🔧 Adicionou ${missingBrackets} fechamento(s) de array`);
    }

    // 🆕 ESTRATÉGIA 5: Última tentativa - garantir que termina com } ou ]
    // Se não termina com fechamento válido, tenta fechar o objeto atual
    if (!repaired.endsWith('}') && !repaired.endsWith(']')) {
        console.log('[attemptRepairTruncatedJson] 🔧 JSON não termina com fechamento, adicionando...');
        if (openBraces > closeBraces) {
            repaired += '}';
        } else if (openBrackets > closeBrackets) {
            repaired += ']';
        }
    }

    // Validação final
    try {
        const parsed = JSON.parse(repaired);
        console.log('[attemptRepairTruncatedJson] ✅ JSON reparado com sucesso!');
        console.log('[attemptRepairTruncatedJson] Campos no JSON reparado:', Object.keys(parsed));
        return repaired;
    } catch (e) {
        console.warn('[attemptRepairTruncatedJson] ⚠️ Não foi possível reparar o JSON automaticamente');
        console.warn('[attemptRepairTruncatedJson] Erro:', (e as Error).message);
        return null;
    }
};

const applyWatermark = async (
    baseImage: { data: string; mimeType: string },
    brandImage: { data: string; mimeType: string } | null,
    shouldApplyLogo: boolean,
    socialHandle: string,
    shouldApplyHandle: boolean
): Promise<{ data: string, mimeType: string }> => {
    let promptParts: any[] = [];
    let promptText = "Do NOT change the subject or composition. Only add these elements subtly:\n";
    if (shouldApplyLogo && brandImage) {
        promptParts.push({ inlineData: { data: brandImage.data, mimeType: brandImage.mimeType } });
        promptText += "- Add the provided logo to a corner.\n";
    }
    if (shouldApplyHandle && socialHandle) {
        promptText += `- Add the text "${socialHandle}" near the logo or in a corner.`;
    }
    if (promptParts.length === 0 && !shouldApplyHandle) return baseImage;

    try {
        const imagePart = { inlineData: { data: baseImage.data, mimeType: baseImage.mimeType } };
        promptParts.unshift(imagePart);
        promptParts.push({ text: promptText });

        const response = await ai.models.generateContent({
            model: IMAGE_EDIT_MODEL,
            contents: { parts: promptParts },
            config: { responseModalities: [Modality.IMAGE] },
        });

        // LOG USAGE
        logImageUsage(1, 'gemini-image', 'Aplicacao de Marca D\'agua', 'edicao-imagem');

        const candidate = response.candidates?.[0];
        if (candidate?.content?.parts) {
            for (const part of candidate.content.parts) {
                if (part.inlineData) return { data: part.inlineData.data, mimeType: part.inlineData.mimeType };
            }
        }
        return baseImage;
    } catch (e) {
        return baseImage;
    }
};

export const generateLogo = async (
    companyDescription: string,
    brandMessage: string,
    logoName: string
): Promise<{ logos: GeneratedLogo[], error: string | null }> => {
    // Prompt do Diretor de Arte - Nivel World-Class (Especialista em Terapia Emocional)
    const prompt = `You are a Visionary Brand Identity Director specialized in MENTAL HEALTH & EMOTIONAL THERAPY brands. Your goal is to create 4 AWARD-WINNING logo concepts that convey healing, balance, and emotional intelligence.

CONTEXT:
- Brand: ${companyDescription}
- Message: "${brandMessage}"
- Name: "${logoName || 'Brand Symbol'}"
- NICHE: Emotional Therapy, Psychology, Mental Wellness, TRG.

CREATE 4 DISTINCT CONCEPTS TAILORED FOR THERAPY (Avoid generic hearts/brains):

1. **The "Clarity & Connection" (Tech/Minimalist)**:
   - Concept: Neural pathways, connecting dots, geometric balance, clarity of mind.
   - Vibe: Professional, scientific, structured, trustworthy.
   - Symbols: Interconnected lines, stylized spark, symmetrical geometric shapes representing order from chaos.

2. **The "Inner Value" (Modern Luxury)**:
   - Concept: Self-worth, preciousness of soul, elevation.
   - Vibe: Premium, elegant, sophisticated, high-end wellness.
   - Symbols: Abstract diamond/gem shapes, golden ratio circles, refined monograms, sun rays.

3. **The "Growth & Flow" (Organic)**:
   - Concept: Emotional fluidity, personal growth, nature, healing.
   - Vibe: Calming, human, soft, welcoming, approachable.
   - Symbols: Fluid waves, abstract leaves/lotus (modernized), river paths, soft curves representing embrace.

4. **The "Resilience & Strength" (Bold Icon)**:
   - Concept: Inner strength, protection, transformation, breakthrough.
   - Vibe: Empowering, strong, impactful, confident.
   - Symbols: Shield metaphors, upward arrows, solid pillars, abstract phoenix or rising sun.

DESIGN RULES:
- **FOCUS ON THE SYMBOL**: The icon must be the hero. It should look like a modern app icon or premium studio brand.
- **COLOR PALETTE**: Use calming but confident colors (Teal, Sage Green, Deep Blue, Warm Terracotta, Soft Gold).
- **AVOID**: Cliche literal brains, sad faces, generic medical crosses, messy sketches.

Return ONLY a JSON array with 4 objects: [{ "prompt": "Detailed visual description of the logo symbol and style..." }]`;

    try {
        const responseText = await generateText(prompt, {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: { type: Type.OBJECT, properties: { prompt: { type: Type.STRING } } }
            }
        }, 3, 'trgAnalysis');

        // LOG USAGE
        logTextUsage(prompt.length, responseText.length, 'Geracao de Prompts de Logo', 'outro', getTextModel('trgAnalysis'));

        const promptObjects = parseJsonResponse<{ prompt: string }[]>(responseText, "Falha JSON Logos");

        const logos: GeneratedLogo[] = [];

        for (const p of promptObjects) {
            try {
                // Prompt Final de Renderizacao - Otimizado para Beleza e Impacto
                const finalPrompt = `
                    masterpiece logo design, ${p.prompt}, 
                    centered on white background, 
                    vector aesthetics, 
                    perfect geometry, golden ratio, 
                    high contrast, 8k resolution, 
                    dribbble trending, behance featured, 
                    sharp edges, professional studio lighting.
                    Avoid: text, letters, words, typography, watermark, blur, noise, distortion, realistic photo, complex details, shadows.
                `.replace(/\s+/g, ' ').trim();

                const imageModel = getImageModel('imageGen');
                const imageBase64 = await generateImageInternal(imageModel, finalPrompt, '1:1');

                // LOG USAGE
                logImageUsage(1, imageModel, 'Geracao de Logo (Imagem)', 'outro');

                if (imageBase64) {
                    const url = `data:image/png;base64,${imageBase64}`;
                    logos.push({ url, prompt: p.prompt });
                }
            } catch (e) {
                console.error(e);
            }
        }
        return { logos, error: null };
    } catch (e) {
        return { logos: [], error: e instanceof Error ? e.message : "Erro desconhecido" };
    }
};

/**
 * Valida e corrige texto em portugues para renderizacao em imagem.
 * VERSAO APRIMORADA: Corrige ortografia, gramatica, concordancia e acentuacao.
 */
const validatePortugueseText = async (text: string): Promise<{ correctedText: string; wasFixed: boolean; issues: string[] }> => {
    if (!text || text.trim().length === 0) {
        return { correctedText: '', wasFixed: false, issues: [] };
    }

    const validationPrompt = `Voce e um revisor ESPECIALISTA em Lingua Portuguesa do Brasil.

    TAREFA CRITICA: Revise e corrija o texto abaixo para exibicao profissional em materiais de marketing.
    
    TEXTO ORIGINAL: "${text}"
    
    REGRAS DE CORRECAO OBRIGATORIAS:
    
    1. **ORTOGRAFIA**: Corrija QUALQUER erro de digitacao ou ortografia.
       - Exemplo: "fallau" -> "falhou", "pensa" (quando deveria ser infinitivo) -> "pensar"
    
    2. **CONCORDANCIA DE GENERO**: Verifique se artigos e adjetivos concordam com o substantivo.
       - Exemplo: "aquela suor" -> "aquele suor" (suor e masculino)
       - Exemplo: "a medo" -> "o medo" (medo e masculino)
    
    3. **CONJUGACAO VERBAL**: Verifique se os verbos estao conjugados corretamente.
       - Exemplo: "so de pensa" -> "so de pensar"
       - Exemplo: "voce ja sentiu" -> "voce ja sentiu"
    
    4. **ACENTUACAO**: Garanta que TODOS os acentos obrigatorios estejam presentes.
       - Exemplo: "e" (conjuncao) vs "e" (verbo ser) -> use "e" quando for verbo
       - Exemplo: "voce" -> "voce", "ja" -> "ja", "tambem" -> "tambem"
       - Exemplo: "acao" -> "acao", "coracao" -> "coracao"
    
    5. **PONTUACAO**: Verifique virgulas, pontos e interrogacoes.
    
    6. **CLAREZA**: Melhore frases confusas mantendo o sentido original.
    
    IMPORTANTE: Retorne o texto CORRIGIDO mesmo que pareca correto. Seja rigoroso.
    
    Retorne JSON: { 
        "correctedText": "texto 100% corrigido em portugues perfeito", 
        "wasFixed": true/false (true se fez alguma correcao), 
        "issues": ["lista detalhada de cada problema corrigido"] 
    }`;

    try {
        const responseText = await generateText(validationPrompt, {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    correctedText: { type: Type.STRING },
                    wasFixed: { type: Type.BOOLEAN },
                    issues: { type: Type.ARRAY, items: { type: Type.STRING } }
                }
            }
        }, 3, 'trgAnalysis');

        logTextUsage(validationPrompt.length, responseText.length, 'Validacao Rigorosa PT-BR', 'outro', getTextModel('trgAnalysis'));
        const result = parseJsonResponse<{ correctedText: string; wasFixed: boolean; issues: string[] }>(responseText, 'Erro na validacao de texto');

        if (result.wasFixed) {
            console.log(`[PT-BR Validator] ✅ Texto corrigido:`, result.issues);
        }

        return result;
    } catch (e) {
        console.warn("Text validation failed, using original text.", e);
        return { correctedText: text, wasFixed: false, issues: [] };
    }
};

/**
 * 📝 Revisao profissional de texto em Portugues do Brasil.
 * Usa IA para corrigir ortografia, gramatica e acentuacao.
 * Copiado do agencia-sem-supa.
 */
const proofreadText = async (text: string): Promise<string> => {
    if (!text) return '';
    try {
        const prompt = `Critically review and correct the following text to ensure it is in flawless Brazilian Portuguese. Fix all spelling, grammar, accentuation, and punctuation errors. Return only the corrected text.

Original text: "${text}"`;

        const response = await generateText(prompt, undefined, 3, 'trgAnalysis');

        // Clean up potential markdown or quotes from the response
        return response.trim().replace(/^"|"$/g, '');
    } catch (e) {
        console.warn(`Proofreading failed for text: "${text}". Using original.`, e);
        return text; // Fallback to original text if proofreading fails
    }
};

/**
 * 🎨 Aplica logo sobre uma imagem usando IA.
 * Integracao discreta e esteticamente agradavel.
 * Copiado do agencia-sem-supa.
 */
const overlayLogoOnImage = async (
    baseImage: { data: string; mimeType: string },
    logo: { data: string; mimeType: string }
): Promise<string> => {
    const originalImageUrl = `data:${baseImage.mimeType};base64,${baseImage.data}`;

    const parts: any[] = [
        { inlineData: baseImage },
        { inlineData: logo },
        { text: "Integre a imagem do logo fornecida de forma discreta e esteticamente agradavel na composicao da imagem base." }
    ];

    try {
        const response = await ai.models.generateContent({
            model: IMAGE_EDIT_MODEL,
            contents: { parts },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });

        const imagePart = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
        if (imagePart?.inlineData) {
            logImageUsage(1, IMAGE_EDIT_MODEL, 'Aplicacao de Logo', 'edicao-imagem');
            return `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`;
        }
        return originalImageUrl;

    } catch (e) {
        console.error("Erro durante a sobreposicao do logo:", e);
        return originalImageUrl;
    }
};

/**
 * 🎯 Cria uma mascara (mask) a partir de uma bounding box.
 * Usado para edicao precisa de regioes especificas da imagem.
 * Copiado do agencia-sem-supa.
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
 * ✏️ Corrige texto em uma regiao especifica da imagem usando mascara.
 * Usa o prompt "FUNCAO CRITICA" para precisao maxima.
 * Copiado do agencia-sem-supa.
 */
export const correctTextOnImage = async (
    baseImage: { data: string; mimeType: string },
    imageDimensions: { width: number; height: number },
    blockToCorrect: { text: string; boundingBox: { x: number; y: number; width: number; height: number } },
    correctionInstruction: string
): Promise<string> => {
    const originalImageUrl = `data:${baseImage.mimeType};base64,${baseImage.data}`;

    try {
        // 1. Create mask image from the bounding box
        const maskData = createMaskFromBoundingBox(imageDimensions, blockToCorrect.boundingBox);
        const maskImage = { data: maskData, mimeType: 'image/png' };

        // 2. Create specialized prompt for correction with a mask
        const prompt = [
            "**FUNCAO CRITICA: Editor de Imagem de Alta Precisao (Inpainting com Mascara).**",
            "**TAREFA: Corrija o texto dentro da area branca da mascara fornecida.**",
            `**Texto Original Incorreto:** "${blockToCorrect.text}"`,
            `**Instrucao de Correcao do Usuario:** "${correctionInstruction}"`,
            "---",
            "**ACAO:** Substitua o texto incorreto pela versao corrigida, conforme a instrucao. Mantenha PERFEITAMENTE o estilo do texto original (fonte, cor, tamanho) e o fundo da imagem. O resultado deve ser uma correcao imperceptivel."
        ].join('\n');

        // 3. Call the generic mask editing function
        return await editImageWithMask(baseImage, maskImage, prompt);

    } catch (e) {
        console.error("Erro durante a correcao de texto na imagem:", e);
        return originalImageUrl;
    }
};

/**
 * 🎨 DIRETOR DE ARTE - Geracao de Material Visual Profissional
 * Funcao completa para criar materiais de marketing visual (Cartazes, Banners, Flyers, etc.)
 * Usa prompts profissionais com revisao de portugues e traducao para ingles.
 * Copiado do agencia-sem-supa.
 */

/**
 * 🎨 ART DIRECTOR AGENT
 * Analisa o contexto do conteudo e sugere o melhor estilo visual automaticamente.
 * Melhoria #4: Estilo Visual Baseado na Analise do Conteudo
 */
const analyzeContextAndSuggestStyle = async (
    contentContext: string,
    topic: string
): Promise<{ style: string; rationale: string; visualElements: string[] }> => {
    try {
        const prompt = `
        Atue como um Diretor de Arte Senior e Estrategista Criativo de Alto Impacto. Sua especialidade e criar artes que prendem o olhar nos primeiros 2 segundos de scroll.
        
        Analise o seguinte contexto de conteudo (post de rede social) e o topico principal.
        Sua missao e definir a DIRECAO DE ARTE visual que nao apenas ilustre, mas amplifique a emocao e a mensagem do texto, garantindo qualidade Premium.
        
        CONTEXTO/LEGENDA DO POST: "${contentContext}"
        TOPICO: "${topic}"
        
        Siga estas diretrizes de especialistas:
        1. IMPACTO VISUAL: O estilo deve ser "stopping power". Se o texto fala de dor, o visual deve ser cru e visceral. Se fala de cura, deve ser etereo e libertador.
        2. FOCO PSICOLOGICO: Identifique o gatilho emocional no texto e sugira elementos que ativem esse gatilho visualmente.
        3. QUALIDADE PREMIUM: Evite cliche de bancos de imagem. Sugira estilos como "Fotografia cinematografica com iluminacao Rembrandt", "Arte surrealista minimalista", "Composicao de estúdio de alta moda", etc.
        
        Retorne APENAS um objeto JSON com:
        - "style": (string) Uma descricao tecnica e potente do estilo visual (ex: "Fotografia cinematografica dramática, iluminacao 'low-key' com sombras profundas, tons terrosos e grao de filme").
        - "rationale": (string) Explicacao estrategica de por que esse visual prende o publico-alvo desse texto especifico.
        - "visualElements": (array de strings) 3 elementos visuais ESPECIFICOS e concretos que devem estar na cena para gerar o impacto desejado.
        `;

        const responseText = await generateText(prompt, {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    style: { type: Type.STRING },
                    rationale: { type: Type.STRING },
                    visualElements: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["style", "rationale", "visualElements"]
            }
        }, 3, 'trgAnalysis');

        // Parse seguro
        const result = parseJsonResponse<{ style: string; rationale: string; visualElements: string[] }>(responseText, "Erro ao sugerir estilo visual");
        return result;

    } catch (e) {
        console.warn("[Art Director] Falha ao sugerir estilo automatico, usando fallback.", e);
        return {
            style: "Fotografia profissional cinematografica, iluminacao de estúdio clean, atmosfera premium",
            rationale: "Fallback padrao seguro focado em qualidade profissional.",
            visualElements: ["Iluminacao dramática", "Composicao centralizada", "Foco nítido"]
        };
    }
};

export const generateVisualAsset = async (
    baseImage: { data: string, mimeType: string } | null,
    options: VisualAssetOptions
): Promise<FullGenerationResult> => {
    // 🎨 ART DIRECTOR: Definicao de Estilo (Manual vs Automatico)
    let selectedStyle = options.imageStyle;
    let styleRationale = "Estilo selecionado manualmente pelo usuario.";
    let activeVisualElements: string[] = [];

    // Se nao houver estilo definido (ou for generico), acione o Agente de Direcao de Arte
    if (!selectedStyle || selectedStyle.trim() === "") {
        console.log("[Art Director] Nenhum estilo manual detectado. Analisando contexto para sugestao automatica...");
        // Usa o topico ou título como input secundário
        const suggestion = await analyzeContextAndSuggestStyle(options.briefing, options.texts.title);

        selectedStyle = suggestion.style;
        styleRationale = suggestion.rationale;
        activeVisualElements = suggestion.visualElements;

        console.log(`[Art Director] 🤖 Estilo Sugerido: "${selectedStyle}"`);
        console.log(`[Art Director] 💡 Rationale: ${styleRationale}`);
    }

    // --- 1. CONSTRUIR O PROMPT DO DIRETOR DE ARTE ---
    const promptParts: any[] = [
        "Atue como um designer gráfico profissional e diretor de arte para criar um material de marketing visual.",
        `Tipo de Material: ${options.materialType}.`,
        `Briefing Criativo: ${options.briefing}`,
    ];

    // ✅ Injetar o estilo (Manual ou Sugerido)
    promptParts.push(`\nDIRECAO DE ARTE (VISUAL STYLE):`);
    promptParts.push(`- Estilo Principal: ${selectedStyle}`);

    if (activeVisualElements.length > 0) {
        promptParts.push(`- Elementos Visuais Chave: ${activeVisualElements.join(', ')}`);
    } else if (options.imageStyle) {
        // Se foi manual, reforçamos para usar elementos coerentes
        promptParts.push(`- Elementos: Use elementos visuais coerentes com o estilo "${options.imageStyle}".`);
    }

    promptParts.push(
        `Textos Essenciais para incluir na arte (REVISE a ortografia e gramatica para um Portugues do Brasil perfeito):`,
        `- Título (destaque principal): "${options.texts.title}"`
    );

    if (options.texts.cta) promptParts.push(`- Chamada para Acao (CTA): "${options.texts.cta}"`);
    // NOTA: NAO incluímos o handle/contact aqui para evitar duplicacao. 
    // O handle sera adicionado separadamente via watermark ou overlay no editor.

    // Instrucao explicita para nao adicionar outros textos
    promptParts.push(`IMPORTANTE: NAO adicione textos extras, handles, logos ou marcas d'agua. Apenas o título e CTA acima.`);

    let finalPrompt = promptParts.join('\n');

    // 🎨 DEBUG: Log do estilo sendo usado
    console.log(`[Visual Asset] Estilo selecionado: ${options.imageStyle || 'NENHUM (usando padrao)'}`);

    try {
        let imageUrl: string | null = null;
        let imageError: string | null = null;

        if (baseImage) {
            // --- EDICAO DE IMAGEM ---
            const editPrompt = `${finalPrompt}\n\n**ACAO:** Use a imagem base fornecida e aplique os textos e o briefing criativo sobre ela para criar a arte final.`
            const parts: any[] = [{ inlineData: baseImage }, { text: editPrompt }];

            try {
                const response = await ai.models.generateContent({
                    model: IMAGE_EDIT_MODEL,
                    contents: { parts },
                    config: {
                        responseModalities: [Modality.IMAGE],
                    },
                });

                logImageUsage(1, 'gemini-image', 'Edicao de Visual Asset', 'edicao-imagem');

                const candidate = response.candidates?.[0];
                const imagePart = candidate?.content?.parts?.find(p => p.inlineData);

                if (imagePart?.inlineData) {
                    imageUrl = `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`;
                } else {
                    throw new Error("A IA nao retornou uma imagem editada.");
                }
            } catch (e) {
                console.error("Erro ao editar imagem:", e);
                imageError = e instanceof Error ? e.message : "Erro desconhecido";
            }
        } else {
            // --- GERACAO DE IMAGEM DO ZERO ---
            try {
                const currentModel = getImageModel('imageGen');
                const isReplicateModel = currentModel.startsWith('replicate/');
                const isGeminiFlashImage = currentModel.includes('flash') && currentModel.includes('image');

                // Para modelos Replicate/Flux, precisamos de uma estrategia diferente
                // Eles têm dificuldade com texto longo e portugues em certas variantes
                if (isReplicateModel) {
                    // 🎯 ESTRATEGIA FLUX OTIMIZADA
                    const isSchnell = currentModel.includes('schnell');

                    // Limitar título apenas para Schnell (que e mais sensivel)
                    // Dev e Pro aguentam bem mais texto
                    let textToUse = options.texts.title || '';
                    if (isSchnell) {
                        textToUse = textToUse.split(' ').slice(0, 5).join(' ');
                    }

                    // ✅ Usar o estilo definido pelo Agente Diretor de Arte
                    const userStyle = selectedStyle || 'unmatched visual quality, professional photography, cinematic lighting';

                    // Construir descricao base baseada no briefing (legenda)
                    // O Briefing geralmente contem o tom emocional do post
                    let baseDescription = `High-impact visual representation of: ${options.briefing || 'professional content'}`;
                    if (activeVisualElements.length > 0) {
                        baseDescription += `. Key visual anchors: ${activeVisualElements.join(', ')}`;
                    }

                    // 🚀 Usar buildFluxPrompt para otimizar por modelo
                    const { prompt: optimizedPrompt, negativePrompt } = buildFluxPrompt(
                        baseDescription,
                        userStyle,
                        currentModel,
                        textToUse
                    );

                    console.log('═══════════════════════════════════════════════════');
                    console.log(`🚀 [${currentModel.toUpperCase()} OPTIMIZED PROMPT]`);
                    console.log('═══════════════════════════════════════════════════');
                    console.log('📝 Base Content:', baseDescription);
                    console.log('🎨 Visual Style:', userStyle);
                    console.log('📄 Final Prompt:', optimizedPrompt);
                    console.log('═══════════════════════════════════════════════════');

                    const imageBase64 = await generateImageInternal(currentModel, optimizedPrompt, '1:1');

                    logImageUsage(1, currentModel, 'Geracao de Visual Asset', 'outro');

                    if (imageBase64) {
                        imageUrl = `data:image/png;base64,${imageBase64}`;
                        finalPrompt = optimizedPrompt;
                    } else {
                        throw new Error("A IA nao retornou nenhuma imagem.");
                    }
                }
                else if (isGeminiFlashImage) {
                    // 🍌 ESTRATEGIA NANO BANANA: Gemini Flash e multimodal, aceita portugues bem
                    console.log("[Nano Banana] Usando Gemini 2.5 Flash Image para geracao");

                    // Usar o estilo do Art Director
                    const userStyle = selectedStyle || 'fotografia profissional moderna';

                    let visualElementsPrompt = '';
                    if (activeVisualElements.length > 0) {
                        visualElementsPrompt = `\nElementos Visuais Chave:\n- ${activeVisualElements.join('\n- ')}`;
                    }

                    // Gemini Flash entende portugues nativamente, nao precisa traduzir
                    const geminiPrompt = `Crie uma imagem profissional para post de rede social.

ESTILO VISUAL: ${userStyle}
${visualElementsPrompt}

BRIEFING: ${options.briefing}

TEXTO PRINCIPAL (renderizar exatamente como esta): "${options.texts.title}"
${options.texts.cta ? `CALL-TO-ACTION: "${options.texts.cta}"` : ''}

IMPORTANTE: NAO adicione handles, logos ou marcas d'agua extras.

Qualidade: Alta resolucao, composicao profissional.`;

                    const imageBase64 = await generateImageInternal(currentModel, geminiPrompt, '1:1');

                    logImageUsage(1, currentModel, 'Geracao de Visual Asset (Nano Banana)', 'outro');

                    if (imageBase64) {
                        imageUrl = `data:image/png;base64,${imageBase64}`;
                        finalPrompt = geminiPrompt;
                    } else {
                        throw new Error("Nano Banana nao retornou imagem.");
                    }
                }
                else {
                    // 🎨 ESTRATEGIA IMAGEN: Pode lidar com texto mais complexo
                    let englishPrompt = await translateToEnglishForPrompt(finalPrompt);

                    // CRITICO: Adicionar instrucao explicita para manter texto em portugues
                    englishPrompt += `. CRITICAL: All text rendered in the image MUST be in PORTUGUESE (pt-BR) exactly as specified. Do NOT translate the text content to English. The text "${options.texts.title}" must appear EXACTLY as written.`;

                    const imageBase64 = await generateImageInternal(currentModel, englishPrompt, '1:1');

                    logImageUsage(1, getImageModel('imageGen'), 'Geracao de Visual Asset', 'outro');

                    if (imageBase64) {
                        imageUrl = `data:image/png;base64,${imageBase64}`;
                        finalPrompt = englishPrompt;
                    } else {
                        throw new Error("A IA nao retornou nenhuma imagem.");
                    }
                }
            } catch (e) {
                console.error("Erro ao gerar imagem:", e);
                imageError = e instanceof Error ? e.message : "Erro desconhecido";
            }
        }

        const result: FullGenerationResult = {
            analysis: null,
            content: {
                type: ContentType.VisualAsset,
                imageUrl: imageUrl,
                imageError: imageError,
                prompt: finalPrompt,
                options: options,
            } as GeneratedVisualAsset,
        };

        return result;

    } catch (e) {
        console.error("Erro ao gerar o material visual:", e);
        throw e;
    }
};

/**
 * Extrai o tema visual principal do contexto do conteudo.
 * Isso garante que a imagem reflita a mensagem real do post.
 */
const extractVisualTheme = async (contentContext: string, originalPrompt: string): Promise<{
    mainSubject: string;
    mood: string;
    visualElements: string[];
    colorPaletteSuggestion: string;
}> => {
    const themePrompt = `You are a Visual Content Strategist specializing in therapeutic and wellness marketing.

ANALYZE the content and extract a CORE VISUAL THEME that represents the message with maximum clarity and relevance.

CONTENT (pt-BR): "${contentContext}"
ORIGINAL PROMPT SUGGESTION (en): "${originalPrompt}"

YOUR TASK:
1) MAIN SUBJECT: Choose ONE central, concrete subject that visually expresses the message.
   - Be specific and literal when the content mentions a concrete trigger (e.g., plane, height, dog, spider).
   - Avoid generic "therapy office" visuals unless the content explicitly calls for it.
2) MOOD: Match the emotional stage of the message.
   - If the content is BEFORE/PROBLEM/PAIN: tense, heavy, urgent.
   - If DURING/PROCESS: reflective, hopeful, transitional.
   - If AFTER/TRANSFORMATION: relief, confidence, lightness.
3) VISUAL ELEMENTS (max 3): Secondary elements that reinforce the message.
4) COLOR PALETTE: Suggest a palette consistent with the mood.

HIGH-IMPACT RULES (use when applicable):
- If the content is about a phobia or panic trigger, the trigger must be VISIBLE and the reaction must be visceral.
- If the content is about self-esteem/healing/transformation, show the transformation in body language and environment.

FORBIDDEN:
- Vague/generic scenes unrelated to specific topic
- Random metaphors that hide the real message
- Stock photo look

Return JSON: {
  "mainSubject": "specific central subject",
  "mood": "emotional tone",
  "visualElements": ["...", "...", "..."],
  "colorPaletteSuggestion": "..."
}`;

    try {
        const responseText = await generateText(themePrompt, {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    mainSubject: { type: Type.STRING },
                    mood: { type: Type.STRING },
                    visualElements: { type: Type.ARRAY, items: { type: Type.STRING } },
                    colorPaletteSuggestion: { type: Type.STRING }
                }
            }
        });

        logTextUsage(themePrompt.length, responseText.length, 'Extracao de Tema Visual', 'outro', getTextModel('trgAnalysis'));
        return parseJsonResponse(responseText, 'Erro na extracao de tema');
    } catch (e) {
        console.warn("Theme extraction failed, using defaults.", e);
        return {
            mainSubject: originalPrompt,
            mood: "professional and calming",
            visualElements: ["soft lighting", "clean composition"],
            colorPaletteSuggestion: "warm, earthy tones with touches of teal"
        };
    }
};

/**
 * Traduz um prompt visual do portugues para ingles para melhor resultado no Imagen.
 * Baseado no agencia-sem-supa - prompts em ingles têm melhor qualidade.
 */
const translateToEnglishForPrompt = async (text: string): Promise<string> => {
    if (!text) return '';
    // Check if already mostly English (ASCII)
    if (/^[\x00-\x7F]*$/.test(text)) {
        return text;
    }
    try {
        const prompt = `Translate the following creative visual prompt from Brazilian Portuguese to English. The translation must be idiomatic, detailed, and optimized for an AI image generation model. Preserve the artistic essence and details.

Brazilian Portuguese Prompt: "${text}"

Return ONLY the translated English prompt.`;

        const response = await generateText(prompt, undefined, 3, 'trgAnalysis');
        return response.trim();
    } catch (e) {
        console.warn(`Translation to English failed for prompt: "${text}". Using original.`, e);
        return text;
    }
};

import { TEXT_PRESETS } from '../data/textPresets';

/**
 * 🎨 Analisa imagem e sugere layout ideal para texto (posicao, cor, fonte).
 * Retorna dados de layout em vez de queimar texto na imagem.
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
    font_size_multiplier: number;
    text_transform: 'none' | 'uppercase' | 'lowercase';
    shadow_enabled: boolean;
    shadow_color: string;
    shadow_blur: number;
    shadow_offset_x: number;
    shadow_offset_y: number;
    outline_enabled: boolean;
    outline_color: string;
    outline_width: number;
    suggested_preset_id?: string;
    rationale?: string;
}> => {
    const presetsSummary = TEXT_PRESETS.map(p => `- ${p.id}: ${p.name} (${p.category})`).join('\n');

    const prompt = `
        Atue como um Diretor de Arte de Elite e Especialista em Tipografia Digital. Você trabalha em um estúdio de design premiado.
        Sua missão: Criar uma composição de texto ULTRA-PROFISSIONAL que pareça uma peça de publicidade de luxo ou um post de alta performance.

        ANÁLISE DE IMAGEM: [Você deve analisar a composição, cores, áreas de brilho/sombra, rostos e o 'mood' geral da base]
        CONTEÚDO DO TEXTO: "${options.text}"
        VIBE DESEJADA: "${options.stylePrompt}"

        ESTRATÉGIA DE DESIGN (COMBINAÇÕES):
        Temos uma biblioteca de PRESETS profissionais abaixo. Sua tarefa é escolher o melhor como BASE, mas você PODE e DEVE fazer "Styling Mix": 
        Exemplo: Usar a estrutura 3D do preset '3d-azul' mas com a paleta de cores 'neon-pink' e a fonte 'Montserrat'.

        PRESETS DISPONÍVEIS:
${presetsSummary}

        REGRAS DE OURO:
        1. POSICIONAMENTO: Localize o espaço negativo. Se houver um rosto, não o cubra. Seja matemático no x_percent e y_percent.
        2. MIX DE ESTILOS: Se o usuário quer algo 'elegante e forte', você pode sugerir o preset 'elegante-gold' mas aumentar o 'font_size_multiplier' e usar 'uppercase'.
        3. CONTRASTE DINÂMICO: A cor (color_hex) deve saltar da imagem. Se o fundo é confuso, use 'shadow_enabled' ou 'outline_enabled'.
        4. RATIONALE: Explique sua escolha técnica (ex: "Usei o preset 3D com fonte Sans-Serif para equilibrar modernidade e profundidade no espaço negativo à direita").

        RETORNE JSON:
        - "x_percent": (0-100)
        - "y_percent": (0-100)
        - "color_hex": Cor final (pode ser diferente do preset).
        - "font_family": Fonte (pode ser diferente do preset).
        - "font_weight": "bold" ou "normal".
        - "alignment": "left", "center" ou "right".
        - "font_size_multiplier": (1.0 a 3.0).
        - "text_transform": "uppercase", "none", "lowercase".
        - "shadow_enabled": true/false.
        - "shadow_color", "shadow_blur", "shadow_offset_x", "shadow_offset_y".
        - "outline_enabled": true/false.
        - "outline_color", "outline_width".
        - "suggested_preset_id": O preset usado como base estrutural.
        - "rationale": Sua justificativa de Diretor de Arte em Português.
    `;

    const parts: any[] = [
        { inlineData: { data: baseImage.data, mimeType: baseImage.mimeType } },
        { text: prompt }
    ];

    try {
        const currentModel = getTextModel('marketing');
        const effectiveModel = currentModel.startsWith('gemini-') ? currentModel : 'gemini-2.0-flash';

        const response = await ai.models.generateContent({
            model: effectiveModel,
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
                        font_weight: { type: Type.STRING },
                        alignment: { type: Type.STRING },
                        font_size_multiplier: { type: Type.NUMBER },
                        text_transform: { type: Type.STRING },
                        shadow_enabled: { type: Type.BOOLEAN },
                        shadow_color: { type: Type.STRING },
                        shadow_blur: { type: Type.NUMBER },
                        shadow_offset_x: { type: Type.NUMBER },
                        shadow_offset_y: { type: Type.NUMBER },
                        outline_enabled: { type: Type.BOOLEAN },
                        outline_color: { type: Type.STRING },
                        outline_width: { type: Type.NUMBER },
                        suggested_preset_id: { type: Type.STRING },
                        rationale: { type: Type.STRING }
                    }
                }
            }
        });

        logTextUsage(prompt.length, response.text.length, 'Geracao de Layout de Texto IA', 'outro', getTextModel('marketing'));
        return JSON.parse(response.text);
    } catch (e) {
        console.error("Erro ao gerar layout de texto:", e);
        // Fallback defaults com estilo profissional
        return {
            x_percent: 50,
            y_percent: 85, // Parte inferior para headlines
            color_hex: "#FFFFFF",
            font_family: "Sora",
            font_weight: "bold",
            alignment: "center",
            font_size_multiplier: 1.5,
            text_transform: "uppercase",
            shadow_enabled: true,
            shadow_color: "#000000",
            shadow_blur: 12,
            shadow_offset_x: 2,
            shadow_offset_y: 2,
            outline_enabled: false,
            outline_color: "#000000",
            outline_width: 0
        };
    }
};

/**
 * 🎨 Edita uma imagem usando uma mascara para inpainting.
 * Permite remover objetos ou preencher areas com novo conteudo.
 * Copiado do agencia-sem-supa para o ImageEditor.
 */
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

    try {
        const currentModel = getTextModel('marketing');
        const effectiveModel = currentModel.startsWith('gemini-') ? currentModel : 'gemini-2.0-flash';

        const response = await ai.models.generateContent({
            model: effectiveModel,
            contents: { parts },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });

        const imagePart = response.candidates?.[0]?.content?.parts?.find((p: any) => p.inlineData);
        if (imagePart?.inlineData) {
            logImageUsage(1, 'gemini-image', 'Edicao com Mascara (Inpainting)', 'outro');
            return `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`;
        }
        throw new Error("A edicao com mascara falhou em retornar uma imagem.");
    } catch (e) {
        console.error("Erro ao editar imagem com mascara:", e);
        throw new Error(`Falha no inpainting: ${(e as Error).message}`);
    }
};

/**
 * 🎯 Gera negative prompt inteligente baseado no estilo
 * Evita conflitos com estilos 3D e Anime
 * @param style - Descricao do estilo
 * @param enableTextInImages - Se true, adiciona protecao contra duplicidade de texto
 */
const getFluxNegativePrompt = (style: string, enableTextInImages: boolean = false): string | undefined => {
    const lowerStyle = style.toLowerCase();

    // Construir prompt negativo base conforme o estilo
    let baseNegative = "";

    // Para estilos 3D, nao negativar "3D render"
    if (lowerStyle.includes('3d') || lowerStyle.includes('render') || lowerStyle.includes('blender') || lowerStyle.includes('octane')) {
        baseNegative = "ugly, blurry, low quality, watermark, bad anatomy, low poly, amateur";
    }
    // Para estilos anime/cartoon, nao negativar "cartoon"
    else if (lowerStyle.includes('anime') || lowerStyle.includes('manga') || lowerStyle.includes('cartoon')) {
        baseNegative = "ugly, blurry, low quality, watermark, bad anatomy, western style, amateur";
    }
    // Para estilos artisticos (aquarela, fantasia), mais permissivo
    else if (lowerStyle.includes('watercolor') || lowerStyle.includes('aquarela') || lowerStyle.includes('fantasy') || lowerStyle.includes('fantasia')) {
        baseNegative = "ugly, blurry, low quality, watermark, amateur";
    }
    // Padrao para fotografia realista - evitar aparencia artificial
    else {
        baseNegative = "ugly, blurry, low quality, watermark, plastic look, artificial, cartoon, 3D render, drawing, amateur";
    }

    // 🎯 PROTECAO: Se enableTextInImages esta ativado, adicionar restricao FORTE contra texto duplicado
    if (enableTextInImages) {
        baseNegative += ", duplicate text, overlapping text, watermark text, additional text overlay, text layer on top, multiple text instances, blurred text, faint text, text artifact";
    }

    return baseNegative;
};

/**
 * 🚀 Constrói prompt otimizado especificamente para modelos Flux
 * Diferencia entre Schnell (conciso) e Dev (detalhado)
 */
const buildFluxPrompt = (
    basePrompt: string,
    style: string,
    modelId: string,
    textToRender?: string,
    enableTextInImages: boolean = false
): { prompt: string; negativePrompt: string | undefined } => {

    const isSchnell = modelId.includes('schnell');
    const isDev = modelId.includes('dev') && !modelId.includes('kontext');
    const isKontext = modelId.includes('kontext');

    let prompt = "";

    // ESTRATEGIA DE TEXTO: Usar aspas duplas e instrucao de "inscription"
    const textInstruction = textToRender && textToRender.trim()
        ? `The image features a clean, high-impact typography elements that read exactly: "${textToRender}". The text is in Portuguese, beautifully integrated into the composition, highly legible, professional design.`
        : "";

    if (isSchnell) {
        // Schnell: Precisa de estrutura mas sem excesso de tokens.
        // O Flux 1.1 Schnell (ou similar) responde bem a "A photo of..."
        prompt = `Professional high-impact visual: ${basePrompt}. 
        Style: ${style}. 
        Cinematic lighting, 8k resolution, Masterpiece. 
        ${textInstruction}`;

        console.log("[Flux Schnell] Prompt estruturado e otimizado gerado");
    }
    else if (isDev) {
        // Dev: Suporta prompts longos e granulares. Usamos o sistema de TAGS/LAYERS.
        const layers = [
            `[SCENE]: ${basePrompt}`,
            `[ARTISTIC_DIRECTION]: ${style}, high-end commercial aesthetic, award-winning photography`,
            `[LIGHTING]: Cinematic, dramatic highlights and deep shadows, volumetric lighting`,
            `[COMPOSITION]: Golden ratio, sharp focus, professional framing`,
            `[TECHNICAL]: Shot on 35mm lens, f/1.8, realistic textures, 8k, highly detailed`
        ];

        if (textInstruction) {
            layers.push(`[TEXT_INSCRIPTION]: ${textInstruction}`);
        }

        prompt = layers.join('\n');
        console.log("[Flux Dev] Prompt em camadas ultra-detalhado gerado");
    }
    else if (isKontext) {
        // Kontext: Especialista em preservacao de contexto
        prompt = `High-quality image transformation: ${basePrompt}. 
        Style overhaul to ${style}. 
        ${textInstruction} 
        Maintain professional realism and lighting consistency.`;
        console.log("[Flux Kontext] Prompt de transformacao gerado");
    }
    else {
        // Fallback robusto
        prompt = `Masterpiece digital creation of ${basePrompt}. 
        Artistic style: ${style}. 
        Premium quality, ultra-hd, professional lighting. 
        ${textInstruction}`;
    }

    const negativePrompt = getFluxNegativePrompt(style, enableTextInImages);

    return { prompt, negativePrompt };
};

/**
 * 🎨 Funcao SIMPLIFICADA de otimizacao de prompt de imagem.
 * Inspirada no agencia-sem-supa - menos e mais.
 * Traduz para ingles e adiciona keywords de qualidade sem over-engineering.
 */
const optimizeImagePrompt = async (
    basePrompt: string,
    style: string,
    textToRender?: string,
    contentContext?: string,
    isVariation: boolean = false,
    enableTextInImages: boolean = false
): Promise<{ displayPrompt: string; generationPrompt: string }> => {

    // PASSO 1: Traduzir prompt base para ingles (Imagen funciona melhor em ingles)
    const englishPrompt = await translateToEnglishForPrompt(basePrompt);

    // PASSO 2: Construir prompt direto e eficiente
    const qualityKeywords = [
        "high-end commercial photography",
        "8K resolution",
        "razor-sharp focus",
        "professional cinematic lighting",
        "dynamic composition",
        "premium advertising aesthetic",
        "masterpiece"
    ].join(", ");

    // Estilo do usuario ou padrao
    const styleDescriptor = style || "ultra-realistic, editorial photography";

    // 🎯 Usar negative prompt dinamico baseado no estilo
    const negativePrompt = getFluxNegativePrompt(styleDescriptor, enableTextInImages) || "ugly, blurry, low quality, amateur, distorted text";

    // Contexto emocional se disponivel
    let emotionalContext = "";
    if (contentContext && contentContext.length > 2) {
        // O TIMING: Ja temos o Art Director para o estilo, aqui reforcamos a "vibe"
        emotionalContext = "deeply emotive atmosphere, high visual tension";
    }

    // PASSO 3: Montar prompt final com BLOCOS DE PRIORIDADE
    // 🇧🇷 BLOCO 1: LINGUAGEM (Prioridade Maxima)
    let displayPrompt = `[LANGUAGE_RULE: ALL text rendered in this image MUST be in BRAZILIAN PORTUGUESE (pt-BR). NEVER use English.] `;

    let baseOptPrompt = `A professional visual of: ${englishPrompt}. 
    STYLE: ${styleDescriptor}. 
    ATMOSPHERE: ${emotionalContext || 'premium and polished'}. 
    QUALITY: ${qualityKeywords}. `;

    if (isVariation) {
        baseOptPrompt += "Alternative creative angle, unique perspective. ";
    }

    displayPrompt += baseOptPrompt;
    let generationPrompt = baseOptPrompt;

    // ✍️ BLOCO 3: TEXTO (Se houver)
    if (textToRender && textToRender.trim()) {
        const correctedText = (await validatePortugueseText(textToRender)).correctedText || textToRender;

        const textInstruction = `\n[TEXT_INSCRIPTION_TASK]: Render the following Portuguese text exactly as written: "${correctedText}". 
        Typography: Premium, modern, beautifully integrated into the scene, high contrast and perfectly legible. 
        CRITICAL: The text MUST be in Portuguese. Do NOT translate "${correctedText}" to English.`;

        displayPrompt += textInstruction;

        if (enableTextInImages) {
            const addConstraint = ` CLEAN_LAYOUT: This should be the ONLY text in the image. No watermarks, no extra labels, no background gibberish.`;
            displayPrompt += addConstraint;
            generationPrompt = `[LANGUAGE_RULE: ALL text rendered in this image MUST be in BRAZILIAN PORTUGUESE (pt-BR). NEVER use English.] ` + baseOptPrompt + textInstruction + addConstraint;
        } else {
            generationPrompt += " NO text should appear in this image unless specifically requested. ";
        }

    } else {
        displayPrompt += " NO text should appear in this image unless specifically requested. ";
        generationPrompt += " NO text should appear in this image unless specifically requested. ";
    }

    // 🚫 BLOCO 4: NEGATIVE
    displayPrompt += `\n[NEGATIVE_PROMPT]: ${negativePrompt}`;
    generationPrompt += `\n[NEGATIVE_PROMPT]: ${negativePrompt}`;

    // 🔍 DEBUG
    console.log('🚀 PROMPT OTIMIZADO (DISPLAY):', displayPrompt);
    console.log('🚀 PROMPT OTIMIZADO (GENERATION):', generationPrompt);

    return { displayPrompt, generationPrompt };
};

// Generic function to call any Replicate model with arbitrary parameters
export const callReplicate = async (modelId: string, input: Record<string, any>): Promise<string | string[]> => {
    const config = getAIConfig();
    const apiKey = config.replicateApiKey;

    if (!apiKey) {
        throw new Error("API Key do Replicate nao configurada. Va em Configuracoes (icone de engrenagem) e adicione sua chave.");
    }

    // Map friendly model names to Replicate model endpoints
    const modelEndpoints: Record<string, string> = {
        'replicate/realvisxl-v4-ip-adapter': 'fofr/realvisxl-v4-ip-adapter',
        'replicate/juggernaut-xl-v9-controlnet-face-id': 'fofr/juggernaut-xl-v9-controlnet-face-id',
        'replicate/juggernaut-xl-v9': 'fofr/juggernaut-xl-v9',
        'replicate/flux-schnell': 'black-forest-labs/flux-schnell',
        'replicate/flux-kontext-dev': 'black-forest-labs/flux-kontext-dev',
        'replicate/flux-dev': 'black-forest-labs/flux-dev',
        'replicate/flux-2-flex': 'black-forest-labs/flux-2-flex'
    };

    const replicateModel = modelEndpoints[modelId] || modelId.replace('replicate/', '');
    console.log(`[Replicate] Chamando modelo: ${replicateModel}`, input);

    try {
        // Try local server proxy first (avoids CORS issues)
        const localServerUrl = 'http://127.0.0.1:3002/api/replicate/predict';

        const response = await fetch(localServerUrl, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                modelId: replicateModel,
                input: input,
                apiKey: apiKey
            })
        });

        if (!response.ok) {
            const errData = await response.json().catch(() => ({ error: response.statusText }));
            console.error("[Replicate] Erro:", errData);
            throw new Error(`Replicate Error (${response.status}): ${errData.error || errData.detail || response.statusText}`);
        }

        const result = await response.json();

        if (result.error) {
            throw new Error(`Replicate falhou: ${result.error}`);
        }

        // Server returns { output: ... }
        const output = result.output;

        // Handle different output formats
        if (Array.isArray(output) && output.length > 0) {
            return output;
        } else if (typeof output === 'string') {
            return output;
        }

        console.log("[Replicate] Resultado:", output);
        return output || [];

    } catch (error: any) {
        // If local server fails, show helpful error message
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
            throw new Error("Servidor local nao encontrado. Execute 'npx ts-node server.ts' para iniciar o proxy do Replicate.");
        }
        console.error(`[Replicate ${modelId}] Falha na requisicao:`, error);
        throw error;
    }
};

// Helper para Replicate - suporta multiplos modelos
const generateWithReplicate = async (modelId: string, prompt: string, aspectRatio: string): Promise<string> => {
    const config = getAIConfig();
    const apiKey = config.replicateApiKey;

    if (!apiKey) throw new Error("API Key do Replicate nao configurada. Va em Configuracoes (icone de engrenagem) e adicione sua chave.");

    // Mapear o modelo para o endpoint correto do Replicate
    const modelEndpoints: Record<string, string> = {
        'replicate/flux-schnell': 'black-forest-labs/flux-schnell',
        'replicate/flux-kontext-dev': 'black-forest-labs/flux-kontext-dev',
        'replicate/flux-dev': 'black-forest-labs/flux-dev',
        'replicate/flux-2-flex': 'black-forest-labs/flux-2-flex'
    };

    const replicateModel = modelEndpoints[modelId] || 'black-forest-labs/flux-schnell';
    console.log(`[Replicate] Gerando imagem com modelo: ${replicateModel}`);

    // 🎯 Model-Specific Configurations
    let modelConfig: any = {
        prompt: prompt,
        aspect_ratio: aspectRatio,
        output_format: "png"
    };

    // Otimizar prompt e parametros por modelo
    if (modelId === 'replicate/flux-schnell') {
        // Flux Schnell: Ultra rapido (1-4 steps)
        // Reforco de realismo sem ser redundante
        modelConfig.num_inference_steps = 4;
        if (!prompt.includes('photorealistic')) {
            modelConfig.prompt = `${prompt}, photorealistic, raw photo quality`;
        }
        console.log("[Flux Schnell] Configuracao otimizada para velocidade e realismo");
    }
    else if (modelId === 'replicate/flux-dev') {
        // Flux Dev: Melhor seguimento de texto (20-50 steps)
        modelConfig.num_inference_steps = 30; // Aumentado para 30 para fine-tuning
        modelConfig.guidance_scale = 4.0;    // Aumentado para 4.0 para precisao de texto e prompt
        console.log("[Flux Dev] Configuracao otimizada para precisao maxima (30 steps, 4.0 guidance)");
    }
    else if (modelId === 'replicate/flux-kontext-dev') {
        modelConfig.num_inference_steps = 25;
        modelConfig.guidance_scale = 3.5;
    }
    else if (modelId === 'replicate/flux-2-flex') {
        modelConfig.num_inference_steps = 30;
        modelConfig.guidance_scale = 3.5;
    }

    // Using local server proxy (avoids CORS issues)
    const localServerUrl = 'http://127.0.0.1:3002/api/replicate/predict';

    const response = await fetch(localServerUrl, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            modelId: replicateModel,
            input: modelConfig,
            apiKey: apiKey
        })
    });

    if (!response.ok) {
        const errData = await response.json().catch(() => ({ error: response.statusText }));
        console.error("[Replicate] Erro:", errData);

        // If local server fails, show helpful error message
        if (response.status === 0 || errData.error?.includes('fetch')) {
            throw new Error("Servidor local nao encontrado. Execute 'npx ts-node server.ts' para iniciar o proxy do Replicate.");
        }
        throw new Error(`Replicate Error: ${response.status} - ${errData.error || errData.detail || response.statusText}`);
    }

    const result = await response.json();

    if (result.error) {
        throw new Error(`Replicate falhou: ${result.error}`);
    }

    // Server returns { output: ... }
    const output = result.output;

    // Flux geralmente retorna output como string (url) ou array de strings
    let imageUrl: string;
    if (Array.isArray(output)) {
        imageUrl = output[0];
    } else if (typeof output === 'string') {
        imageUrl = output;
    } else {
        throw new Error("Formato de saida do Replicate desconhecido.");
    }

    console.log("[Replicate] Imagem gerada, baixando de:", imageUrl);

    // Baixar imagem e converter para Base64
    const imgRes = await fetch(imageUrl);
    const blob = await imgRes.blob();
    const arrayBuffer = await blob.arrayBuffer();

    // Converter ArrayBuffer para Base64
    let binary = '';
    const bytes = new Uint8Array(arrayBuffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
};

// Centralized image generation dispatch
const generateImageInternal = async (model: string, prompt: string, aspectRatio: string): Promise<string> => {
    if (model.startsWith('replicate/')) {
        console.log(`[Image Generation] Routing to Replicate: ${model}`);
        try {
            return await generateWithReplicate(model, prompt, aspectRatio);
        } catch (e: any) {
            if (e.message?.includes('API Key do Replicate nao configurada')) {
                console.warn("[Image Generation] Replicate key missing, falling back to Gemini Flash...");
                return await generateImageInternal(getImageModel('imageGen'), prompt, aspectRatio);
            }
            throw e;
        }
    }
    else if (model.startsWith('gemini')) {
        console.log(`[Image Generation] Routing to Gemini: ${model}`);
        // Para o Gemini, o aspect ratio e uma instrucao no prompt
        const promptWithRatio = `${prompt}\n\nTechnical Requirement: Generate an image with ${aspectRatio} aspect ratio.`;

        try {
            const response = await ai.models.generateContent({
                model: model,
                contents: { parts: [{ text: promptWithRatio }] },
                config: {
                    responseModalities: [Modality.IMAGE],
                },
            });

            const imagePart = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
            if (imagePart?.inlineData) {
                return imagePart.inlineData.data;
            }
            throw new Error("Gemini nao retornou dados de imagem.");
        } catch (e) {
            console.error("[Gemini] Erro:", e);
            throw new Error(`Falha no Gemini: ${(e as Error).message}`);
        }
    }
    else {
        console.log(`[Image Generation] Routing to Google Imagen: ${model}`);
        const response = await ai.models.generateImages({
            model: model,
            prompt: prompt,
            config: { numberOfImages: 1, aspectRatio },
        });

        if (!response.generatedImages || response.generatedImages.length === 0) {
            throw new Error("A API nao retornou nenhuma imagem.");
        }
        return response.generatedImages[0].image.imageBytes;
    }
};
export const generateTextInternal = async (prompt: string, config?: any, maxRetries: number = 3, activeModelKey?: keyof AIConfig['activeModels']): Promise<string> => {
    return generateText(prompt, config, maxRetries, activeModelKey);
};


export const generateSingleImage = async (
    prompt: string,
    aspectRatio: '1:1' | '16:9',
    brandImage: { data: string; mimeType: string } | null,
    shouldApplyLogo: boolean,
    socialHandle: string,
    shouldApplyHandle: boolean,
    imageStylePrompt?: string,
    graphicDesignOptions?: { designPrompt: string; headline: string; },
    contentContext?: string,
    enableTextInImages: boolean = false, // MUDANCA: Default false = imagem limpa, texto como camada editavel
    isVariation: boolean = false // Se true, pede uma variacao criativa
): Promise<{ url: string | null, error: string | null, finalPrompt?: string }> => {
    try {
        // O headline é sempre passado para gerar o prompt de exibição rico
        const headlineParam = graphicDesignOptions?.headline;

        // Passo 1: Otimizar o prompt com o "Diretor de Arte" usando o Contexto do Conteudo
        const optimizedPrompts = await optimizeImagePrompt(
            prompt,
            imageStylePrompt || 'photorealistic, cinematic, professional studio lighting, 8k',
            headlineParam, // Passa sempre para o prompt de copia ter o texto
            contentContext, // Passa o texto do post para a IA analisar
            isVariation,
            enableTextInImages // Passa flag para protecao contra duplicidade de texto ou omiti-lo da geracao real
        );

        // CHECAGEM DE MODO GRATUITO (FREE MODE)
        const aiConfig = getAIConfig();
        if (aiConfig.isFreeMode) {
            console.log('[Free Mode] ✨ Modo Gratuito Ativo: Pulando geracao de imagem e retornando prompt.');
            return {
                url: null,
                error: null, // Sem erro, apenas sem imagem
                finalPrompt: optimizedPrompts.displayPrompt // Retorna o prompt otimizado para o usuario copiar
            };
        }

        // Passo 2: Construir prompt DIRETO e EFICIENTE (inspirado no agencia-sem-supa)
        // Usamos o generationPrompt para a chamada da IA (que será liso se enableTextInImages for false)
        let finalPrompt = `${optimizedPrompts.generationPrompt}, professional advertising photography, 8K resolution, cinematic lighting, sharp focus`;

        if (!enableTextInImages) {
            // Apenas uma instrucao simples para imagem limpa
            finalPrompt += ". Clean image without text, ready for text overlay.";
        }

        console.log(`Generating professional image (text ${enableTextInImages ? 'enabled' : 'disabled'}) with prompt:`, finalPrompt);

        // Usando Imagen 4 ou Replicate
        const currentImageModel = getImageModel('imageGen');

        let imageBase64: string;
        try {
            imageBase64 = await generateImageInternal(currentImageModel, finalPrompt, aspectRatio);

            // LOG USAGE (Categorizado dinamicamente para tracking)
            logImageUsage(1, currentImageModel, `Geracao de Imagem (${currentImageModel})`, 'post-unico');
        } catch (e) {
            console.error("Falha na geracao de imagem:", e);
            throw e;
        }

        let imageData = { data: imageBase64, mimeType: 'image/png' };

        // Aplicacao de marca d'agua (Logo/Handle) se solicitado
        if (shouldApplyLogo || shouldApplyHandle) {
            imageData = await applyWatermark(imageData, brandImage, shouldApplyLogo, socialHandle, shouldApplyHandle);
        }

        // Return the FINAL prompt so it can be displayed in the UI (including text instructions)
        return { url: `data:${imageData.mimeType};base64,${imageData.data}`, error: null, finalPrompt: optimizedPrompts.displayPrompt };
    } catch (e) {
        console.error("Erro ao gerar imagem:", e);
        return { url: null, error: e instanceof Error ? e.message : "Erro ao gerar imagem" };
    }
};

export const generatePortraitFromReference = async (
    base64Image: { data: string, mimeType: string },
    prompt: string,
    count: number,
    aspectRatio: string = '1:1'
): Promise<{ images: { imageUrl: string, prompt: string }[], error?: string }> => {
    try {
        const images = [];
        // CRITICAL: IDENTITY PRESERVATION PROMPT (TRAVA DE IDENTIDADE & STUDIO QUALITY)
        // Usamos Gemini 2.0 Flash Image com engenharia de prompt avancada.
        const enhancedPrompt = `
        ACT AS A WORLD-CLASS PORTRAIT PHOTOGRAPHER (e.g., Annie Leibovitz style).
        
        INPUT: Reference Image (The Subject).
        TARGET SCENE: ${prompt}
        OUTPUT ASPECT RATIO: ${aspectRatio}.

        MANDATORY INSTRUCTIONS:
        1. **IDENTITY PRESERVATION (CRITICAL):** The output MUST feature the EXACT SAME PERSON from the reference image. Preserve facial structure, ethnicity, age, and distinctive features.
        2. **ASPECT RATIO:** Crop and compose the shot to strictly fit a ${aspectRatio} aspect ratio.
        3. **PHOTOREALISM:** The image must be indistinguishable from a real photograph. Add "subsurface scattering" for realistic skin texture.
        4. **COMPOSITION:**
           - Camera: Phase One XF IQ4 150MP (Medium Format).
           - Lens: 85mm f/1.2 Prime (Perfect Bokeh) OR 50mm f/1.4 for ID photos.
           - Lighting: Professional cinematic lighting (Softbox + Rim Light to separate subject from background). For ID/Document photos: EVEN FLAT LIGHTING, NO SHADOWS ON FACE.
        5. **TEXTURE:** Visible skin pores, natural imperfections, sharp focus on iris. NO plastic/waxy skin.
        6. **INTEGRATION:** The subject must be naturally lit by the environment described in '${prompt}'.

        NEGATIVE PROMPT:
        painting, drawing, illustration, glitch, deformed, mutated, cross-eyed, ugly, cartoon, 3d render, plastic skin, excessive retouching, blurry, low resolution, watermark, text, bad hands, extra fingers.

        Generate a masterpiece portrait.
        `;

        for (let i = 0; i < count; i++) {
            // EXTREMELY CRITICAL: MUST use the model configured for portraits
            const model = getTextModel('portraitGen');
            const response = await ai.models.generateContent({
                model,
                contents: {
                    parts: [
                        { inlineData: base64Image },
                        { text: enhancedPrompt }
                    ]
                },
                config: { responseModalities: [Modality.IMAGE] }
            });

            // LOG USAGE
            logImageUsage(1, 'gemini-image', 'Ensaio Fotografico (Retrato)', 'retrato');

            const candidate = response.candidates?.[0];
            let foundImage = false;
            if (candidate?.content?.parts) {
                for (const part of candidate.content.parts) {
                    if (part.inlineData) {
                        images.push({
                            imageUrl: `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`,
                            prompt: prompt // We keep the user's prompt here for simplicity in history, but could store enhancedPrompt
                        });
                        foundImage = true;
                    }
                }
            }
            if (!foundImage) throw new Error("Modelo nao retornou imagem.");
        }
        return { images };
    } catch (e) {
        return { images: [], error: e instanceof Error ? e.message : "Erro ao gerar retrato" };
    }
};

export const fetchTrendingTopics = async (companyDescription: string): Promise<TrendingTopic[]> => {
    const prompt = `Com base na descricao da empresa: "${companyDescription}", sugira 5 topicos de conteudo em alta (trending) que seriam relevantes e engajadores para o publico no Brasil. 
    Para cada topico, defina:
    1. topic: Titulo curto e impactante.
    2. rationale: Por que este topico e relevante agora.
    3. category: Categoria do conteudo (ex: Wellness, Carreira, Relacionamentos).
    4. hook: Um gancho de curiosidade para o início do post.

    Retorne APENAS um JSON array de objetos.`;

    try {
        const responseText = await generateText(prompt, {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        topic: { type: Type.STRING },
                        rationale: { type: Type.STRING },
                        category: { type: Type.STRING },
                        hook: { type: Type.STRING }
                    },
                    required: ["topic", "rationale", "category", "hook"]
                }
            }
        }, 3, 'trgAnalysis');

        const result = parseJsonResponse<TrendingTopic[]>(responseText, "Erro ao processar tópicos trending");

        if (Array.isArray(result)) {
            return result.map(item => ({
                topic: item.topic || (item as any).topico || 'Topico sugerido',
                rationale: item.rationale || (item as any).justificativa || '',
                category: item.category || (item as any).categoria || 'Geral',
                hook: item.hook || (item as any).gancho || ''
            }));
        }
        return [];
    } catch (e) {
        console.error("Erro ao buscar topicos trending:", e);
        throw e;
    }
};

export const analyzeGender = async (image: { data: string; mimeType: string }): Promise<DetectedGender> => {
    try {
        const effectiveModel = getTextModel('bodyReading'); // Requer visão

        const response = await ai.models.generateContent({
            model: effectiveModel,
            contents: {
                parts: [
                    { inlineData: image },
                    { text: "Analyze the main person in this image. Return JSON: { \"gender\": \"masculino\" | \"feminino\" | \"indeterminado\" }" }
                ]
            },
            config: { responseMimeType: "application/json" }
        });

        // LOG USAGE (Small text output)
        logTextUsage(100, response.text.length, 'Analise de Genero', 'outro', effectiveModel);

        const res = parseJsonResponse<{ gender: DetectedGender }>(response.text, "Erro gender");
        return res.gender;
    } catch {
        return 'indeterminado';
    }
};

export const enhancePromptWithAI = async (clothing: string, scenery: string, gender?: DetectedGender): Promise<{ clothing: string, scenery: string }> => {
    try {
        const genderContext = gender && gender !== 'indeterminado' ? ` for a ${gender === 'masculino' ? 'male' : 'female'} subject` : '';
        const prompt = `Enhance these short descriptions${genderContext} for an AI image generator to be more detailed and photorealistic(Photography terms).Output in English.Ensure clothing is gender - appropriate.Clothing: "${clothing}", Scenery: "${scenery}".Return JSON { "clothing": "...", "scenery": "..." } `;
        const responseText = await generateText(prompt, {
            responseMimeType: "application/json",
            responseSchema: { type: Type.OBJECT, properties: { clothing: { type: Type.STRING }, scenery: { type: Type.STRING } } }
        }, 3, 'trgAnalysis');

        // LOG USAGE
        logTextUsage(prompt.length, responseText.length, 'Aprimoramento de Prompt (Ensaio)', 'outro', getTextModel('trgAnalysis'));

        return parseJsonResponse(responseText, "Erro enhance");
    } catch (e) {
        return { clothing, scenery };
    }
};

export const generateSocialMediaPost = async (topic: string, image: { data: string; mimeType: string }): Promise<string> => {
    try {
        const promptText = `Escreva uma legenda altamente engajadora e formatada para Instagram sobre "${topic}" baseada nesta imagem. 
                    
                    REGRAS DE FORMATAÇÃO:
1. Use quebras de linha entre paragrafos para facilitar a leitura.
                    2. Use EMOJIS relevantes no início de frases chave e para expressar emocao(ex: 🌿, ✨, 🧠, 💡).
                    3. Se houver listas, use emojis como marcadores(ex: ✅ ou 👉).
                    4. Termine OBRIGATORIAMENTE com um Call to Action(CTA) claro apontando para baixo(👇) ou pedindo comentario.
                    5. Inclua 10 - 15 hashtags relevantes no final.

    Idioma: Portugues do Brasil(pt - BR).Tom: Profissional, empatico e acolhedor.`;

        const currentModel = getTextModel('marketing');
        const effectiveModel = currentModel.startsWith('gemini-') ? currentModel : getTextModel('bodyReading');

        const response = await ai.models.generateContent({
            model: effectiveModel,
            contents: {
                parts: [
                    { inlineData: image },
                    { text: promptText }
                ]
            }
        });

        // LOG USAGE
        logTextUsage(promptText.length, response.text.length, 'Geracao de Post Social (Multimodal)', 'outro', effectiveModel);

        return response.text;
    } catch {
        return "Erro ao gerar post.";
    }
};

export const generateRandomPortraitPrompt = async (poseName: string, hasReference: boolean): Promise<{ text: string, cost?: number }> => {
    try {
        const seed = `Gere uma sugestao de roupas e cenario para a pose: "${poseName}".Seja especifico sobre roupas, cores, texturas, iluminacao e lentes.Retorne apenas o texto em portugues.`;
        const reference = hasReference ? { base64: '' } : undefined;
        const result = await generatePortraitPromptSuggestion('idea', seed, reference as any);
        logTextUsage(seed.length, result.text.length, 'Geracao Aleatoria de Prompt (Retrato)', 'outro', getTextModel('trgAnalysis'));
        return result;
    } catch (e) {
        return { text: '', cost: 0 };
    }
};

export const generateTextStyles = async (text: string, context: string): Promise<Partial<TextOverlay>[]> => {
    const prompt = `Suggest 3 typographic styles(font, color, weight, shadow) for the text "${text}" suitable for: ${context}. Return JSON array of style objects compatible with CSS / Canvas.`;
    try {
        const responseText = await generateText(prompt, { responseMimeType: "application/json" }, 3, 'marketing');

        // LOG USAGE
        logTextUsage(prompt.length, responseText.length, 'Sugestao de Estilos de Texto', 'outro', getTextModel('marketing'));

        return parseJsonResponse(responseText, "Erro styles");
    } catch {
        return [];
    }
};

export const generatePersona = async (companyDescription: string, knowledgeBase: string, preferredGender?: string): Promise<{ name: string, description: string, gender: 'Masculino' | 'Feminino' | 'Nao-binario' | 'Outro' }> => {
    const genderInstruction = preferredGender
        ? `A persona DEVE ser do genero: ${preferredGender}`
        : `Escolha o genero mais adequado para esta persona(Masculino, Feminino, Nao - binario, ou Outro)`;

    const systemPrompt = `Voce e um ESTRATEGISTA DE MARKETING SENIOR especializado em Terapia TRG(Terapia de Reprocessamento Generativo) e criacao de Personas de Alta Conversao.

Sua missao e criar uma persona EXTREMAMENTE DETALHADA e ESTRATEGICA que ajude a criar conteudo que realmente CONVERTE.

## INFORMACOES DA EMPRESA:
${companyDescription}

## BASE DE CONHECIMENTO:
${knowledgeBase || 'Nao fornecida'}

## GENERO DA PERSONA:
${genderInstruction}

## INSTRUCOES PARA CRIACAO DA PERSONA:

### 1. NOME CRIATIVO E MEMORAVEL
    - Crie um nome ficticio realista + idade + um APELIDO DESCRITIVO entre aspas
        - Exemplo: "Mariana, 32 anos - 'A Eterna Batalhadora'"
            - O apelido deve capturar a ESSNCIA EMOCIONAL da persona

### 2. DESCRICAO ULTRA - DETALHADA(Minimo 400 palavras)
A descricao DEVE incluir TODAS estas secoes:

**👤 DEMOGRAFIA E CONTEXTO **
    - Idade exata, profissao, estado civil, situacao familiar
        - Localizacao(cidade grande / interior), classe socioeconomica
            - Rotina diaria tipica

                **💔 DORES E DESAFIOS PROFUNDOS **
                    - Liste 3 - 5 dores ESPECIFICAS relacionadas a saude mental
                        - Use linguagem emocional: "Acorda as 3h da manha com o coracao acelerado..."
                            - Inclua sintomas fisicos e emocionais
                                - Conecte com problemas que a TRG resolve(ansiedade, trauma, fobias, burnout)

                                    **✨ DESEJOS E ASPIRACOES **
                                        - O que ela REALMENTE quer alcançar ?
                                            - Como ela imagina a vida sem esses problemas ?
                                                - Sonhos especificos(ex: "Viajar de aviao sem panico", "Dormir 8h sem despertar")

                                                    **🧠 CRENCAS E OBJECOES **
                                                        - O que ela pensa sobre terapia ?
                                                            - Medos sobre buscar ajuda profissional
                                                                - Objecoes comuns(preco, tempo, vergonha, ceticismo)

                                                                    **📱 COMPORTAMENTO ONLINE **
                                                                        - Redes sociais que usa(Instagram, YouTube, TikTok ?)
                                                                            - Tipo de conteudo que consome
                                                                                - Horarios de maior engajamento
                                                                                    - Influencers que segue

                                                                                        **💬 ESTILO DE COMUNICACAO PREFERIDO **
                                                                                            - Tom ideal: Acolhedor ? Direto ? Inspirador ? Cientifico ?
                                                                                                - Linguagem : Formal ou informal ?
                                                                                                    - Formato preferido: Videos curtos ? Textos longos ? Infograficos ?
                                                                                                        - Gatilhos emocionais: O que faz ela parar o scroll ?

**🎯 ESTRATEGIA DE CONTEUDO **
    - 3 temas de posts que ressoam com ela
        - 2 tipos de Headlines que chamam atencao
            - 1 CTA(Call - to - Action) irresistivel para ela

                **⚡ INSIGHT ESTRATEGICO FINAL **
                    - Um paragrafo com a CHAVE para converter esta persona
                        - O "aha moment" que faz ela querer agendar uma sessao

## IMPORTANTE:
- Escreva em PORTUGUES DO BRASIL
    - Seja ESPECIFICO, nao generico
        - Foque em pessoas que PRECISAM de terapia TRG(traumas, fobias, ansiedade, burnout)

ATENCAO: Voce DEVE retornar um JSON com EXATAMENTE 3 campos SEPARADOS:
- "name": APENAS o nome curto(ex: "Maria, 35 - A Ansiosa")
    - "description": A descricao LONGA e detalhada(minimo 500 palavras)
        - "gender": O genero(Masculino, Feminino, Nao - binario ou Outro)

NAO coloque a descricao dentro do campo name! Os campos sao SEPARADOS.`;

    try {
        const responseText = await generateText(systemPrompt, {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    name: {
                        type: Type.STRING,
                        description: "APENAS o nome curto da persona. Exemplo: Maria, 35 anos - 'A Ansiosa'. MAXIMO 60 caracteres."
                    },
                    description: {
                        type: Type.STRING,
                        description: "Descricao DETALHADA e LONGA da persona com demografia, dores, desejos, comportamento online e estrategia de conteudo. MINIMO 500 palavras."
                    },
                    gender: {
                        type: Type.STRING,
                        enum: ['Masculino', 'Feminino', 'Nao-binario', 'Outro'],
                        description: "Genero da persona"
                    }
                },
                required: ['name', 'description', 'gender']
            }
        }, 3, 'trgAnalysis'); // Usar modelo de analise

        // LOG USAGE
        logTextUsage(systemPrompt.length, responseText.length, 'Geracao de Persona Estrategica', 'outro', getTextModel('trgAnalysis'));

        console.log("📝 Resposta bruta (primeiros 500 chars):", responseText.substring(0, 500));

        const result = parseJsonResponse<{ name: string; description: string; gender: 'Masculino' | 'Feminino' | 'Nao-binario' | 'Outro' }>(responseText, "Erro ao gerar persona");

        // Robustez para chaves traduzidas (comum em modelos Open Source)
        const mappedResult = {
            name: result.name || (result as any).nome || 'Persona',
            description: result.description || (result as any).descricao || (result as any).descricao || '',
            gender: result.gender || (result as any).genero || (result as any).genero || 'Outro'
        };

        console.log("✅ Persona parseada:", {
            name: mappedResult.name?.substring(0, 50),
            descriptionLength: mappedResult.description?.length || 0,
            gender: mappedResult.gender
        });

        // Validar campos
        if (!mappedResult.description || mappedResult.description.length < 20) {
            console.warn("⚠️ Description ausente ou muito curta!");
        }

        return mappedResult;
    } catch (e) {
        console.error("❌ Erro ao gerar persona:", e);
        throw new Error("Falha ao gerar persona. Tente novamente.");
    }
};

export const generateContentAndImage = async (
    contentType: ContentType,
    companyDescription: string,
    knowledgeBase: string | undefined,
    personaDescription: string | undefined,
    brandImage: { data: string; mimeType: string } | null,
    shouldApplyLogo: boolean,
    topic: string,
    socialHandle: string,
    shouldApplyHandle: boolean,
    imageStyle: string,
    videoDuration: number,
    clothingStyle: string,
    useReferencePhoto: boolean,
    referencePhoto: { data: string; mimeType: string } | null,
    enableTextInImages: boolean = false // MUDANCA: Default false = imagem limpa, texto como camada editavel
): Promise<FullGenerationResult> => {

    // 🎯 EMITIR PROGRESSO: Inicio da geracao
    emitProgress('context', 'start', 'Analisando marca e contexto');

    let systemPrompt = `Voce e uma EQUIPE COMPLETA DE MARKETING DIGITAL de alto desempenho, composta por 5 especialistas de elite trabalhando juntos:
🎯 **HEADLINE ARCHITECT** (Mestre dos Titulos) - Cria titulos impossiveis de ignorar
✍️ **STORY COPYWRITER** (Contador de Historias) - Escreve textos que tocam coracoes
🚀 **ENGAGEMENT HACKER** (Hacker do Algoritmo) - Adiciona elementos que geram interacao
🏷️ **HASHTAG STRATEGIST** (Estrategista de Alcance) - Seleciona hashtags para maximo alcance
🎨 **VISUAL DIRECTOR** (Diretor de Arte) - Cria prompts de imagem cinematograficos

Cada legenda DEVE seguir o framework PASTOR (Problema, Agitacao, Solucao, Transformacao, Oferta, Resposta).
Use quebras de linha duplas (\n\n) entre parágrafos. O texto deve ser visualmente "escaneavel".

IMPORTANTE: Se a legenda for um bloco único de texto sem \n\n separando parágrafos, você falhou na missão.`;

    const contextDescription = `
[BASE DE CONHECIMENTO]
${knowledgeBase || 'N/A'}

[PERSONA]
${personaDescription || 'Geral'}

[EMPRESA]
${companyDescription}
`;

    let userPrompt = `Gere conteúdo ${contentType} sobre: "${topic}".Estilo visual PREFERIDO: "${imageStyle}"(MAS SOBRESCREVA O ESTILO SE O TEMA EXIGIR UM SUJEITO ESPECÍFICO).\n`;
    if (useReferencePhoto) userPrompt += `Considere que a imagem terá um avatar com roupa: "${clothingStyle}".\n`;

    const aspectRatio: '1:1' | '16:9' = contentType === ContentType.Blog ? '16:9' : '1:1';
    let responseSchema: Schema;

    switch (contentType) {
        case ContentType.Instagram:
            userPrompt += `Crie legenda FORMATADA e pronta para copiar e colar no Instagram, hashtags e prompts. 

** HEADLINE(TEXTO NA IMAGEM) - REGRAS CRÍTICAS:**
        O headline será renderizado diretamente na imagem.Para garantir qualidade:
    - MÁXIMO 3 - 4 palavras em PORTUGUÊS(pt - BR)
        - Use palavras CURTAS e IMPACTANTES
            - NÃO use palavras longas ou técnicas
                - Exemplos BONS: "Medo de Voar?", "Livre do Pânico", "Ansiedade Acaba Aqui"
                    - Exemplos RUINS: "Procrastinação e Destravamento do Potencial"(muito longo)

                        ** FORMATAÇÃO DA LEGENDA(OBRIGATÓRIO):**
                            A legenda deve vir PERFEITAMENTE FORMATADA para mobile.Siga esta estrutura:

    1. GANCHO INICIAL: Frase de impacto com emoji(1 - 2 linhas)
\n\n(Linha em branco obrigatória)

2. DESENVOLVIMENTO: 3 - 4 parágrafos CURTÍSSIMOS(1 - 2 frases cada)
    - CADA parágrafo deve ser separado por \n\n(LINHA EM BRANCO)
        - Use emojis no início de parágrafos importantes

3. TRANSFORMAÇÃO: 1 - 2 linhas sobre a mudança
\n\n(Linha em branco obrigatória)

4. CTA: Chamada clara com emoji direcional
\n\n(Linha em branco obrigatória)

5. Finalize com "✨ Marca alguém que precisa ler isso" ou similar

EXEMPLO DE FORMATO CORRETO:
"""
Você já sentiu seu coração disparar só de pensar em uma festa ? 😰

Aquele suor frio antes de conhecer pessoas novas...
A voz que falha quando você precisa falar em público...

Isso não é apenas timidez.
É a fobia social te prendendo.

Com a TRG, você pode se libertar desse ciclo. 🦋

💬 Comente "EU" se você se identifica!

✨ Marca alguém que precisa ler isso
"""

    ** ESTRATÉGIA DE IMAGEM(POST ÚNICO - MÁXIMO IMPACTO):**
        Para um post único, a imagem deve IMPACTAR e gerar IDENTIFICAÇÃO imediata.
- Se o tema envolve MEDO, FOBIA ou DOR EMOCIONAL: A imagem deve MOSTRAR O PROBLEMA.Uma pessoa com expressão de medo, ansiedade, angústia.Inclua o gatilho(cachorro, avião, altura) de forma AMEAÇADORA.
- OBJETIVO: O público olha e pensa "Eu me sinto assim!" - isso gera engajamento.
- O TEXTO do post oferece a solução(TRG), não a imagem.
- Crie um 'image_prompt' em Inglês que capture essa TENSÃO e DRAMA.`;
            responseSchema = {
                type: Type.OBJECT,
                properties: {
                    type: { type: Type.STRING, enum: [ContentType.Instagram] },
                    content: {
                        type: Type.OBJECT,
                        properties: {
                            legenda: { type: Type.STRING, description: "Legenda formatada com emojis e quebras de linha." },
                            hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
                            headline: { type: Type.OBJECT, properties: { include: { type: Type.BOOLEAN }, text: { type: Type.STRING, description: "MÁXIMO 3-4 palavras em Português (pt-BR). Ex: 'Medo de Voar?'" } }, required: ['include', 'text'] },
                            image_prompt: { type: Type.STRING },
                            graphic_design_prompt: { type: Type.STRING },
                        },
                        required: ['legenda', 'hashtags', 'headline', 'image_prompt']
                    }
                }
            };
            break;
        case ContentType.Carousel:
            userPrompt += `Crie um carrossel PROFISSIONAL e ESTRATÉGICO com exatamente 5 slides sobre "${topic}".

**🎯 OBJETIVO DO CARROSSEL:**
    Criar um carrossel educativo que PRENDE a atenção do público, conta uma história de TRANSFORMAÇÃO e gera ENGAJAMENTO alto.

**📊 ESTRUTURA DOS 5 SLIDES(SIGA EXATAMENTE):**

📌 ** SLIDE 1 - GANCHO(Captura Atenção) **
    - Headline: Pergunta provocativa OU estatística chocante OU declaração ousada
        - Objetivo: Fazer o usuário parar de rolar e querer ver mais
            - Tom: Urgência, curiosidade, identificação imediata
                - Imagem: Pessoa em situação de sofrimento / problema(expressão tensa, cores dessaturadas)

📌 ** SLIDE 2 - O PROBLEMA(Aprofunda a Dor) **
    - Headline: Validar a dor / frustração do público
        - Objetivo: Mostrar que você entende EXATAMENTE o que eles sentem
            - Tom: Empatia, compreensão, "você não está sozinho"
                - Imagem: Mostra consequências do problema(solidão, exaustão, medo)

📌 ** SLIDE 3 - A VIRADA(Introduz a Solução) **
    - Headline: Apresenta a esperança / método / caminho
        - Objetivo: Transição do problema para a solução
            - Tom: Revelação, descoberta, luz no fim do túnel
                - Imagem: Momento de reflexão, pessoa pensativa com expressão de insight

📌 ** SLIDE 4 - A TRANSFORMAÇÃO(Mostra o Resultado) **
    - Headline: Os benefícios / mudanças concretas
        - Objetivo: Pintar o quadro de como será a vida APÓS
            - Tom: Aspiracional, positivo, empoderador
                - Imagem: Pessoa transformada(sorriso genuíno, cores vibrantes, ambiente luminoso)

📌 ** SLIDE 5 - CTA(Chamada para Ação) **
    - Headline: Convite claro e direto
        - Objetivo: Converter interesse em ação
            - Tom: Urgência gentil, exclusividade
                - Imagem: Profissional(terapeuta) acolhedor, ambiente de consultório

                    **📝 REGRAS PARA TÍTULOS(headlines) - CRÍTICO:**
                        - MÁXIMO 3 - 4 palavras(modelos de IA erram com texto longo)
                            - Português perfeito com acentos corretos
                                - NUNCA use termos técnicos ou jargões
                                    - Use palavras CURTAS(evite "procrastinação", "transformação")
                                        - Exemplos BONS: "Medo de Altura?", "Chega de Ansiedade", "Você Merece Paz"
                                            - Exemplos RUINS: "Procrastinação e Destravamento"(muito longo)

                                                **✍️ LEGENDA FINAL FORMATADA(OBRIGATÓRIO):**
                                                    A legenda_final deve estar PRONTA para copiar e colar direto no Instagram:

🔥[GANCHO: 1 frase impactante que resume o carrossel]

[Parágrafo 1: Validação do problema]

[Parágrafo 2: Sua solução / método]

[Parágrafo 3: Benefício principal]

💬[CTA: Pergunta para gerar comentários ou link para agendamento]

    **🎨 PROMPTS DE IMAGEM(image_prompt):**
        - SEMPRE em inglês
            - NUNCA inclua texto / letras no prompt de imagem
                - Mantenha CONSISTÊNCIA visual(mesma pessoa aparente ou mesmo estilo)
                    - Use especificações técnicas: "Shot on Sony A7R V, 85mm f/1.2, 8K, cinematic"
                        - Especifique emoções: "expression showing [emoção]"`;
            responseSchema = {
                type: Type.OBJECT,
                properties: {
                    type: { type: Type.STRING, enum: [ContentType.Carousel] },
                    content: {
                        type: Type.OBJECT,
                        properties: {
                            slides: {
                                type: Type.ARRAY,
                                items: {
                                    type: Type.OBJECT,
                                    properties: {
                                        title: { type: Type.STRING, description: "MÁXIMO 3-4 palavras em Português (pt-BR). Ex: 'Medo Paralisa Você?'" },
                                        image_prompt: { type: Type.STRING, description: "Prompt em inglês SEM texto, focado na cena/emoção" },
                                        graphic_design_prompt: { type: Type.STRING, description: "Instruções de estilo gráfico" }
                                    },
                                    required: ['title', 'image_prompt']
                                }
                            },
                            legenda_final: { type: Type.STRING, description: "Legenda completa formatada com emojis e quebras de linha" },
                            hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
                        },
                        required: ['slides', 'legenda_final', 'hashtags']
                    }
                }
            };
            break;
        case ContentType.Blog:
            userPrompt += `Crie um artigo de blog completo em Português do Brasil sobre "${topic}".Termine o artigo com um CTA forte para agendamento.Prompts de imagem devem ser em Inglês e ilustrar o tema(estilo editorial).`;
            responseSchema = {
                type: Type.OBJECT,
                properties: {
                    type: { type: Type.STRING, enum: [ContentType.Blog] },
                    content: {
                        type: Type.OBJECT,
                        properties: {
                            title: { type: Type.STRING },
                            meta_description: { type: Type.STRING },
                            banner_image_prompt: { type: Type.STRING },
                            blocks: {
                                type: Type.ARRAY,
                                items: {
                                    type: Type.OBJECT,
                                    properties: { type: { type: Type.STRING, enum: ['text', 'image'] }, content: { type: Type.STRING } }
                                }
                            }
                        }
                    }
                }
            };
            break;
        case ContentType.Reel:
            userPrompt += `Crie um roteiro de vídeo de ${videoDuration}s em Português do Brasil sobre "${topic}".Termine a fala com um CTA.`;
            responseSchema = {
                type: Type.OBJECT,
                properties: {
                    type: { type: Type.STRING, enum: [ContentType.Reel] },
                    content: {
                        type: Type.OBJECT,
                        properties: {
                            title: { type: Type.STRING },
                            hook: { type: Type.STRING },
                            cta: { type: Type.STRING, description: "Call to Action final" },
                            musicSuggestion: { type: Type.STRING },
                            scenes: {
                                type: Type.ARRAY,
                                items: {
                                    type: Type.OBJECT,
                                    properties: {
                                        scene: { type: Type.INTEGER },
                                        visual: { type: Type.STRING },
                                        narration: { type: Type.STRING },
                                        onScreenText: { type: Type.STRING, nullable: true },
                                        sceneTransition: { type: Type.STRING },
                                        onScreenTextAnimation: { type: Type.STRING, nullable: true }
                                    }
                                }
                            }
                        }
                    }
                }
            };
            break;
        default:
            throw new Error("Tipo de conteúdo desconhecido");
    }

    const textModel = getTextModel('marketing');
    let finalPrompt = systemPrompt + contextDescription + userPrompt;

    // SE NÃO for modelo Google nativo, o responseSchema não é aplicado automaticamente.
    // Precisamos reforçar a estrutura no prompt para modelos como Llama/Groq.
    if (!textModel.startsWith('gemini-')) {
        finalPrompt += `\n\nCRITICAL: You must return the response as a JSON object with this exact structure:
{
  "type": "${contentType}",
  "content": { ... seu conteúdo aqui ... }
}
The field "type" MUST be EXACTLY "${contentType}".`;
    }

    // 🎯 EMITIR PROGRESSO: Contexto analisado, iniciando escrita
    emitProgress('context', 'complete');
    emitProgress('content', 'start', 'Escrevendo conteúdo persuasivo');

    const responseText = await generateText(finalPrompt, {
        responseMimeType: "application/json",
        responseSchema: responseSchema
    }, 3, 'marketing'); // Geração principal de marketing

    // 🎯 EMITIR PROGRESSO: Conteúdo escrito
    emitProgress('content', 'complete');
    emitProgress('validation', 'start', 'Validando qualidade do texto');

    // CÁLCULO DE CUSTO ESTIMADO
    let totalEstimatedCost = 0;
    // Custo aproximado de texto (Input + Output)
    const estimatedTokens = (finalPrompt.length + responseText.length) / 4;
    // Preço médio (Gemini Flash / Llama Free = muito baixo, mas vamos por um valor simbólico para tracking)
    const costPer1kTokens = (typeof textModel === 'string' && textModel.includes('flash')) ? 0.0001 : 0.0002;
    totalEstimatedCost += (estimatedTokens / 1000) * costPer1kTokens;

    // Mapeamento de categoria baseado no contentType
    const categoryMap: Record<string, 'carrossel' | 'post-unico' | 'blog' | 'reel' | 'outro'> = {
        [ContentType.Instagram]: 'post-unico',
        [ContentType.Carousel]: 'carrossel',
        [ContentType.Blog]: 'blog',
        [ContentType.Reel]: 'reel',
        [ContentType.VisualAsset]: 'outro'
    };
    const logCategory = categoryMap[contentType] || 'outro';

    // LOG USAGE
    logTextUsage(finalPrompt.length, responseText.length, `Geração de Estrutura de Conteúdo(${contentType})`, logCategory, textModel);

    // 🎯 EMITIR PROGRESSO: Validação completa
    emitProgress('validation', 'complete');

    const generatedData = parseJsonResponse<APIResponse>(responseText, "Erro ao estruturar conteúdo");

    // REPARAÇÃO DE ESTRUTURA (Para modelos que ignoram o wrapper)
    // Se a IA retornar apenas o conteúdo sem o wrapper { type, content }
    if (!generatedData.type && (generatedData as any).legenda) {
        console.warn("[apiService] ⚠️ Detectado JSON sem wrapper de tipo. Reparando...");
        const repairedData: APIResponse = {
            type: contentType,
            content: { ...generatedData } as any
        };
        // Atribuir para prosseguir
        Object.assign(generatedData, repairedData);
    } else if (!generatedData.type && (generatedData as any).slides) {
        console.warn("[apiService] ⚠️ Detectado JSON de Carrossel sem wrapper. Reparando...");
        const repairedData: APIResponse = {
            type: contentType,
            content: { ...generatedData } as any
        };
        Object.assign(generatedData, repairedData);
    }


    // Process images based on generated prompts
    const finalContent: any = { ...generatedData };

    const handleImageGen = async (prompt: string, designPrompt?: string, headline?: string, textContext?: string) => {
        // Agora sempre passamos o headline. O filtro do que vai para a IA gerar de fato
        // acontece mais para baixo (dentro do generateSingleImage), assim garantimos o displayPrompt rico.
        const effectiveHeadline = headline;

        if (useReferencePhoto && referencePhoto) {
            // IF using reference photo, we use Gemini to PRESERVE IDENTITY.
            const identityPrompt = `${prompt}.Style: ${imageStyle}.Clothing: ${clothingStyle}.`;
            const refRes = await generatePortraitFromReference(referencePhoto, identityPrompt, 1);
            return { url: refRes.images[0]?.imageUrl || null, error: refRes.error || null, finalPrompt: identityPrompt };
        } else {
            // IF NO reference photo, we use Imagen 4 with CONTEXT ANALYSIS.
            // Passa enableTextInImages para a função generateSingleImage
            const imgRes = await generateSingleImage(
                prompt, aspectRatio, brandImage, shouldApplyLogo, socialHandle, shouldApplyHandle, imageStyle,
                (effectiveHeadline) ? { designPrompt: designPrompt || '', headline: effectiveHeadline } : undefined,
                textContext, // Pass the content text to ensure image relevance
                enableTextInImages // Nova flag para controlar texto nas imagens
            );

            // Adicionar custo da imagem
            const imageModel = getImageModel('imageGen');
            let imageCost = 0.04; // Standard
            if (imageModel.includes('fast')) imageCost = 0.025;
            else if (imageModel.includes('flash')) imageCost = 0.02;

            if (imgRes.url) totalEstimatedCost += imageCost;

            return imgRes;
        }
    };

    if (finalContent.type === ContentType.Instagram) {
        // 🎯 EMITIR PROGRESSO: Iniciando fase visual
        emitProgress('visual_extract', 'start', 'Extraindo tema visual');

        // Normalizar headline se for string (IA às vezes ignora o esquema)
        if (typeof finalContent.content?.headline === 'string') {
            finalContent.content.headline = {
                text: finalContent.content.headline,
                include: true
            };
        }

        let headline = finalContent.content?.headline?.text || topic || '';
        let legenda = finalContent.content?.legenda || '';

        // 🔍 DEBUG: Verificar se headline está sendo gerado
        console.log('[DEBUG] Headline gerado:', {
            headlineText: finalContent.content?.headline?.text,
            headlineInclude: finalContent.content?.headline?.include,
            headlineObject: finalContent.content?.headline,
            topicFallback: topic,
            finalHeadline: headline
        });

        // 🇧🇷 VALIDAÇÃO RIGOROSA DE PORTUGUÊS - Corrigir erros ANTES de usar na imagem
        console.log('[PT-BR Validator] Validando textos do Instagram...');

        // Validar headline (texto que aparece na imagem)
        if (headline) {
            const headlineValidation = await validatePortugueseText(headline);
            if (headlineValidation.wasFixed) {
                console.log('[PT-BR Validator] Headline corrigido:', headlineValidation.issues);
                headline = headlineValidation.correctedText;
                if (finalContent.content?.headline && typeof finalContent.content.headline === 'object') {
                    finalContent.content.headline.text = headline;
                }
            }
        }

        // Validar legenda (caption do post)
        if (legenda) {
            const legendaValidation = await validatePortugueseText(legenda);
            if (legendaValidation.wasFixed) {
                console.log('[PT-BR Validator] Legenda corrigida:', legendaValidation.issues);
                legenda = legendaValidation.correctedText;
                finalContent.content.legenda = legenda;
            }
        }

        const contentContext = `${headline}. ${legenda.substring(0, 500)} `;

        emitProgress('visual_extract', 'complete');
        emitProgress('prompt_optimize', 'start', 'Otimizando prompt de imagem');
        emitProgress('prompt_optimize', 'complete');
        emitProgress('image_generate', 'start', 'Gerando imagem com IA');

        // 🎨 DECISÃO: Usar Diretor de Arte (texto integrado) ou Imagem Limpa (texto como camada)?
        if (enableTextInImages && finalContent.content.headline?.include && headline) {
            // ✨ MODO PROFISSIONAL: Usar generateVisualAsset (Diretor de Arte)
            console.log('[Art Director] Gerando imagem com texto integrado profissionalmente...');

            const visualAssetOptions = {
                materialType: 'Post de Instagram',
                briefing: contentContext,
                imageStyle: imageStyle, // ✅ IMPORTANTE: Passa o estilo visual selecionado pelo usuário
                texts: {
                    title: headline,
                    cta: finalContent.content.cta || undefined,
                    contact: socialHandle || undefined
                }
            };

            try {
                const artDirectorResult = await generateVisualAsset(null, visualAssetOptions);
                // O resultado está em content.imageUrl, não diretamente em imageUrl
                const visualAsset = artDirectorResult.content as GeneratedVisualAsset;
                finalContent.imageUrl = visualAsset.imageUrl;
                finalContent.imageError = visualAsset.imageError || null;

                // ✅ MANTER headline.include = true para mostrar texto como overlay no preview
                // O texto será passado para o Editor como camada editável
                // Isso permite ao usuário ver o texto no preview e editá-lo no editor
                console.log('[Art Director] ✅ Imagem gerada! Texto disponível como camada editável.');
            } catch (e) {
                console.error('[Art Director] Erro ao gerar com texto integrado, usando fallback:', e);
                // Fallback para o método antigo se falhar
                const res = await handleImageGen(
                    finalContent.content.image_prompt!,
                    finalContent.content.graphic_design_prompt,
                    headline, // Passa headline para logica de exibicao externa
                    contentContext
                );
                finalContent.imageUrl = res.url;
                finalContent.imageError = res.error;
            }
        } else {
            // 📝 MODO CAMADA EDITÁVEL: Imagem limpa + texto como HTML
            console.log('[Standard] Gerando imagem limpa para adicionar texto como camada editável...');
            const res = await handleImageGen(
                finalContent.content.image_prompt!,
                finalContent.content.graphic_design_prompt,
                headline, // Passa headline para enriquecer o prompt exibido ao usuario
                contentContext
            );

            finalContent.imageUrl = res.url;
            finalContent.imageError = res.error;
            // UPDATE PROMPT WITH THE OPTIMIZED VERSION
            if (res.finalPrompt) {
                finalContent.content.image_prompt = res.finalPrompt;
            }
        }

        finalContent.isEdited = false;
        emitProgress('image_generate', 'complete');
        emitProgress('watermark', 'start', 'Aplicando marca d\'água');
        emitProgress('watermark', 'complete');
        emitProgress('finalize', 'start', 'Finalizando post');
        emitProgress('finalize', 'complete');


    } else if (finalContent.type === ContentType.Carousel) {
        // 🎯 EMITIR PROGRESSO: Iniciando carrossel
        emitProgress('slides', 'start', 'Criando estrutura do carrossel');

        finalContent.imageUrls = [];
        finalContent.imageErrors = [];

        // Defensive Check for malformed JSON where 'content' object is missing but props are at root
        if (!finalContent.content) {
            if ((finalContent as any).slides && (finalContent as any).legenda_final) {
                finalContent.content = {
                    slides: (finalContent as any).slides,
                    legenda_final: (finalContent as any).legenda_final,
                    hashtags: (finalContent as any).hashtags || []
                };
            } else {
                throw new Error("A IA gerou uma resposta incompleta. Por favor, tente novamente.");
            }
        }

        emitProgress('slides', 'complete');
        emitProgress('visual_extract', 'start', 'Definindo estilo visual dos slides');

        // IMPROVEMENT: Give more context to the Art Director AI (with stage)
        let baseContext = finalContent.content.legenda_final ? finalContent.content.legenda_final.substring(0, 500) : "Terapia TRG";
        const totalSlides = finalContent.content.slides.length;

        // 🇧🇷 VALIDAÇÃO RIGOROSA DE PORTUGUÊS - Corrigir legenda do carrossel
        if (finalContent.content.legenda_final) {
            console.log('[PT-BR Validator] Validando legenda do carrossel...');
            const legendaValidation = await validatePortugueseText(finalContent.content.legenda_final);
            if (legendaValidation.wasFixed) {
                console.log('[PT-BR Validator] Legenda do carrossel corrigida:', legendaValidation.issues);
                finalContent.content.legenda_final = legendaValidation.correctedText;
                baseContext = legendaValidation.correctedText.substring(0, 500);
            }
        }

        emitProgress('visual_extract', 'complete');
        emitProgress('prompt_optimize', 'start', 'Otimizando prompts de imagem');
        emitProgress('prompt_optimize', 'complete');
        emitProgress('image_generate', 'start', `Gerando ${totalSlides} imagens`);

        for (let i = 0; i < finalContent.content.slides.length; i++) {
            const slide = finalContent.content.slides[i];

            // 🇧🇷 VALIDAÇÃO RIGOROSA DE PORTUGUÊS - Corrigir título do slide
            if (slide.title) {
                const slideValidation = await validatePortugueseText(slide.title);
                if (slideValidation.wasFixed) {
                    console.log(`[PT - BR Validator] Slide ${i + 1} corrigido: `, slideValidation.issues);
                    slide.title = slideValidation.correctedText;
                }
            }

            // Determine stage based on slide position in the journey
            const stage = i <= 1 ? 'BEFORE/PROBLEM' : (i <= Math.ceil(totalSlides * 0.6) ? 'DURING/PROCESS' : 'AFTER/TRANSFORMATION');
            const slideContext = `Carousel slide ${i + 1}/${totalSlides}. Stage: ${stage}. Slide title (pt-BR): ${slide.title || ''}. Context: ${baseContext}`;

            // ⏳ Aguardar 3 segundos entre slides (exceto no primeiro)
            if (i > 0) {
                console.log(`[Carousel] Aguardando 3 segundos antes do slide ${i + 1}...`);
                await wait(3000);
            }

            // Atualizar detalhes do progresso para cada slide
            emitProgress('image_generate', 'start', `Gerando slide ${i + 1}/${totalSlides}`);

            // 🎨 DECISÃO: Usar Diretor de Arte (texto integrado) ou Imagem Limpa (texto como camada)?
            if (enableTextInImages && slide.title) {
                // ✨ MODO PROFISSIONAL: Usar generateVisualAsset (Diretor de Arte)
                console.log(`[Art Director] Slide ${i + 1}: Gerando com texto integrado...`);

                const visualAssetOptions = {
                    materialType: `Slide ${i + 1} de Carrossel - ${stage}`,
                    briefing: slideContext,
                    imageStyle: imageStyle, // ✅ IMPORTANTE: Passa o estilo visual selecionado pelo usuário
                    texts: {
                        title: slide.title
                    }
                };

                try {
                    const artDirectorResult = await generateVisualAsset(null, visualAssetOptions);
                    // O resultado está em content.imageUrl, não diretamente em imageUrl
                    const visualAsset = artDirectorResult.content as GeneratedVisualAsset;
                    finalContent.imageUrls.push(visualAsset.imageUrl);
                    finalContent.imageErrors.push(visualAsset.imageError || null);
                    console.log(`[Art Director] ✅ Slide ${i + 1} gerado com texto integrado!`);
                } catch (e) {
                    console.error(`[Art Director] Erro no slide ${i + 1}, usando fallback:`, e);
                    // Fallback: passa slide.title para que displayPrompt tenha o texto para cópia
                    const res = await handleImageGen(slide.image_prompt!, slide.graphic_design_prompt, slide.title, slideContext);
                    finalContent.imageUrls.push(res.url);
                    finalContent.imageErrors.push(res.error);
                }
            } else {
                // 📝 MODO CAMADA EDITÁVEL: Imagem limpa + texto como HTML
                console.log(`[Standard] Slide ${i + 1}: Gerando imagem limpa...`);
                // Passa o slide.title para garantir o prompt formatado externamente, mesmo gerando limpo (controle agora interno no generateSingleImage)
                const res = await handleImageGen(slide.image_prompt!, slide.graphic_design_prompt, slide.title, slideContext);
                finalContent.imageUrls.push(res.url);
                finalContent.imageErrors.push(res.error);
                // UPDATE PROMPT FOR EACH SLIDE
                if (res.finalPrompt) {
                    slide.image_prompt = res.finalPrompt;
                }
            }
        }

        // Inicializar flags de edição para cada slide do carrossel
        finalContent.isEditedSlides = new Array(totalSlides).fill(false);

        emitProgress('image_generate', 'complete');
        emitProgress('watermark', 'start', 'Aplicando marca d\'água');
        emitProgress('watermark', 'complete');
        emitProgress('finalize', 'start', 'Montando carrossel final');
        emitProgress('finalize', 'complete');
    } else if (finalContent.type === ContentType.Blog) {
        const bannerContext = `Title: ${finalContent.content.title}. ${finalContent.content.meta_description} `;
        const bannerRes = await handleImageGen(finalContent.content.banner_image_prompt!, undefined, undefined, bannerContext);

        finalContent.bannerImageUrl = bannerRes.url;
        finalContent.bannerImageError = bannerRes.error;
        if (bannerRes.finalPrompt) finalContent.content.banner_image_prompt = bannerRes.finalPrompt;

        finalContent.bodyImageUrls = [];
        finalContent.bodyImageErrors = [];

        for (const block of finalContent.content.blocks) {
            if (block.type === 'image') {
                // IMPROVEMENT: Use blog title and meta as context for body images too
                const bodyImageContext = `From article: "${finalContent.content.title}".The image should illustrate: "${block.content}"`;
                const res = await handleImageGen(block.content, undefined, undefined, bodyImageContext);
                finalContent.bodyImageUrls.push(res.url);
                finalContent.bodyImageErrors.push(res.error);
                if (res.finalPrompt) block.content = res.finalPrompt;
            }
        }
    }

    return {
        analysis: null,
        content: finalContent,
        estimatedCost: totalEstimatedCost
    };
};

const extractBrandInfo = async (instagramUrl?: string, websiteUrl?: string): Promise<string> => {
    console.log('🔍 [Brand Extraction] Iniciando extração de informações...', { instagramUrl, websiteUrl });

    const prompt = `Você é um ESTRATEGISTA DE BRANDING SÊNIOR. Sua tarefa é analisar o que conhecemos sobre uma marca e criar um PERFIL ESTRATÉGICO DE IMPACTO.

LINKS FORNECIDOS:
- Instagram: ${instagramUrl || 'Não fornecido'}
- Website: ${websiteUrl || 'Não fornecido'}

OBJETIVO:
Crie uma descrição de 2-3 parágrafos que capture:
1. **O QUE FAZ**: O nicho exato e serviços oferecidos.
2. **PARA QUEM**: O público-alvo ideal.
3. **TOM DE VOZ**: Se é mais acolhedor, autoritário, técnico ou inspirador.
4. **DIFERENCIAL**: O que torna essa marca única.

REGRAS:
- Escreva em Português do Brasil (pt-BR).
- Use um tom profissional e persuasivo.
- Se os links não fornecerem informações suficientes, crie uma descrição baseada em marcas de sucesso do nicho de Terapia e Mentoria (foco em TRG).

RETORNE APENAS O TEXTO DA DESCRIÇÃO.`;

    try {
        const response = await generateText(prompt, undefined, 3, 'trgAnalysis');
        console.log('✅ [Brand Extraction] Informações extraídas com sucesso!');
        return response.trim();
    } catch (e) {
        console.error("❌ Erro ao extrair info da marca:", e);
        throw new Error("Não foi possível extrair as informações automaticamente. Por favor, descreva sua marca manualmente.");
    }
};

export {
    generateWithFullTeam,
    generateMagneticHeadlines,
    generateEngagingCaption,
    addEngagementElements,
    generateStrategicHashtags,
    generateVideoHook,
    extractBrandInfo, // Adicionado aqui
    type EnhancedContent
};

// =====================================================
// 🚀 FUNÇÃO DE GERAÇÃO PREMIUM COM EQUIPE COMPLETA
// =====================================================
// Esta função usa todos os especialistas para criar conteúdo de alta conversão

export const generatePremiumContent = async (
    topic: string,
    contentType: 'instagram' | 'carousel' | 'blog' | 'reel',
    personaDescription?: string,
    knowledgeBase?: string,
    videoDuration?: number
): Promise<EnhancedContent> => {
    console.log('🎬 [PREMIUM] Iniciando geração premium com equipe completa...');

    const result = await generateWithFullTeam(
        topic,
        contentType,
        personaDescription,
        knowledgeBase,
        videoDuration
    );

    console.log('✅ [PREMIUM] Conteúdo gerado com sucesso!');
    console.log(`📊 [PREMIUM] Score de engajamento previsto: ${result.engagement.score}%`);
    console.log(`👥 [PREMIUM] Créditos da equipe:`, result.teamCredits);

    return result;
};
