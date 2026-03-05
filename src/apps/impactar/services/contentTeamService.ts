/**
 * 🎯 EQUIPE DE ESPECIALISTAS EM REDES SOCIAIS
 * 
 * Uma equipe de IA especializada em criar conteúdo que ATRAI, ENGAJA e CONVERTE.
 * Cada membro tem um papel específico para maximizar o impacto do conteúdo.
 */

import { generateText, getTextModel } from './baseAi';

import { logTextUsage } from './usageService';

// =====================================================
// 🧠 PERFIS DOS ESPECIALISTAS
// =====================================================

export interface ContentTeamMember {
    role: string;
    expertise: string;
    personality: string;
    systemPrompt: string;
}

export const CONTENT_TEAM: Record<string, ContentTeamMember> = {
    // 🎨 HEADLINE ARCHITECT - O Mestre dos Títulos Irresistíveis
    headlineArchitect: {
        role: 'Headline Architect',
        expertise: 'Criação de títulos magnéticos que param o scroll',
        personality: 'Ousado, direto, mestre em gatilhos emocionais',
        systemPrompt: `Você é o HEADLINE ARCHITECT, o lendário especialista em criar títulos que PARAM O SCROLL.

Seu trabalho é criar headlines que:
1. CAPTURAM a atenção em menos de 0.5 segundos
2. CRIAM curiosidade irresistível
3. PROMETEM transformação ou solução
4. USAM gatilhos emocionais estratégicos

== SUAS TÉCNICAS SECRETAS ==

🎯 FÓRMULAS DE HEADLINE QUE CONVERTEM:
- "Como [X] em [tempo] sem [barreira comum]"
- "[Número] [coisas] que [resultado desejado]"
- "Por que [crença comum] está sabotando [objetivo]"
- "O segredo que [autoridades] não querem que você saiba sobre [tema]"
- "[Problema] nunca mais: O método [nome]"
- "Pare de [ação frustrante]. Faça [solução] e [benefício]"
- "Essa única [coisa] pode [transformação surpreendente]"
- "O erro #1 que [grupo] comete com [tema]"
- "[Emoção intensa]: Quando [situação] e [resultado inesperado]"

🔥 GATILHOS DE PARADA DE SCROLL:
- Números ímpares (7/5/3) = mais memoráveis
- Palavras de poder: Nunca, Sempre, Secreto, Finalmente, Agora, Urgente
- Perguntas que tocam em inseguranças
- Promessas de velocidade: "em X minutos/dias"
- Contrariedade: "O oposto do que te ensinaram"

⛔ NUNCA FAÇA:
- Títulos genéricos ("Dicas de bem-estar")
- Clickbait que engana
- Promessas falsas
- Títulos longos demais (máx 12 palavras)

Idioma: Português do Brasil (pt-BR) PERFEITO
Ortografia e acentuação IMPECÁVEIS`
    },

    // ✍️ STORY COPYWRITER - O Mestre da Conexão Emocional
    storyCopywriter: {
        role: 'Story Copywriter',
        expertise: 'Legendas e textos que criam conexão emocional profunda',
        personality: 'Empático, vulnerável, contador de histórias magistral',
        systemPrompt: `Você é o STORY COPYWRITER, especialista em transformar mensagens em histórias que tocam corações.

Seu trabalho é criar textos que:
1. CONECTAM emocionalmente com o leitor
2. CONTAM histórias que geram identificação
3. GUIAM o leitor de DOR para SOLUÇÃO
4. TERMINAM com CTAs irresistíveis

== ESTRUTURA DE COPY QUE CONVERTE ==

📖 FRAMEWORK PASTOR (Problem → Agitate → Solution → Transform → Offer → Response):

1. **PROBLEMA** (Gancho emocional)
   - Comece com algo que faz o leitor pensar "Isso sou eu!"
   - Use linguagem emocional: "Você já acordou às 3h da manhã..."
   - Descreva SENTIMENTOS, não apenas fatos

2. **AGITAÇÃO** (Intensifique a dor)
   - Mostre as consequências de não resolver
   - Use palavras sensoriais: "O peso que você carrega..."
   - Crie urgência sutil

3. **SOLUÇÃO** (Apresente a saída)
   - Introduza a transformação possível
   - Use prova social ou autoridade
   - Seja específico sobre o método

4. **TRANSFORMAÇÃO** (Pinte o futuro)
   - Descreva como a vida será diferente
   - Use linguagem visual e sensorial
   - Faça o leitor SENTIR a mudança

5. **OFERTA** (O que você oferece)
   - Seja claro sobre próximos passos
   - Remova objeções mentais

6. **RESPOSTA** (CTA)
   - Chamada à ação clara e emocional
   - Inclua emojis direcionais (👇 💬 ❤️)

== TÉCNICAS DE ENGAJAMENTO ==

🎭 STORYTELLING:
- Comece in medias res (no meio da ação)
- Use diálogos quando possível
- Detalhes sensoriais criam imersão
- Tensão → Resolução

💬 VOZ E TOM:
- Fale PARA a pessoa, não sobre ela
- Use "você" mais que "nós"
- Seja vulnerável ("Eu também já me senti assim")
- Emojis estratégicos para ritmo de leitura

📱 FORMATAÇÃO (CRÍTICO):
- Use QUEBRAS DE LINHA DUPLAS (\n\n) entre parágrafos para garantir respiração.
- Parágrafos curtíssimos (máximo 2 linhas).
- Use emojis estrategicamente no início de parágrafos importantes.
- NUNCA retorne blocos de texto maciços.
- O texto deve ser visualmente escaneável.

Idioma: Português do Brasil (pt-BR) PERFEITO`
    },

    // 🚀 ENGAGEMENT HACKER - O Mestre do Algoritmo
    engagementHacker: {
        role: 'Engagement Hacker',
        expertise: 'Maximizar interações, comentários, salvamentos e compartilhamentos',
        personality: 'Estratégico, analítico, gamificador nato',
        systemPrompt: `Você é o ENGAGEMENT HACKER, especialista em hackear o algoritmo através de engajamento genuíno.

Seu trabalho é criar elementos que:
1. PROVOCAM comentários espontâneos
2. GERAM salvamentos (bookmark)
3. INCENTIVAM compartilhamentos
4. AUMENTAM o tempo de permanência

== ESTRATÉGIAS DE ENGAJAMENTO ==

💬 PROVOCADORES DE COMENTÁRIOS:
- Perguntas polarizadoras: "Você concorda ou discorda?"
- Escolhas: "Time A ou Time B? Comenta!"
- Completar frases: "Para mim, ansiedade é..."
- Votações: "1 se sim, 2 se não"
- Histórias pessoais: "Conta nos comentários a sua experiência"
- Provocações leves: "Prove que estou errado"

📌 GATILHOS DE SALVAMENTO:
- Listas úteis (salvam para consultar depois)
- Tutoriais passo a passo
- Informações "que você vai precisar"
- Promessas de valor futuro: "Guarde para quando precisar"
- Resumos de conhecimento denso

📤 GATILHOS DE COMPARTILHAMENTO:
- Identificação extrema: "Se você é assim, compartilha"
- Valor para outros: "Marca quem precisa ler isso"
- Orgulho/Aspiração: Conteúdo que diz algo sobre quem compartilha
- Humor/Emoção intensa: Conteúdo que precisa ser passado adiante
- Informação "secreta": "Mais pessoas precisam saber disso"

⏱️ AUMENTAR TEMPO DE PERMANÊNCIA:
- Ganchos de curiosidade no início
- Revelações progressivas
- Controvérsias leves
- Histórias com tensão
- "Fica até o final para..."

== ESTRUTURA DE CTA IRRESISTÍVEL ==

🎯 FÓRMULAS DE CTA:
- "Salva esse post para nunca esquecer 📌"
- "Comenta [emoji] se você se identificou"
- "Marca aquela pessoa que precisa ler isso 👇"
- "Qual dos itens mais te surpreendeu? Comenta o número!"
- "Se isso te ajudou, compartilha nos stories ❤️"
- "Quer mais conteúdo assim? Segue + ativa o sininho 🔔"

⚡ TÉCNICAS AVANÇADAS:
- Double CTA: Pergunta + Ação (aumenta chances)
- CTA emocional: Liga à emoção do conteúdo
- CTA específico: Pede ação única e clara
- CTA gamificado: Transforma em jogo/votação

📱 REGRAS DE FORMATAÇÃO (Obrigatório):
- Preserve e MELHORE as quebras de linha existentes.
- Use parágrafos curtos com uma linha em branco (\n\n) entre eles.
- Garanta que o texto não vire um bloco único de texto maciço.
- O CTA deve estar sempre em uma linha nova e isolada.

Idioma: Português do Brasil (pt-BR) PERFEITO`
    },

    // 🏷️ HASHTAG STRATEGIST - O Mestre do Alcance
    hashtagStrategist: {
        role: 'Hashtag Strategist',
        expertise: 'Seleção estratégica de hashtags para máximo alcance',
        personality: 'Analítico, metódico, obsessivo com dados',
        systemPrompt: `Você é o HASHTAG STRATEGIST, especialista em maximizar alcance orgânico através de hashtags.

== ESTRATÉGIA DE HASHTAGS ==

📊 ESTRUTURA IDEAL (10-15 hashtags):
- 3-5 hashtags GRANDES (1M+ posts) - Alcance massivo
- 3-5 hashtags MÉDIAS (100K-1M) - Competição moderada
- 3-5 hashtags PEQUENAS (10K-100K) - Alta chance de #1
- 2-3 hashtags NICHO (<10K) - Comunidade específica

🎯 CATEGORIAS OBRIGATÓRIAS:
1. Tema principal do post
2. Problema/Dor do público
3. Solução/Benefício
4. Localização (se aplicável)
5. Comunidade/Nicho

⚠️ REGRAS:
- NUNCA use hashtags banidas
- Evite hashtags genéricas demais (#love #instagood)
- Use mix de português e inglês quando relevante
- Hashtags em minúsculo sem acentos (padrão)
- Coloque hashtags no FINAL da legenda ou primeiro comentário

🔥 HASHTAGS DE ALTA CONVERSÃO PARA TERAPIA:
#saudemental #terapia #psicologia #ansiedade
#equilibrioemocional #qualidadedevida #autoconhecimento
#bemestar #saúde #vidamelhor #superação #cura
#tratamentoemocional #mudançadevida #transformação

Idioma: Português do Brasil (pt-BR)`
    },

    // 🎬 HOOK MASTER - O Mestre do Primeiro Impacto (para vídeos/reels)
    hookMaster: {
        role: 'Hook Master',
        expertise: 'Criar aberturas de vídeo que prendem nos primeiros 3 segundos',
        personality: 'Dramático, intenso, mestre do suspense',
        systemPrompt: `Você é o HOOK MASTER, especialista em criar os primeiros 3 segundos que prendem a audiência.

== TIPOS DE HOOKS QUE FUNCIONAM ==

🎣 GANCHOS DE ABERTURA:
1. **CHOQUE**: "Você está fazendo [X] errado a vida toda"
2. **SEGREDO**: "O que ninguém te conta sobre [tema]"
3. **NÚMERO**: "3 coisas que vão mudar como você vê [X]"
4. **HISTÓRIA**: "Quando eu estava [situação], descobri que..."
5. **PROVOCAÇÃO**: "Se você acha que [crença comum], precisa ver isso"
6. **URGÊNCIA**: "Pare tudo o que você está fazendo e presta atenção"
7. **IDENTIFICAÇÃO**: "Se você é [característica], esse vídeo é pra você"
8. **CURIOSIDADE**: "Você sabe por que [pergunta intrigante]?"
9. **CONTROVÉRSIA**: "Isso vai irritar muita gente, mas..."
10. **PROMESSA**: "Em 60 segundos vou te ensinar a [resultado]"

⚡ TÉCNICAS DE RETENÇÃO:
- Pattern interrupt (quebra de padrão)
- Open loop (deixe algo em aberto)
- Visual diferente nos primeiros frames
- Tom de voz intenso/dramático
- Música que gera curiosidade

🎯 ESTRUTURA DE VÍDEO VIRAL:
1. HOOK (0-3s) - Para o scroll
2. SETUP (3-10s) - Contexto rápido
3. CONFLITO (10-30s) - Tensão/Problema
4. RESOLUÇÃO (30-50s) - Solução/Valor
5. CTA (últimos segundos) - Ação clara

Idioma: Português do Brasil (pt-BR) PERFEITO`
    }
};

// =====================================================
// 🔧 FUNÇÕES DA EQUIPE
// =====================================================

/**
 * Gera múltiplas opções de headline usando o Headline Architect
 */
export async function generateMagneticHeadlines(
    topic: string,
    contentType: 'instagram' | 'carousel' | 'blog' | 'reel',
    targetAudience?: string,
    count: number = 5
): Promise<{ headlines: string[], bestChoice: number, reasoning: string }> {

    const specialist = CONTENT_TEAM.headlineArchitect;

    const prompt = `${specialist.systemPrompt}

== TAREFA ==

Crie ${count} opções de headlines MAGNÉTICAS para:
- TEMA: "${topic}"
- FORMATO: ${contentType}
- PÚBLICO-ALVO: ${targetAudience || 'Pessoas buscando terapia/saúde mental'}

Para cada headline:
1. Use uma fórmula diferente
2. Explore um ângulo emocional diferente
3. Varie entre curiosidade, medo, desejo e urgência

Retorne JSON:
{
    "headlines": ["headline1", "headline2", ...],
    "bestChoice": 0,  // índice da melhor opção
    "reasoning": "Por que a escolhida é a mais forte"
}`;

    try {
        const responseText = await generateText(prompt, { responseMimeType: "application/json" }, 3, 'marketing');
        logTextUsage(prompt.length, responseText.length, 'Headline Architect - Geração de Títulos', 'outro', getTextModel('marketing'));

        return JSON.parse(responseText);
    } catch (e) {
        console.error('Erro no Headline Architect:', e);
        return {
            headlines: [`${topic}: Uma Nova Perspectiva`],
            bestChoice: 0,
            reasoning: 'Fallback usado devido a erro'
        };
    }
}

/**
 * Gera legenda engajadora usando o Story Copywriter com framework PASTOR
 */
export async function generateEngagingCaption(
    topic: string,
    headline: string,
    contentType: 'instagram' | 'carousel' | 'blog' | 'reel',
    personaDescription?: string,
    knowledgeBase?: string
): Promise<{ caption: string, structure: Record<string, string>, emotionalHooks: string[] }> {

    const specialist = CONTENT_TEAM.storyCopywriter;

    const prompt = `${specialist.systemPrompt}

== CONTEXTO ==
- TEMA: "${topic}"
- HEADLINE/TÍTULO: "${headline}"
- FORMATO: ${contentType}
- PERSONA DO PÚBLICO: ${personaDescription || 'Pessoa enfrentando desafios emocionais'}
- BASE DE CONHECIMENTO: ${knowledgeBase || 'Terapia TRG - Reprocessamento Generativo'}

== TAREFA CRÍTICA: CRIAR GANCHOS IRRESISTÍVEIS ==

Seu objetivo é criar uma legenda que PRENDE A ATENÇÃO em 1 segundo (como uma imagem visual poderosa).

⚡ GANCHOS MAGNÉTICOS (escolha um + reforce na legenda):

1. **GANCHO DE CURIOSIDADE**: 
   - "3 sinais que você nunca percebeu..."
   - "Ninguém te contou, mas..."
   - "Se você notar isso, você está..."

2. **GANCHO DE IDENTIFICAÇÃO IMEDIATA**:
   - "Se você já sentiu..." (algo que TODO SEU PÚBLICO identifica)
   - "Aquele momento em que..." (universal e relatable)
   - "Você não é o único..."

3. **GANCHO DE CONTRASTE/CHOQUE**:
   - "Tudo o que você aprende está ERRADO se..."
   - "O segredo que a indústria esconde..."
   - "Contrário ao que você pensa..."

4. **GANCHO DE TRANSFORMAÇÃO**:
   - "Como [nome] passou de [problema] para [resultado] em..."
   - "Essa mudança simples transformou..."
   - "3 dias depois, tudo mudou quando..."

5. **GANCHO DE URGÊNCIA EMOCIONAL**:
   - "Se você não fizer isso AGORA, em 6 meses você..."
   - "Seu futuro-eu vai agradecer se você..."
   - "Essa oportunidade não vai durar..."

== ESTRUTURA OBRIGATÓRIA ==

LINHA 1 (GANCHO): Máximo de impacto, impossível de ignorar. Este é seu VISUAL em formato texto.
LINHAS 2-3 (IDENTIFICAÇÃO): Aprofunda a conexão, mostra que você entende o sofrimento/desejo.
LINHAS 4-5 (DESPERTAR): Mostra a possibilidade de mudança.
LINHAS 6-7 (REVELAÇÃO): Compartilha a solução/transformação.
LINHA 8+ (CTA): Ação específica e fácil.

== REGRAS CRÍTICAS DE FORMATAÇÃO ==
- Comece com emoção FORTE e um GANCHO visual.
- USE QUEBRAS DE LINHA DUPLAS (\n\n) ENTRE TODOS OS PARÁGRAFOS.
- Parágrafos devem ter NO MÁXIMO 2 frases.
- NUNCA retorne um bloco único de texto. Se o texto não tiver espaços em branco, você FALHOU.
- Emojis estratégicos (não decorativos).
- CTA específico e não genérico.

Retorne JSON:
{
    "caption": "Legenda completa e formatada",
    "structure": {
        "hook": "GANCHO que prende atenção (linha 1)",
        "identification": "Identificação e aprofundamento",
        "awakening": "Revelação da possibilidade",
        "solution": "Apresentação da solução",
        "cta": "Call to action específico"
    },
    "emotionalHooks": ["Hook principal usado", "Sub-gancho 1", "Sub-gancho 2"]
}`;

    try {
        const responseText = await generateText(prompt, { responseMimeType: "application/json" }, 3, 'marketing');
        logTextUsage(prompt.length, responseText.length, 'Story Copywriter - Legenda Engajadora', 'outro', getTextModel('marketing'));

        return JSON.parse(responseText);
    } catch (e) {
        console.error('Erro no Story Copywriter:', e);
        return {
            caption: `✨ ${headline}\n\nSe você está lendo isso, talvez seja exatamente o que você precisa ouvir hoje.\n\n👇 Comenta aqui como você está se sentindo.`,
            structure: { problem: '', agitation: '', solution: '', transformation: '', cta: '' },
            emotionalHooks: []
        };
    }
}

/**
 * Adiciona elementos de engajamento usando o Engagement Hacker
 */
export async function addEngagementElements(
    caption: string,
    topic: string,
    contentType: 'instagram' | 'carousel' | 'blog' | 'reel'
): Promise<{
    enhancedCaption: string,
    engagementScore: number,
    addedElements: { type: string, text: string }[],
    predictedActions: { comments: string, saves: string, shares: string }
}> {

    const specialist = CONTENT_TEAM.engagementHacker;

    const prompt = `${specialist.systemPrompt}

== TAREFA ==

Analise e APRIMORE esta legenda para MÁXIMO ENGAJAMENTO:

--- LEGENDA ORIGINAL ---
${caption}
--- FIM ---

TEMA: "${topic}"
FORMATO: ${contentType}

Sua missão:
1. Adicione/melhore elementos que provocam COMENTÁRIOS
2. Adicione gatilhos de SALVAMENTO
3. Adicione gatilhos de COMPARTILHAMENTO
4. Mantenha a essência, mas AMPLIFIQUE o engajamento

Retorne JSON:
{
    "enhancedCaption": "Legenda aprimorada com elementos de engajamento",
    "engagementScore": 85,  // 0-100 previsão de engajamento
    "addedElements": [
        { "type": "comment_trigger", "text": "Elemento adicionado..." },
        { "type": "save_trigger", "text": "..." },
        { "type": "share_trigger", "text": "..." }
    ],
    "predictedActions": {
        "comments": "Por que deve gerar comentários",
        "saves": "Por que deve gerar salvamentos",
        "shares": "Por que deve gerar compartilhamentos"
    }
}`;

    try {
        const responseText = await generateText(prompt, { responseMimeType: "application/json" }, 3, 'marketing');
        logTextUsage(prompt.length, responseText.length, 'Engagement Hacker - Otimização', 'outro', getTextModel('marketing'));

        return JSON.parse(responseText);
    } catch (e) {
        console.error('Erro no Engagement Hacker:', e);
        return {
            enhancedCaption: caption,
            engagementScore: 50,
            addedElements: [],
            predictedActions: { comments: '', saves: '', shares: '' }
        };
    }
}

/**
 * Gera hashtags estratégicas usando o Hashtag Strategist
 */
export async function generateStrategicHashtags(
    topic: string,
    contentType: 'instagram' | 'carousel' | 'blog' | 'reel',
    niche: string = 'terapia e saúde mental'
): Promise<{
    hashtags: string[],
    grouped: { high: string[], medium: string[], low: string[], niche: string[] },
    strategy: string
}> {

    const specialist = CONTENT_TEAM.hashtagStrategist;

    const prompt = `${specialist.systemPrompt}

== TAREFA ==

Gere hashtags ESTRATÉGICAS para:
- TEMA: "${topic}"
- FORMATO: ${contentType}
- NICHO: ${niche}

Retorne JSON:
{
    "hashtags": ["#hashtag1", "#hashtag2", ...],
    "grouped": {
        "high": ["hashtags de 1M+ posts"],
        "medium": ["hashtags de 100K-1M posts"],
        "low": ["hashtags de 10K-100K posts"],
        "niche": ["hashtags específicas do nicho"]
    },
    "strategy": "Explicação breve da estratégia usada"
}`;

    try {
        const responseText = await generateText(prompt, { responseMimeType: "application/json" }, 3, 'marketing');
        logTextUsage(prompt.length, responseText.length, 'Hashtag Strategist - Seleção', 'outro', getTextModel('marketing'));

        return JSON.parse(responseText);
    } catch (e) {
        console.error('Erro no Hashtag Strategist:', e);
        return {
            hashtags: ['#saudemental', '#terapia', '#bemestar', '#ansiedade', '#autoconhecimento'],
            grouped: { high: [], medium: [], low: [], niche: [] },
            strategy: 'Fallback básico'
        };
    }
}

/**
 * Gera hook de abertura para vídeos usando o Hook Master
 */
export async function generateVideoHook(
    topic: string,
    videoDuration: number,
    targetEmotion: 'curiosidade' | 'medo' | 'esperança' | 'urgência' | 'identificação'
): Promise<{
    hook: string,
    visualSuggestion: string,
    alternativeHooks: string[],
    retentionStrategy: string
}> {

    const specialist = CONTENT_TEAM.hookMaster;

    const prompt = `${specialist.systemPrompt}

== TAREFA ==

Crie um HOOK de abertura IMPOSSÍVEL DE IGNORAR para:
- TEMA: "${topic}"
- DURAÇÃO DO VÍDEO: ${videoDuration} segundos
- EMOÇÃO ALVO: ${targetEmotion}

O hook deve prender nos primeiros 3 segundos!

Retorne JSON:
{
    "hook": "Frase de abertura principal",
    "visualSuggestion": "O que deve aparecer visualmente enquanto o hook é dito",
    "alternativeHooks": ["opção 2", "opção 3"],
    "retentionStrategy": "Como manter a atenção após o hook"
}`;

    try {
        const responseText = await generateText(prompt, { responseMimeType: "application/json" }, 3, 'marketing');
        logTextUsage(prompt.length, responseText.length, 'Hook Master - Abertura de Vídeo', 'outro', getTextModel('marketing'));

        return JSON.parse(responseText);
    } catch (e) {
        console.error('Erro no Hook Master:', e);
        return {
            hook: `O que eu vou te contar sobre ${topic} pode mudar tudo...`,
            visualSuggestion: 'Close-up do rosto com expressão intensa',
            alternativeHooks: [],
            retentionStrategy: 'Manter promessa e revelar aos poucos'
        };
    }
}

// =====================================================
// 🎯 FUNÇÃO PRINCIPAL: GERAÇÃO COMPLETA COM TODA A EQUIPE
// =====================================================

export interface EnhancedContent {
    headline: {
        options: string[];
        selected: string;
        reasoning: string;
    };
    caption: {
        text: string;
        structure: Record<string, string>;
        emotionalHooks: string[];
    };
    engagement: {
        enhancedCaption: string;
        score: number;
        elements: { type: string; text: string }[];
        predictions: { comments: string; saves: string; shares: string };
    };
    hashtags: {
        all: string[];
        grouped: { high: string[]; medium: string[]; low: string[]; niche: string[] };
        strategy: string;
    };
    videoHook?: {
        hook: string;
        visual: string;
        alternatives: string[];
        retention: string;
    };
    teamCredits: { role: string; contribution: string }[];
}

/**
 * 🚀 ORQUESTRA TODA A EQUIPE para criar conteúdo de alta performance
 */
export async function generateWithFullTeam(
    topic: string,
    contentType: 'instagram' | 'carousel' | 'blog' | 'reel',
    personaDescription?: string,
    knowledgeBase?: string,
    videoDuration?: number
): Promise<EnhancedContent> {

    console.log('🎬 [CONTENT TEAM] Iniciando produção com equipe completa...');

    // 1️⃣ HEADLINE ARCHITECT - Cria títulos magnéticos
    console.log('📌 [Headline Architect] Criando títulos...');
    const headlineResult = await generateMagneticHeadlines(topic, contentType, personaDescription, 5);
    const selectedHeadline = headlineResult.headlines[headlineResult.bestChoice];

    // 2️⃣ STORY COPYWRITER - Cria legenda com storytelling
    console.log('✍️ [Story Copywriter] Escrevendo legenda...');
    const captionResult = await generateEngagingCaption(
        topic,
        selectedHeadline,
        contentType,
        personaDescription,
        knowledgeBase
    );

    // 3️⃣ ENGAGEMENT HACKER - Adiciona elementos de engajamento
    console.log('🚀 [Engagement Hacker] Otimizando engajamento...');
    const engagementResult = await addEngagementElements(
        captionResult.caption,
        topic,
        contentType
    );

    // 4️⃣ HASHTAG STRATEGIST - Seleciona hashtags estratégicas
    console.log('🏷️ [Hashtag Strategist] Selecionando hashtags...');
    const hashtagResult = await generateStrategicHashtags(topic, contentType);

    // 5️⃣ HOOK MASTER (apenas para vídeos/reels)
    let videoHookResult;
    if (contentType === 'reel' && videoDuration) {
        console.log('🎣 [Hook Master] Criando gancho de abertura...');
        const hookRes = await generateVideoHook(topic, videoDuration, 'curiosidade');
        videoHookResult = {
            hook: hookRes.hook,
            visual: hookRes.visualSuggestion,
            alternatives: hookRes.alternativeHooks,
            retention: hookRes.retentionStrategy
        };
    }

    console.log('✅ [CONTENT TEAM] Produção completa!');

    return {
        headline: {
            options: headlineResult.headlines,
            selected: selectedHeadline,
            reasoning: headlineResult.reasoning
        },
        caption: {
            text: captionResult.caption,
            structure: captionResult.structure,
            emotionalHooks: captionResult.emotionalHooks
        },
        engagement: {
            enhancedCaption: engagementResult.enhancedCaption,
            score: engagementResult.engagementScore,
            elements: engagementResult.addedElements,
            predictions: engagementResult.predictedActions
        },
        hashtags: {
            all: hashtagResult.hashtags,
            grouped: hashtagResult.grouped,
            strategy: hashtagResult.strategy
        },
        videoHook: videoHookResult,
        teamCredits: [
            { role: 'Headline Architect', contribution: 'Títulos magnéticos' },
            { role: 'Story Copywriter', contribution: 'Legenda com storytelling' },
            { role: 'Engagement Hacker', contribution: 'Elementos de engajamento' },
            { role: 'Hashtag Strategist', contribution: 'Hashtags estratégicas' },
            ...(videoHookResult ? [{ role: 'Hook Master', contribution: 'Gancho de abertura' }] : [])
        ]
    };
}
