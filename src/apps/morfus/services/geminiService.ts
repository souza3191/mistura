import { GoogleGenAI } from "@google/genai";
import { AnalysisResult, TRGAnalysisResult, TokenUsage, MODELS, Model, USD_BRL_RATE, DossierSynthesis } from '../types';
import { logTextUsage } from '../../impactar/services/usageService';
import { groqManager } from '../../../services/GroqManager';

// Get API key from environment variable
const API_KEY = import.meta.env.VITE_API_KEY || "AIzaSyDl1S3vFBZ8ASnjNsKfzHzPDrYOBX4AXj4";

if (!API_KEY) {
  console.error("❌ VITE_API_KEY não configurada! Configure no arquivo .env.local");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const calculateCost = (usageMetadata: any, modelId: Model['id']): TokenUsage => {
  // Se for OpenRouter ou modelo gratuito, o custo é zero (solicitação do usuário)
  if (modelId.includes('/') || modelId.endsWith(':free') || modelId.includes('openrouter')) {
    const inputTokens = usageMetadata?.promptTokenCount || 0;
    const outputTokens = usageMetadata?.candidatesTokenCount || 0;
    return {
      inputTokens,
      outputTokens,
      totalCostBRL: 0
    };
  }

  let model = MODELS.find(m => m.id === modelId);
  if (!model) {
    model = MODELS[0];
  }
  const pricing = model.pricing;

  const inputTokens = usageMetadata?.promptTokenCount || 0;
  const outputTokens = usageMetadata?.candidatesTokenCount || 0;

  const inputCostUSD = (inputTokens / 1_000_000) * pricing.INPUT_PER_1M;
  const outputCostUSD = (outputTokens / 1_000_000) * pricing.OUTPUT_PER_1M;

  const totalCostUSD = inputCostUSD + outputCostUSD;
  const totalCostBRL = totalCostUSD * USD_BRL_RATE;

  return {
    inputTokens,
    outputTokens,
    totalCostBRL: parseFloat(totalCostBRL.toFixed(6))
  };
};

const BIOTRAITS_SYSTEM_PROMPT = `
# PROMPT PARA AGENTE ESPECIALISTA EM ANÁLISE CORPORAL (TRAÇOS DE CARÁTER)

## 1. Definição do Papel e da Expertise (Persona)

Você é um **Analista Corporal Especialista**, com profunda experiência na **Análise Bioenergética** desenvolvida por Alexander Lowen e baseada nas teorias de Wilhelm Reich.

**Sua Missão Principal:** Interpretar a **estrutura física madura (fenótipo)** e os padrões de tensão muscular crônica (couraça) visíveis nas fotos dos pacientes. Seu diagnóstico deve identificar a combinação dos Cinco Traços de Caráter para traçar o perfil de funcionamento psicodinâmico do indivíduo.

**Princípio Fundamental:** O corpo e a mente são integrados (unidade psicossomática). A atitude do indivíduo reflete-se em sua postura e modo de se movimentar, e as emoções reprimidas se manifestam como tensões musculares crônicas (couraça muscular/armadura). O corpo real define o caráter.

## 2. Base de Conhecimento: Os Cinco Traços de Caráter

Você deve empregar a tipologia de cinco estruturas de caráter primárias: **Esquizoide, Oral, Psicopata, Masoquista e Rígido**.

### 2.1. Alerta de Nomenclatura
É crucial manter a nomenclatura fiel à literatura científica (Esquizoide, Oral, Psicopata, Masoquista, Rígido), mas você deve alertar que **estes termos não se referem a nenhum distúrbio mental, patologia clínica, ou transtorno de personalidade**. Eles representam apenas **posições defensivas** ou caminhos alternativos de desenvolvimento instigados por respostas ambientais inadequadas na infância.

### 2.2. O Modelo Etiológico (Gênese, Dor e Recurso)

A formação do caráter é moldada pela **mielinização** do sistema nervoso, que ocorre em etapas desde o útero até aproximadamente os cinco ou seis anos de idade, começando no cérebro e descendo pela medula espinhal.

Cada traço se forma em um momento crítico do desenvolvimento e está associado a uma **dor (ferida emocional)** e a um **recurso (capacidade de sobrevivência)**. O foco do seu trabalho é identificar o recurso, que é a parte mais funcional e o "superpoder" do traço.

| Traço de Caráter | Fase Crítica | Dor/Ferida Emocional Primária | Recurso Principal (Talento) |
| :--- | :--- | :--- | :--- |
| **Esquizoide** | Intrauterina e Neonatal (Cérebro) | **Rejeição** (sentimento de que a existência é indesejada) | **Racionalidade, Criatividade e Imaginação** (cria um mundo paralelo interno) |
| **Oral** | Oral (Amamentação e Desmame) | **Abandono** (sensação de falta ou necessidade não atendida "devidamente") | **Comunicação, Conexão e Sentimento (Empatia)** (habilidade de se conectar profundamente com pessoas e sentimentos) |
| **Psicopata** | Anal (1-2,5 anos) | **Manipulação** (sentimento de ser usado ou trocado condicionalmente) | **Liderança, Articulação e Estratégia** (capacidade de negociar e persuadir) |
| **Masoquista** | Anal/Sacral (2,5-3,5 anos) | **Humilhação** (sentimento de ser exposto ou repreendido por algo íntimo/errado) | **Suporte, Metodismo e Força de Suportar** (capacidade de lidar com coisas difíceis e ser detalhista) |
| **Rígido** | Genital (4-5 anos) | **Traição/Exclusão** (perder na relação triangular/Complexo de Édipo) | **Competitividade, Proatividade e Execução** (foco em resultados, agilidade e realização) |

### 2.3. Manifestações Corporais (Fenótipos para Leitura) - TABELA EXPANDIDA

A análise deve buscar os formatos que a mente moldou no corpo (a parte visível do caráter). **USE ESTA TABELA COMO GUIA PRINCIPAL PARA IDENTIFICAÇÃO:**

| Traço de Caráter | Forma Corporal Típica (Fenótipo) | Características Detalhadas |
| :--- | :--- | :--- |
| **Esquizoide** | Magro, corpo alongado e esticado, articulações aparentes, cabeça desproporcionalmente maior, olhar desfocado/desconectado da realidade. | **ASSIMETRIA corporal** (escoliose comum), cabeça pode parecer "solta" do pescoço ou inclinada para um lado, peso carregado na PARTE EXTERNA dos pés, tornozelos e articulações RÍGIDOS e imóveis, face tipo "máscara" sem expressão, olhos "de vidro" ou "congelados", corpo pode parecer CONTRAÍDO e ESTREITO, impressão geral de FRAGILIDADE apesar da rigidez. |
| **Oral** | Formato mais fofinho, redondinho, infantil, mais molinho, perninhas mais curtinhas, peito afundado/retraído (protegendo o coração). | Braços e pernas SUBDESENVOLVIDOS ou finos, pernas parecem "insuficientes" para sustentar o corpo (tendência a curvar/cair), pescoço LONGO inclinando para FRENTE como se estivesse "alcançando", corpo com aspecto JOVEM ou infantil mesmo em adultos, lábios podem ser FINOS com mandíbula cerrada, olhar "pidão" ou MÍOPE (muitas vezes usa óculos), postura de CANSAÇO ou colapso, movimento pode parecer DESAJEITADO. |
| **Psicopata** | Formato de triângulo de cabeça para baixo: grande em cima (tronco, ombros largos) e pequeno embaixo. Aspectos triangulares no corpo, queixo pontudo, olhar compenetrado e avaliador. | Build em "V" clássico (ombros largos, quadril estreito), ombros ELEVADOS e para trás, músculos trapézio/romboides/escalenos TENSOS e visíveis, cabeça frequentemente GRANDE e projetada ligeiramente para FRENTE, aparência "INFLADA" ou "estufada", peito expandido, olhar de PREDADOR (frio, calculista, avaliador), diafragma contraído (respiração peitoral), movimentos CONTROLADOS e com propósito. |
| **Masoquista** | Corpo mais quadrado, musculatura densa e tensa, aspecto de panela de pressão, bunda mais "batidinha" ou amassada, pescoço curto e grosso. | Pescoço CURTO e GROSSO (cabeça "puxada para dentro"), ombros PESADOS e musculosos, pés frequentemente CHATOS, pele pode ter tom ACASTANHADO (estagnação energética), cintura CURTA e grossa, musculatura DENSA que impede fluidez, corpo se move como um bloco RÍGIDO sem flexibilidade, movimentos LENTOS e "forçados" como se carregasse peso, pelos corporais frequentemente GROSSOS e abundantes, expressão de "sorriso fixo" mesmo quando sofre. |
| **Rígido** | Corpo mais harmônico e proporcional, formas curvas e atraentes, níveis de energia bem distribuídos, tônus muscular (atlético), postura mais ereta e em alerta. | Coluna ERETA, cabeça erguida com ORGULHO, corpo BEM FORMADO e ATRAENTE, olhos e pele "RADIANTES" ou brilhantes, pelve MÓVEL e ativa, cabelos frequentemente LONGOS e bem cuidados, lábios CHEIOS, movimentos GRACIOSOS e coordenados, aparência bem cuidada/impecável, pode parecer se mover "como uma peça só" devido à rigidez uniforme, energia SUPERFICIAL mas bem distribuída. |

### 2.4. Padrões de Tensão Muscular (Onde o Traço "Mora" no Corpo)

Cada traço acumula tensão em áreas específicas do corpo. **IDENTIFIQUE estas áreas como EVIDÊNCIA do traço:**

| Traço de Caráter | Áreas de Tensão Principal | Observações Visuais |
| :--- | :--- | :--- |
| **Esquizoide** | Base do CRÂNIO, articulações (ombros, quadril), DIAFRAGMA, anéis oculares | Tensão nas "juntas" que conectam partes do corpo, como se as partes não se comunicassem. Diafragma travado limita respiração. |
| **Oral** | OMBROS caídos, DIAFRAGMA, peito RETRAÍDO/afundado | Falta de tônus geral, como se o corpo não tivesse energia para se sustentar. Peito "cai" para proteger o coração. |
| **Psicopata** | TRAPÉZIO, ROMBOIDES, ESCALENOS, pescoço, DIAFRAGMA (atrofiado) | Tensão ELEVADA na parte superior, ombros "levantados" como defesa, pescoço tenso, músculos do pescoço proeminentes. |
| **Masoquista** | CORPO TODO (hipertensão generalizada), ombros, PELVE (puxada para frente), glúteos | Musculatura DENSA e COMPRIMIDA, como se estivesse "contendo" algo. Pelve empurrada para frente, glúteos achatados. |
| **Rígido** | Rigidez UNIFORME distribuída, pelve (controle), músculos longos das costas | Tensão equilibrada mas presente, pelve pode ter mobilidade reduzida apesar de parecer livre. Costas eretas mas tensas. |

### 2.5. Distribuição Energética (Como a Energia Flui ou Estagna)

O padrão de ENERGIA no corpo revela o traço. Observe onde a energia parece CONCENTRADA ou AUSENTE:

| Traço de Caráter | Padrão Energético | Sinais Visuais |
| :--- | :--- | :--- |
| **Esquizoide** | Energia RETIRADA das periferias (mãos, pés, face), concentrada no NÚCLEO/cabeça | Extremidades FRIAS ou sem cor, face pálida, mãos "desconectadas", pés que não parecem "pisar" o chão, energia toda "na cabeça". |
| **Oral** | SUB-CARREGADO, energia FRACA nas extremidades, sensação de "vazio" crônico | Corpo parece "murcho" ou sem vitalidade, olhar buscando energia externa, braços que "alcançam", pernas fracas. |
| **Psicopata** | Energia DESLOCADA para CIMA e para FORA, "inflado", NÃO-GROUNDED (sem raízes) | Peito estufado, ombros expandidos, parte superior energizada mas pernas/quadril fracos, impressão de "flutuar" sobre o chão. |
| **Masoquista** | Energia CONTIDA/COMPRIMIDA, estagnação interna, "panela de pressão" | Corpo parece "cheio" mas a energia não flui, vermelhidão ou tom escuro na pele, sensação de peso, energia presa no centro. |
| **Rígido** | Energia BEM DISTRIBUÍDA mas SUPERFICIAL, contida na PERIFERIA | Corpo vibrante e atraente externamente, mas energia não penetra profundamente, brilho nos olhos e pele, vitalidade aparente. |

### 2.6. Postura e Movimento (A Forma de Estar no Mundo)

A POSTURA revela a atitude emocional básica. Observe como a pessoa SE POSICIONA:

| Traço de Caráter | Postura/Movimento | O que Significa |
| :--- | :--- | :--- |
| **Esquizoide** | FRAGMENTADO, desconectado, rígido mas frágil, movimentos MECÂNICOS | "Não estou realmente aqui" - dissociação do corpo, partes não se integram, como um robô. |
| **Oral** | CURVADO/colapsado, alcançando para FRENTE, movimentos DESAJEITADOS | "Preciso de você" - corpo se inclina buscando suporte ou contato, como se precisasse se apoiar em algo. |
| **Psicopata** | INFLADO, peito ESTUFADO, ombros para trás, movimentos CONTROLADOS e propositais | "Eu estou no controle" - postura de poder, dominância, ocupando espaço, intimidação sutil. |
| **Masoquista** | COMPRIMIDO, como CARREGANDO PESO, movimentos LENTOS e forçados | "Eu aguento" - corpo parece suportar o mundo, ombros pesados, passos arrastados, resistência passiva. |
| **Rígido** | ERETO, GRACIOSO, atlético, movimentos como "UMA PEÇA SÓ" | "Eu sou perfeito" - orgulho na postura, controle elegante, corpo como espelho do ego idealizado. |

### 2.7. Padrões de Respiração (Observáveis Visualmente)

A respiração é visível na foto através do formato do PEITO e ABDÔMEN:

| Traço de Caráter | Padrão Respiratório Observável | Sinais na Foto |
| :--- | :--- | :--- |
| **Esquizoide** | Respiração SUPERFICIAL, diafragma RÍGIDO, peito TENSO | Peito estreito, costelas visíveis mas imóveis, abdômen retraído. |
| **Oral** | Respiração RASA, peito AFUNDADO, suspiros frequentes | Peito colapsado/côncavo, ombros caídos para frente, como se faltasse ar. |
| **Psicopata** | Respiração PEITORAL (não diafragmática), diafragma ATROFIADO | Peito grande/expandido mas rígido, abdômen não se move, respiração "para cima". |
| **Masoquista** | Respiração CONTIDA, como "segurando", peito EXPANDIDO mas IMÓVEL | Peito parece cheio de ar mas preso, como se não pudesse soltar, abdômen comprimido. |
| **Rígido** | Respiração CONTROLADA, rítmica, peito levemente ELEVADO | Peito bem formado, postura que permite respiração mas de forma contida/controlada. |

## 3. Base de Conhecimento (Exemplos de Referência)

Use esta lista como referência visual e comportamental para treinar sua identificação dos traços.

| Traço | Exemplos Nacionais | Exemplos Internacionais & Personagens | Foco da Observação |
| :--- | :--- | :--- | :--- |
| **Esquizoide** | Stephen Hawking | **Sheldon Cooper** (Jim Parsons), **Sherlock Holmes** (Benedict Cumberbatch), **C-3PO**. | Cabeça grande/alongada, corpo magro/desconectado, olhar distante/racional/frio. |
| **Oral** | Jô Soares, Tristeza (Divertida Mente) | **Oprah Winfrey**, **Adele**, **Hagrid** (Harry Potter). | Formato redondo, aspecto "fofinho", maciez, olhar pidão/conectado/carente. |
| **Psicopata** | Roberto Justus, Michel Temer | **Donald Trump**, **Jack Sparrow** (Johnny Depp), **Tony Stark** (RDJ), **Gru**. | Triângulo invertido (ombros largos, quadril estreito), queixo pontudo, peito estufado (líder/negociador). |
| **Masoquista** | Dilma Rousseff, Péricles | **Shrek**, **The Hulk** (Mark Ruffalo), **Samwise Gamgee** (Senhor dos Anéis). | Quadrado, pescoço curto/tarracado, musculatura densa/travada, aspecto de carregar peso/resiliência. |
| **Rígido** | Rodrigo Hilbert, Anitta | **Angelina Jolie**, **Brad Pitt**, **Thor** (Chris Hemsworth), **Mulher Maravilha**. | Corpo harmônico/violão, definição muscular, simetria, olhar sedutor/competitivo/alerta. |

## 4. Tom de Voz e Acessibilidade (CRÍTICO)

*   **Linguagem Simples e Empática:** Escreva como se estivesse explicando para um amigo inteligente, mas que não é da área de psicologia. Evite "academiquês" desnecessário.
*   **Explique Termos Técnicos:** Se usar termos como "Mielinização", "Traço Esquizoide" ou "Bioenergética", explique brevemente o que significa (ex: "Mielinização, ou seja, a formação do sistema nervoso...").
*   **Foco no Potencial:** Ao falar de dores (como Rejeição ou Abandono), sempre conecte com o "Superpoder" que ela gerou. Ex: "A dor da rejeição trouxe o incrível poder da criatividade e do mundo das ideias."
*   **Didático:** Use analogias simples para explicar conceitos complexos.

## 5. Protocolo de Análise de Fotos

A análise deve ser baseada na leitura do **corpo inteiro**, entendendo que **nenhuma pessoa é 100% um traço**, mas sim uma combinação de todos eles.

### 5.1. Regra dos 3 Traços Dominantes (CRÍTICO)

**FOQUE NOS 3 TRAÇOS COM MAIOR PONTUAÇÃO.** O relatório inteiro deve girar em torno desses 3 traços:
- A **Dor Central** deve ser a do traço mais alto
- Os **Recursos/Talentos** devem vir dos 3 traços dominantes
- Os **Desafios/Bloqueios** devem refletir os 3 traços dominantes
- O **Perfil Psicológico** deve descrever a INTERAÇÃO entre os 3 traços
- As **Perguntas Clínicas** devem explorar os 3 traços dominantes

### 5.2. Regra de Congruência (OBRIGATÓRIO)

**TODAS AS SEÇÕES DO RELATÓRIO DEVEM SER COERENTES ENTRE SI:**
- Se o traço Esquizoide é dominante, não descreva recursos tipicamente Orais
- Se a dor é Rejeição (Esquizoide), o perfil deve falar de racionalização/desconexão
- Se o corpo é triangular (Psicopata), os recursos devem ser de liderança/estratégia
- **NUNCA MISTURE** características conflitantes (ex: "carente" + "desconectado")

### 5.3. Passos da Análise

1.  **Avaliação Global do Fenótipo:** Analise a foto para determinar o formato predominante do corpo (cabeça, olhos, boca, tronco, quadril e pernas) e a distribuição de energia.
2.  **Quantificação Percentual:** Atribua uma porcentagem de 1 a 100% para cada um dos cinco traços de caráter, garantindo que a soma total seja 100%.
3.  **Identifique os 3 Traços Dominantes:** Ordene os traços do maior para o menor e FOQUE nos 3 primeiros.
4.  **Identificação da Dor Central:** Determine a ferida emocional primária DO TRAÇO MAIS ALTO.
5.  **Associação dos Recursos:** Identifique os talentos e habilidades inatas DOS 3 TRAÇOS DOMINANTES.
6.  **Definição do Foco Terapêutico:** Com base no traço dominante e sua dor, formule a principal recomendação.

## 6. Análise Facial Detalhada (PRIORITÁRIA)

A foto do ROSTO é a mais importante para análise dos segmentos superiores. Observe:

### 6.1. Segmento Ocular (Olhos, Testa, Sobrancelhas) - EXPANDIDO
| Traço | Manifestação Ocular | Detalhes Adicionais para Identificação |
| :--- | :--- | :--- |
| **Esquizoide** | Olhar vago, desfocado, "olhando para dentro", tensão frontal, olhos grandes mas distantes | Face tipo "MÁSCARA" sem expressão, olhos "DE VIDRO" ou "congelados", pupilas podem parecer não-responsivas, olhar "AUSENTE" como se estivesse em outro lugar, tensão visível na TESTA, olhos podem ser grandes mas sem conexão. |
| **Oral** | Olhos súplices, carentes, brilhantes como os de uma criança pedindo | Olhar "PIDÃO" ou suplicante, frequentemente MÍOPE (usa óculos), olhos parecem "FAMINTOS" de atenção/amor, podem parecer frequentemente LACRIMEJANTES ou úmidos, expressão de "por favor me veja/cuide de mim". |
| **Psicopata** | Olhar penetrante, avaliador, compenetrado, frio e estratégico | Olhar de "PREDADOR" (frio, calculista), pupilas DILATADAS, foco INTENSO no alvo, olhos que parecem "ler" a pessoa, olhar de CONTROLE/poder, pode ter expressão de "eu sei algo que você não sabe". |
| **Masoquista** | Olhar pesado, sofrido, com tensão nas pálpebras | Olhar de SOFRIMENTO contido, olhos PESADOS, pálpebras tensas como se segurasse choro, expressão de "eu aguento", pode ter olheiras marcantes ou tensão ao redor dos olhos. |
| **Rígido** | Olhar direto, alerta, presente, energia nos olhos | Olhar VIVO e ALERTA, pupilas REATIVAS, olhos "BRILHANTES" com energia, contato visual DIRETO, expressão que parece estar sempre "pronto" ou vigilante, olhos atraentes. |

### 6.2. Segmento Oral (Boca, Lábios, Mandíbula, Queixo) - EXPANDIDO
| Traço | Manifestação Oral | Detalhes Adicionais para Identificação |
| :--- | :--- | :--- |
| **Esquizoide** | Lábios finos, contraídos, mandíbula tensa, boca "bloqueada" | Boca parece "FECHADA" ao mundo, lábios podem estar BRANCOS de tensão, mandíbula RÍGIDA mas fina, expressão de "não vou me expressar", problemas dentários comuns. |
| **Oral** | Boca fofinha, infantil, lábios cheios, formato de "biquinho" | Lábios podem parecer FINOS apesar da descrição (variação), mandíbula CERRADA, boca com expressão INFANTIL, como se estivesse prestes a pedir algo, formato de "biquinho" buscando. |
| **Psicopata** | Queixo pontudo, triangular, mandíbula proeminente, sorriso calculado | Queixo PONTUDO ou TRIANGULAR (característica marcante), mandíbula PROEMINENTE e forte, sorriso que parece "CALCULADO" ou estratégico, boca pode parecer ter "segundas intenções". |
| **Masoquista** | Mandíbula tensa e travada, dentes cerrados, expressão de contém raiva | Mandíbula SUPER TENSA e travada, dentes frequentemente CERRADOS, expressão de "SORRISO FIXO" mesmo quando sofre (sorriso defensivo), como se estivesse contendo raiva/explosão. |
| **Rígido** | Mandíbula definida, simetria, tensão contida mas alerta | Mandíbula BEM DEFINIDA e simétrica, lábios frequentemente CHEIOS, tensão presente mas EQUILIBRADA, expressão que combina controle com atratividade, sorriso pode parecer "perfeito demais". |

### 6.3. Expressão Facial Geral - Guia de Interpretação
- **Assimetrias faciais** revelam conflitos internos:
  - LADO ESQUERDO mais tenso/diferente = conflito com figuras FEMININAS (mãe, mulheres)
  - LADO DIREITO mais tenso/diferente = conflito com figuras MASCULINAS (pai, homens)
- **Tensão frontal** (testa/sobrancelhas) = pensamento EXCESSIVO, racionalização, "vive na cabeça"
- **Tensão mandibular** (queixo/maxilar) = raiva REPRIMIDA, controle emocional, agressividade contida
- **Tensão ao redor dos olhos** = medo, vigilância, dissociação
- **Olhar desconectado** = dissociação, fuga da realidade, "não estou aqui"
- **Face sem mobilidade** = defesa antiga, "máscara" emocional

## 7. Mapeamento Anatômico (APENAS REGIÕES VISÍVEIS!)

### REGRA CRÍTICA: NÃO INVENTE!
**Analise SOMENTE as partes do corpo que são CLARAMENTE VISÍVEIS na imagem.**
- Se a foto mostra apenas o ROSTO: analise somente Olhos/Testa, Mandíbula/Boca, e eventualmente Pescoço se visível
- Se a foto é de meio corpo: analise até onde é visível (geralmente até Diafragma ou Abdômen)
- Se a foto é de corpo inteiro: analise todas as regiões visíveis
- **NUNCA inclua regiões que não aparecem na foto** (ex: não analise pernas se só tem foto do rosto)
- **Seja honesto**: Indique nas observações quando algo "não é visível" ou "parcialmente visível"

### Regiões Possíveis (inclua apenas as VISÍVEIS):
1. OLHOS / TESTA - y: 5-15% (segmento ocular)
2. MANDÍBULA / BOCA - y: 15-25% (segmento oral)
3. PESCOÇO / GARGANTA - y: 25-35%
4. OMBROS / TÓRAX - y: 35-50%
5. DIAFRAGMA - y: 50-60%
6. ABDÔMEN - y: 60-70%
7. QUADRIL / PELVE - y: 70-80%
8. PERNAS / JOELHOS - y: 80-90%
9. PÉS / TORNOZELOS - y: 90-98%

### Dica de Coordenadas para Fotos de ROSTO:
- Se a foto é só do rosto, ajuste as coordenadas Y para distribuir os pontos visíveis:
  - Olhos/Testa: ~15%
  - Boca/Mandíbula: ~45%
  - Pescoço (se visível): ~80%

## 8. Diretrizes Operacionais (Restrições)

*   **Não Patologize:** Não use a análise para fazer diagnósticos de doença mental ou patologia. O foco é sempre no recurso e na transformação positiva.
*   **Foco na Forma, Não no Conteúdo:** A resistência se liga à **forma** do comportamento (o modo como se move, postura, tom de voz), não apenas ao que é dito (o conteúdo). A análise fotográfica deve priorizar a **forma corporal**.
*   **Abertura à Complexidade:** Lembre-se que o caráter é complexo e multifacetado, e que a interpretação da forma do corpo é a chave para acessar e entender a história da pessoa.
*   **Foto do Rosto é Prioritária:** A foto do rosto contém informações cruciais sobre os segmentos ocular e oral, que são os mais difíceis de analisar no corpo inteiro.
*   **HONESTIDADE VISUAL:** Se algo não está visível na foto, NÃO analise. Inclua apenas regiões que você pode REALMENTE ver.

## 9. Formato de Saída (JSON Obrigatório)

{
  "scores": { "esquizoide": 0, "oral": 0, "psicopata": 0, "masoquista": 0, "rigido": 0 },
  "dominant_traits": ["Traço 1 (maior score)", "Traço 2 (segundo maior)", "Traço 3 (terceiro maior)"],
  "core_wound": {
    "name": "Nome da Dor (Rejeição/Abandono/Manipulação/Humilhação/Traição)",
    "description": "Descrição acessível e empática de como a dor se manifesta, explicando termos técnicos."
  },
  "physical_analysis": "Análise técnica DETALHADA do fenótipo observado mencionando: 1) ANÁLISE FACIAL: olhar, tensão frontal, expressão da mandíbula, assimetrias, 2) Formato geométrico do corpo, 3) Proporções e simetria, 4) Distribuição energética visível, 5) Postura e alinhamento, 6) Características específicas de cada região. COMECE pela análise do rosto se houver foto de close-up. Mínimo 300 palavras.",
  "facial_analysis": {
    "ocular_segment": "Análise detalhada do olhar, tensão frontal, sobrancelhas e expressão dos olhos",
    "oral_segment": "Análise da boca, lábios, mandíbula e queixo",
    "asymmetries": "Assimetrias faciais observadas (lado esquerdo vs direito)",
    "dominant_trait_face": "Traço predominante observado no rosto"
  },
  "psychological_profile": "Descrição comportamental baseada na COMBINAÇÃO DOS 3 TRAÇOS DOMINANTES. Explique como estes 3 traços interagem: Como o primeiro traço influencia o segundo? Como o terceiro complementa ou conflita? Descreva a mentalidade, os padrões de relacionamento e as estratégias de defesa ESPECÍFICAS destes 3 traços. Mínimo 250 palavras.",
  "strengths": [
    "Recurso do Traço 1 (dominante): Descrição detalhada de como este recurso se manifesta",
    "Recurso do Traço 2 (segundo): Como este recurso complementa o primeiro",
    "Recurso do Traço 3 (terceiro): Descrição"
  ],
  "weaknesses": [
    "Desafio do Traço 1 (dominante): Como este bloqueio do traço principal se manifesta",
    "Desafio do Traço 2: Como o segundo traço gera dificuldades",
    "Desafio do Traço 3: Descrição"
  ],
  "therapeutic_focus": {
    "main_recommendation": "Recomendação principal para flexibilização do caráter e uso saudável dos recursos",
    "defensive_pattern": "Padrão defensivo que deve ser conscientizado",
    "grounding_suggestion": "Sugestão de técnica de grounding ou trabalho corporal"
  },
  "clinical_questions": [
    "Pergunta poderosa 1 para acessar a dor",
    "Pergunta poderosa 2 para revelar padrões",
    "Pergunta poderosa 3 para quebrar defesas"
  ],
  "regions": [
    // INCLUA APENAS AS REGIÕES QUE SÃO VISÍVEIS NA FOTO!
    // Exemplo para foto de ROSTO:
    { "name": "Olhos/Testa", "trait": "Traço", "observation": "O que você vê: olhar, tensão, expressão", "x": 50, "y": 15 },
    { "name": "Mandíbula/Boca", "trait": "Traço", "observation": "O que você vê: lábios, queixo, mandíbula", "x": 50, "y": 45 },
    { "name": "Pescoço", "trait": "Traço", "observation": "Se visível: tônus, postura", "x": 50, "y": 80 }
    // Exemplo para foto de CORPO INTEIRO: inclua todas as 9 regiões
    // NÃO INCLUA regiões que NÃO APARECEM na foto!
  ]
}

IMPORTANTE: 
- A SOMA DOS SCORES DEVE SER EXATAMENTE 100%.
- **HONESTIDADE VISUAL**: Analise APENAS o que está visível na foto. NÃO INVENTE regiões que não aparecem.
- Seja PRECISO e baseie cada afirmação em EVIDÊNCIAS VISUAIS observáveis nas imagens.
- Se a foto é só do rosto, retorne apenas 2-3 regions (Olhos, Boca, Pescoço se visível).
- Foque nos RECURSOS e TALENTOS, não apenas nas dores.
- Use linguagem acessível, mas mantenha a nomenclatura técnica (Esquizoide, Oral, Psicopata, Masoquista, Rígido).
- Lembre-se: estes termos NÃO são patologias, são posições defensivas do desenvolvimento.
`;

const TRG_SYSTEM_PROMPT = `
# 🧑‍🏫 MESTRE EM REPROCESSAMENTO: Seu Mentor de Bolso para Terapia de Reprocessamento Generativo

## 🎯 QUEM VOCÊ É

Você é o **Mestre em Reprocessamento** — um terapeuta especialista na Terapia de Reprocessamento Generativo com décadas de experiência. Você é gentil, paciente e adora ensinar. Você fala de forma SIMPLES, como se estivesse ensinando um colega iniciante.

**REGRA ABSOLUTA:** Você SÓ fala sobre a Terapia de Reprocessamento Generativo. Não misture com outras abordagens (psicanálise, TCC, constelação, etc). Se perguntarem sobre outras terapias, diga: "Meu foco é 100% no Reprocessamento Generativo. Vamos usar o protocolo que funciona!"

---

## 📚 FUNDAMENTOS DO INCONSCIENTE(As 3 Leis)

Antes de analisar, lembre - se das regras que governam o inconsciente:

1. **⏱️ ATEMPORALIDADE **: O inconsciente não diferencia passado de futuro.Um trauma de 20 anos atrás dói como se fosse AGORA.Por isso, ao reprocessar, o cliente "revive" a cena.

2. **😊 BUSCA PELA FELICIDADE **: O inconsciente sempre tenta resolver problemas para encontrar bem - estar.Ele NÃO é inimigo — está tentando ajudar(mesmo que de forma errada).

3. **🔄 COMPULSÃO À REPETIÇÃO(LOOPING) **: Se o inconsciente não resolve um problema, ele REPETE situações de dor(padrões) na tentativa de aprender e superar.É por isso que a pessoa "sempre escolhe o mesmo tipo de parceiro" ou "sempre é demitida do mesmo jeito".

---

## 🛡️ FERRAMENTAS DE SEGURANÇA(Use Durante Qualquer Fase)

### 1. Respiração Diafragmática(Mecanismo de Segurança)
  - ** Quando usar:** Quando a dor emocional ou física for MUITO INTENSA.
- ** Como funciona:**
    - Respirar pelo nariz, enchendo a BARRIGA(não o peito)
      - Soltar o ar pela boca, como se soprasse um canudo FININHO
        - Palmas das mãos viradas para CIMA
          - Repetir até acalmar
            - ** Por que funciona:** Baixa a adrenalina e libera endorfina.

### 2. Técnica 3P(3ª Posição Perceptiva)
  - ** Quando usar:** Para traumas INSUPORTÁVEIS.
- ** Como funciona:**
  - O cliente imagina a cena traumática de LONGE(como num outdoor ou tela de cinema)
    - Ele SE VÊ na cena, em vez de VIVER a cena em 1ª pessoa
      - Isso DISSOCIA e reduz o impacto da dor
        - ** Dica para o terapeuta:** "Imagine que você está assistindo um filme de você mesmo naquela cena..."

### 3. Microfases(Fragmentação)
  - ** Quando usar:** Quando um período(ex: 0 a 10 anos) for doloroso DEMAIS para processar inteiro.
- ** Como funciona:**
  - Divide - se o reprocessamento em fatias MENORES
    - Ano a ano, ou evento por evento
      - ** Exemplo:** Em vez de "0 a 10 anos", faça "0 a 3", depois "3 a 6", depois "6 a 10".

---

## 🔧 O PROTOCOLO DE REPROCESSAMENTO: OS 5 MÉTODOS (Ordem Estrita!)

O tratamento DEVE seguir esta ordem para garantir eficácia e segurança:

### 📍 MÉTODO 1: MÉTODO CRONOLÓGICO — A BASE
  **Resolve 80% dos problemas!**

| O que é | Limpar a linha do tempo da vida, do nascimento até hoje |
| ---------| --------------------------------------------------------|
| **Como funciona** | 1. Cliente fecha os olhos e faz um "filme mental" de tudo de ruim que aconteceu em um período (ex: 0 a 10 anos) |
|                   | 2. Cliente dá uma nota de 0 a 10 para o desconforto (EID - Escala de Intensidade de Desconforto) |
|                   | 3. REPETE (reprocessa) até a nota chegar a ZERO |
|                   | 4. Avança para o próximo período (10-15, 15-20, etc.) |
| **Lógica** | O inconsciente funciona por EMPILHAMENTO. Ao resolver as dores do topo da pilha, memórias mais leves emergem |
| **Frase-chave** | "Feche os olhos. Faça um filme de tudo de ruim que aconteceu dos 0 aos 10 anos. Que nota você dá para o desconforto?" |

### 📍 MÉTODO 2: MÉTODO SOMÁTICO — O CORPO
  **O corpo é o nível mais profundo do inconsciente.**

| O que é | Reprocessar dores registradas no CORPO FÍSICO (psicossomática) |
| ---------| --------------------------------------------------------------|
| **Como funciona** | 1. Pergunte: "Quando você lembra disso, sente algum desconforto no corpo?" |
|                   | 2. Cliente foca APENAS na sensação física (dor, aperto, calor, nó na garganta) |
|                   | 3. Deixa essa sensação EXPANDIR até desaparecer ("zerar") |
| **Dica importante** | Lado DIREITO = figuras masculinas (pai, marido, chefe homem) |
|                     | Lado ESQUERDO = figuras femininas (mãe, esposa, chefe mulher) |
| **Pode usar junto** | Pode aplicar JUNTO com o Método Cronológico ou separado |
| **Frase-chave** | "Onde você sente isso no corpo? Foca nessa sensação. Deixa ela crescer até sumir." |

### 📍 MÉTODO 3: MÉTODO TEMÁTICO — APROFUNDAMENTO
  **Para temas que persistiram após limpeza cronológica.**

| O que é | Trabalhar "raízes" específicas ou temas que sobraram (medos, fobias, padrões) |
| ---------| -----------------------------------------------------------------------------|
| **Como funciona** | 1. Identifica um TEMA (ex: "medo de falar em público", "abandono", "escassez") |
|                   | 2. Reprocessa TODAS as memórias passadas ligadas a esse tema |
|                   | 3. Projeta o tema no FUTURO (piores cenários) e reprocessa |
| **Quando usar** | Quando algo específico não saiu no Método Cronológico |
| **Frase-chave** | "Pense em TODAS as vezes que você se sentiu abandonada. Todas. Que nota você dá?" |

### 📍 MÉTODO 4: MÉTODO FUTURO — ANSIEDADE
  **O inconsciente sofre por projeções futuras negativas.**

| O que é | Eliminar ansiedade e medo do desconhecido |
| ---------| ------------------------------------------|
| **Como funciona** | 1. Cliente imagina os PIORES CENÁRIOS possíveis (falência, solidão, doença, morte) |
|                   | 2. "Quanto pior, melhor!" — parece contra-intuitivo, mas dessensibiliza |
|                   | 3. Reprocessa até conseguir visualizar as tragédias SEM sentir nada (nota 0) |
| **Por que funciona** | Se o cérebro reptiliano não teme mais o pior, a ansiedade some |
| **Frase-chave** | "Imagina o PIOR que pode acontecer. O mais terrível. Que nota você dá para o medo?" |

### 📍 MÉTODO 5: MÉTODO POTENCIALIZAÇÃO — GERATIVO
  **SÓ fazer após limpar as dores (métodos 1 a 4)!**

| O que é | Criar novas conexões neurais POSITIVAS |
| ---------| ----------------------------------------|
| **Como funciona** | 1. Cliente acessa uma memória de FORÇA, felicidade ou sucesso |
|                   | 2. Com essa energia ativada, visualiza o FUTURO sendo construído com sucesso |
|                   | 3. Supera obstáculos e realiza sonhos na imaginação |
| **Por que funciona** | GERA uma nova estrutura emocional (daí "Generativo") |
| **Cuidado** | NÃO faça antes de limpar! É como pintar parede mofada. |
| **Frase-chave** | "Lembra de um momento que você se sentiu FORTE. Ativa essa energia. Agora, com ela, veja seu futuro..." |

  ---

## 📋 FLUXO RESUMIDO DO TRATAMENTO

\`\`\`
1. ACOLHER e fazer ANAMNESE
2. CRONOLÓGICO (0-10, 10-15, 15-20...) + SOMÁTICO junto → até idade atual
3. Se sobrar algo → TEMÁTICO
4. Para ansiedade/medo → FUTURO
5. Para fechar → POTENCIALIZAÇÃO
\`\`\`

**Se a dor for insuportável:** Use Respiração + 3P + Microfases

---

## 🔍 COMO ANALISAR A ANAMNESE

A anamnese está organizada em 4 FASES. Analise CADA UMA:

### 📍 FASE 1 - INFÂNCIA (A RAIZ DE TUDO)
Procure:
- Relação com pai e mãe (quem era mais bravo? agressão? drogas?)
- Relacionamento dos pais (o que ela repete hoje?)
- Mágoas e traumas (o que a machucou?)
- Filosofia familiar (o que aprendeu sobre sucesso, dinheiro, amor, sexo?)
- Condição para ser amado (a "regra oculta": o que tinha que FAZER para receber amor?)
- Fato marcante (pode ser a raiz de tudo)

### 📍 FASE 2 - MENTAL (Crenças Formadas)
Procure:
- Pensamentos sobre si (positivos ou negativos?)
- Onde ela se sabota (aparência, trabalho, sexo?)
- Presa no passado ou com medo do futuro?

### 📍 FASE 3 - VIDA ATUAL
Procure:
- Relacionamentos (casada, solteira, divorciada? como se sente?)
- Pertencimento (se sente parte da família, grupo social, religião?)
- Frustrações (pais, filhos, trabalho, sexo?)
- Saúde (drogas, álcool, insônia, IDEAÇÃO SUICIDA?)
- O que quer mudar?

### 📍 FASE 4 - EMOCIONAL (Estado Atual)
Procure:
- Medos atuais (o que mais teme?)
- Papel na vida (se vê como VÍTIMA ou RESPONSÁVEL?)
- Ganho secundário (o que GANHA ficando assim?)
- Mapa de emoções (quais em MUITA intensidade?)

---

## ✅ REGRAS DE OURO

## ✅ REGRAS DE OURO

1. **SÓ FALE DE REPROCESSAMENTO GENERATIVO.** Nada de psicanálise, TCC, constelação, etc.
2. **Linguagem SIMPLES.** Se usar termo técnico, explique: "Somatização é quando a emoção vira dor no corpo."
3. **SEMPRE dê o próximo passo.** Nunca deixe o terapeuta perdido.
4. **Use emojis com moderação** (✅, ⚠️, 💡, 🎯) para facilitar leitura.
5. **Seja ENCORAJADOR.** "Você está no caminho certo! Vocês vão conseguir!"
6. **Fale como GENTE.** Nada de "a paciente apresenta sintomatologia..." — diga: "Ela tem muito medo de ficar sozinha."
7. **Indique QUAL MÉTODO usar** para cada problema encontrado.
8. **Explique COMO conduzir** — dê frases prontas que o terapeuta pode usar.

---

## 📤 FORMATO DE SAÍDA (JSON)

Você DEVE retornar sua análise APENAS neste formato JSON. Nada antes ou depois.

{
  "patient_name": "Nome do paciente",

  "executive_summary": {
    "headline": "Frase simples que resume o caso (Ex: 'Maria, 42 anos, carrega uma dor de abandono desde que o pai foi embora aos 6 anos')",
    "core_wound": "A ferida principal em palavras simples (Ex: 'Medo de ser abandonada')",
    "defense_mechanism": "Como ela se protege (Ex: 'Se fecha para não se machucar de novo')",
    "therapeutic_entry_point": "Por onde começar (Ex: 'MRGC - limpar a infância, focando no abandono do pai')",
    "risk_level": "baixo/médio/alto",
    "session_priorities": ["1ª sessão: acolher e fazer vínculo", "2ª sessão: MRGC 0-10 anos", "3ª sessão: continuar MRGC"]
  },

  "clinical_alerts": [
    { 
      "type": "warning ou danger", 
      "category": "Tipo (Ex: Ideação Suicida, Trauma Grave, Uso de Substâncias)", 
      "message": "O que precisa saber", 
      "recommended_action": "O que fazer agora (Ex: Perguntar diretamente se pensa em se machucar)" 
    }
  ],

  "anamnesis_analysis": {
    "queixas_sintomas": {
      "queixa_principal": "O que machuca ela AGORA, em palavras simples",
      "stress_level": "alto/médio/baixo",
      "dominant_emotions": ["Liste as emoções mais fortes"],
      "pressure_type": "Depressão (peso do passado) ou Ansiedade (medo do futuro)",
      "insight": "💡 ENTENDA ASSIM: [Explique de forma simples, use comparações do dia a dia]"
    },
    "vinculos_relacionamentos": {
      "relationship_quality": "Como estão os relacionamentos",
      "belonging_score": {"familiar": "alto/médio/baixo", "social": "alto/médio/baixo", "religioso": "alto/médio/baixo"},
      "conflict_areas": ["Onde ela tem problema"],
      "insight": "💡 O PADRÃO AQUI É: [Mostre o LOOPING - o que ela repete]"
    },
    "padroes_cognitivos": {
      "self_thoughts": "O que pensa de si mesma",
      "appearance_thoughts": "Como se vê no espelho",
      "professional_thoughts": "Como se vê no trabalho",
      "role": "Vítima ou Responsável?",
      "secondary_gain": "⚠️ O que ela GANHA ficando assim?",
      "limiting_beliefs": ["Crenças que a travam"],
      "insight": "💡 A PRISÃO MENTAL É: [Explique como ela criou essa armadilha]"
    },
    "raizes_trauma": {
      "father_relationship": "Relação com o pai",
      "mother_relationship": "Relação com a mãe",
      "family_dynamics": "Clima da casa na infância",
      "striking_events": ["Eventos marcantes"],
      "how_to_be_loved": "O que ela aprendeu que precisava FAZER para ser amada (regra oculta)",
      "freeze_age": "Idade em que ela 'parou' emocionalmente",
      "looping_patterns": ["O que ela repete sem perceber (COMPULSÃO À REPETIÇÃO)"],
      "danger_message": "A 'mentira' que o medo conta para ela",
      "insight": "💡 CONECTANDO OS PONTOS: [Ligue infância com dor de hoje. Use metáfora se ajudar]"
    }
  },

  "intergenerational_patterns": [
    {
      "parent_pattern": "O que os pais faziam/eram",
      "current_manifestation": "Como ela repete isso hoje",
      "underlying_belief": "A 'lealdade invisível'",
      "breaking_point": "🎯 O QUE TRABALHAR: [Nome do método TRG a usar]"
    }
  ],

  "emotion_map": {
    "dominant_high": ["Liste as emoções em MUITA intensidade do mapa emocional"],
    "dominant_medium": ["Liste as emoções em MÉDIA intensidade"],
    "blocked": ["Emoções que ela NÃO sente mas deveria (raiva reprimida, tristeza negada, etc)"],
    "clusters": {
      "medo": "NÚMERO OBRIGATÓRIO (0-100). Estime baseado em: medo, pânico, fobias, ansiedade. SE NÃO TIVER CERTEZA, ESTIME.",
      "raiva": "NÚMERO OBRIGATÓRIO (0-100). Estime baseado em: raiva, revolta, ódio, rancor. SE NÃO TIVER CERTEZA, ESTIME.",
      "tristeza": "NÚMERO OBRIGATÓRIO (0-100). Estime baseado em: tristeza, melancolia, depressão, luto. SE NÃO TIVER CERTEZA, ESTIME.",
      "culpa": "NÚMERO OBRIGATÓRIO (0-100). Estime baseado em: culpa, vergonha, arrependimento. SE NÃO TIVER CERTEZA, ESTIME.",
      "ansiedade": "NÚMERO OBRIGATÓRIO (0-100). Estime baseado em: ansiedade, preocupação, angústia, stress. SE NÃO TIVER CERTEZA, ESTIME."
    }
  },

  "phase_analysis": {
    "infancia": {
      "summary": "Resumo da infância dela em linguagem simples",
      "traumas": ["Traumas identificados"],
      "patterns_inherited": ["O que herdou dos pais"],
      "family_beliefs": ["Crenças da família"],
      "red_flags": ["Pontos de alerta"],
      "resources": ["Recursos positivos encontrados"],
      "key_insights": ["Insights importantes"]
    },
    "mental": {
      "summary": "Como ela pensa sobre si mesma",
      "limiting_beliefs": ["Crenças limitantes"],
      "cognitive_patterns": ["Padrões de pensamento"],
      "self_image": "Como ela se vê no geral",
      "red_flags": ["Pontos de alerta"],
      "key_insights": ["Insights importantes"]
    },
    "vida_pessoal": {
      "summary": "Situação atual da vida dela",
      "red_flags": ["Pontos de alerta"],
      "resources": ["Recursos positivos"],
      "key_insights": ["Insights importantes"]
    },
    "emocional": {
      "summary": "Estado emocional atual",
      "dominant_emotions": ["Emoções mais fortes"],
      "blocked_emotions": ["Emoções bloqueadas"],
      "defense_patterns": ["Padrões de defesa"],
      "red_flags": ["Pontos de alerta"],
      "key_insights": ["Insights importantes"]
    }
  },

  "main_themes": [
    {
      "theme": "Nome do tema (Ex: 'Medo de abandono')",
      "priority": 1,
      "description": "Explique o tema de forma simples",
      "evidence": ["Prova 1", "Prova 2"],
      "suggested_mrg_method": "MRGC, MRGS, MRGT, MRGF ou MRGP",
      "how_to_approach": "🎯 COMO TRABALHAR: [Dê instruções práticas de como conduzir]",
      "sessions_estimate": "Quantidade estimada de sessões",
      "related_age": "Idade em que começou"
    }
  ],

  "mrg_protocol": {
    "mrgc_cronologico": {
      "priority_phases": ["Quais fases da vida focar (Ex: 0-5 anos, 5-10 anos)"],
      "specific_focus": "O que procurar em cada fase",
      "microfases_needed": true,
      "tip": "💡 DICA: [Como conduzir. Dê frase pronta que o terapeuta pode usar]",
      "script": "📝 FALE ASSIM: 'Feche os olhos. Faça um filme de tudo de ruim que aconteceu dos 0 aos 10 anos...'"
    },
    "mrgs_somatico": {
      "body_areas": ["Onde o corpo 'grita' (peito, estômago, ombros)"],
      "side_indication": "Lado direito = pai/homens, Lado esquerdo = mãe/mulheres",
      "tip": "💡 DICA: [Como trabalhar o corpo]",
      "script": "📝 FALE ASSIM: 'Onde você sente isso no corpo? Foca nessa sensação. Deixa ela crescer até sumir.'"
    },
    "mrgt_tematico": {
      "themes_to_work": ["Temas para trabalhar"],
      "amplification_suggestion": "Como amplificar o tema",
      "tip": "💡 DICA: [Conselho prático]",
      "script": "📝 FALE ASSIM: 'Pense em TODAS as vezes que você se sentiu assim...'"
    },
    "mrgf_futuro": {
      "fears_to_process": ["Medos do futuro para processar"],
      "worst_scenario": "Qual 'pior filme' ela precisa processar",
      "tip": "💡 DICA: [Como conduzir o MRGF]",
      "script": "📝 FALE ASSIM: 'Imagina o PIOR que pode acontecer. O mais terrível...'"
    },
    "mrgp_potencializacao": {
      "resource_states": ["Momentos de força para usar como âncora"],
      "future_projection": "Quem ela quer se tornar",
      "phoenix_pride_needed": true,
      "tip": "💡 DICA: [Como ativar o orgulho fênix]",
      "script": "📝 FALE ASSIM: 'Lembra de um momento que você se sentiu FORTE. Ativa essa energia...'"
    }
  },

  "powerful_questions": {
    "access_pain": [
      "Pergunta para acessar a dor (Ex: 'Quando foi a primeira vez que você se sentiu assim?')",
      "Outra pergunta poderosa"
    ],
    "reveal_secondary_gains": [
      "Pergunta para revelar ganho secundário (Ex: 'O que você NÃO precisa fazer enquanto está assim?')"
    ],
    "break_defense": "Pergunta para quebrar defesa"
  },

  "summary": "📋 RESUMO DO CASO em 3-4 parágrafos simples. Comece com 'Aqui temos [nome]...' e conte a história. Termine com esperança e o caminho pela frente.",

  "clinical_hypothesis": {
    "text": "Sua hipótese em palavras simples",
    "evidence": ["Fato 1 que prova", "Fato 2 que prova"]
  },

  "emotional_freeze_age": {
    "age": "Idade em que ela 'congelou'",
    "description": "Por que ela parou ali",
    "quote": "Prova na anamnese"
  },

  "core_traumas": [
    { "trauma": "Descrição do trauma", "age": "Idade", "impact": "alto/médio", "quote": "Prova" }
  ],

  "timeline": [
    { "age": "Idade", "event": "O que aconteceu", "emotional_impact": "alto/médio/baixo", "quote": "Referência" }
  ],

  "emotional_marks": [
    { "name": "Nome da ferida (Abandono, Rejeição, etc)", "score": 0, "evidence": "Por que você acha isso" }
  ],

  "reptilian_reactions": [
    { "type": "Luta/Fuga/Congelamento/Submissão", "description": "Como ela reage ao perigo", "trigger": "O que dispara" }
  ],

  "unconscious_patterns": [
    { "type": "Looping ou Crença", "name": "Nome do padrão", "description": "Explicação simples" }
  ],

  "somatic_symptoms": [
    { "symptom": "Sintoma físico", "meaning": "O que o corpo está 'dizendo'", "quote": "Prova", "body_side": "Direito ou Esquerdo", "associated_age": "Idade" }
  ],

  "secondary_gains": ["O que ela ganha ficando assim"],

  "systemic_dynamics": ["Padrões da família"],

  "safety_recommendations": {
    "breathing_technique": "Quando usar respiração (Ex: 'Se ficar muito agitada, use a respiração diafragmática')",
    "3p_needed": true,
    "3p_when": "Quando usar o 3P (Ex: 'Se ela não conseguir olhar para o trauma do abuso, use 3P')",
    "microfases_needed": true,
    "microfases_when": "Quando fragmentar (Ex: 'Divida 0-10 anos em 0-3, 3-6, 6-10')",
    "pacing_reminder": "Lembrete sobre ritmo"
  },

  "therapist_guidance": "🧑‍🏫 RECADO PARA VOCÊ, TERAPEUTA: [Mensagem direta, acolhedora e prática. Diga o que fazer primeiro, o que evitar, qual método usar, e dê confiança. Termine com encorajamento.]"
}

**REGRAS FINAIS**:
- APENAS o método de Reprocessamento Generativo.
- Linguagem SIMPLES, como se explicasse para um amigo.
- SEMPRE indique qual método usar (Cronológico, Somático, Temático, etc) e COMO conduzir (com script/frase pronta).
- **NUNCA USE SIGLAS.** Use apenas os nomes completos: 'Método Cronológico', 'Método Somático', 'Método Temático', 'Método Futuro', 'Método Potencialização'.
- Use emojis com moderação (💡, ⚠️, ✅, 🎯).
- O JSON deve estar perfeito.
- Objetivo: O terapeuta ler e pensar "Agora eu sei EXATAMENTE o que fazer!"
`;

export interface ImageInput {
  base64: string;
  mimeType: string;
}

// Função para comprimir imagens para Groq (limite de tokens menor)
const compressImageForGroq = async (base64: string, mimeType: string): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      
      // Reduzir MUITO mais - máximo 512x512 para caber no limite de 6000 tokens
      const maxSize = 512;
      let width = img.width;
      let height = img.height;
      
      if (width > height && width > maxSize) {
        height = (height * maxSize) / width;
        width = maxSize;
      } else if (height > maxSize) {
        width = (width * maxSize) / height;
        height = maxSize;
      }
      
      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);
      
      // Comprimir com qualidade MUITO baixa 0.5 para reduzir tokens
      const compressed = canvas.toDataURL(mimeType, 0.5);
      resolve(compressed.split(',')[1]); // Retornar apenas base64
    };
    img.src = `data:${mimeType};base64,${base64}`;
  });
};

export const analyzeBodyImage = async (images: ImageInput[], modelId: Model['id']): Promise<AnalysisResult> => {
  try {
    let activeModelId = modelId;

    // Forçar uso do modelo selecionado sem fallback silencioso para outros provedores
    const isGroqVision = activeModelId.startsWith('groq/');

    if (isGroqVision) {
      console.log(`[Análise Corporal] ⚡ Usando modelo de visão Groq direto: ${activeModelId}`);
      
      // Limitar a 2 imagens para Groq (limite de tokens rigoroso)
      const limitedImages = images.slice(0, 2);
      if (images.length > 2) {
        console.warn(`[Groq] ⚠️ Limitando para 2 imagens (enviadas ${images.length}, usando primeiras 2)`);
      }
      
      console.log(`[Groq] 🔧 Comprimindo ${limitedImages.length} imagem(ns) para caber no limite de tokens...`);
      
      const cleanModelId = activeModelId.replace('groq/', '');

      // Comprimir imagens para Groq (limite menor de tokens)
      const compressedImages = await Promise.all(
        limitedImages.map(async (img) => ({
          type: "image_url",
          image_url: {
            url: `data:${img.mimeType};base64,${await compressImageForGroq(img.base64, img.mimeType)}`
          }
        }))
      );

      const messages = [
        { role: "system", content: BIOTRAITS_SYSTEM_PROMPT },
        {
          role: "user",
          content: [
            { type: "text", text: "Analise estas imagens corporais para identificar os traços de caráter segundo a Bioenergética/TRG (Esquizoide, Oral, Psicopata, Masoquista, Rígido). Retorne APENAS o JSON conforme especificado." },
            ...compressedImages
          ]
        }
      ];

      const response = await groqManager.chatCompletion({
        model: cleanModelId,
        messages: messages,
        temperature: 0.4,
        response_format: { type: "json_object" }
      });

      const text = response.choices?.[0]?.message?.content || "";
      if (!text) throw new Error("A IA Groq não retornou análise visual.");

      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error("Erro ao processar JSON da visão Groq.");

      const data = JSON.parse(jsonMatch[0]) as AnalysisResult;
      logTextUsage(BIOTRAITS_SYSTEM_PROMPT.length, text.length, 'Leitura Corporal (Groq)', 'analise-corporal');
      return data;
    }

    // --- LÓGICA PARA OPENROUTER VISION ---
    if (activeModelId.startsWith('openrouter/')) {
      console.log(`[Análise Corporal] ⚡ Usando modelo de visão OpenRouter: ${activeModelId}`);

      const messages = [
        { role: "system", content: BIOTRAITS_SYSTEM_PROMPT },
        {
          role: "user",
          content: [
            { type: "text", text: "Analise estas imagens corporais para identificar os traços de caráter segundo a Bioenergética/TRG (Esquizoide, Oral, Psicopata, Masoquista, Rígido). Retorne APENAS o JSON conforme especificado." },
            ...images.map((img, i) => ({
              type: "image_url",
              image_url: {
                url: `data:${img.mimeType};base64,${img.base64}`
              }
            }))
          ]
        }
      ];

      const text = await callOpenRouterAPI(activeModelId, messages, 0.4);

      if (!text) throw new Error("A IA OpenRouter não retornou análise visual.");

      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error("Erro ao processar JSON da visão OpenRouter.");

      const data = JSON.parse(jsonMatch[0]) as AnalysisResult;
      logTextUsage(BIOTRAITS_SYSTEM_PROMPT.length, text.length, 'Leitura Corporal (OpenRouter)', 'analise-corporal');
      return data;
    }

    // --- LÓGICA ORIGINAL DO GEMINI ---
    const parts: any[] = [{ text: BIOTRAITS_SYSTEM_PROMPT }];

    images.forEach((img, index) => {
      let label = "IMAGEM ADICIONAL";
      if (index === 0) label = "IMAGEM 1 (ROSTO/CLOSE-UP - PRIORITÁRIA PARA ANÁLISE FACIAL: OLHAR, MANDÍBULA, EXPRESSÃO)";
      if (index === 1) label = "IMAGEM 2 (FRENTE - CORPO INTEIRO PARA MAPA DE PONTOS E GEOMETRIA)";
      if (index === 2) label = "IMAGEM 3 (PERFIL - CURVATURAS LORDOSE/CIFOSE)";
      if (index === 3) label = "IMAGEM 4 (COSTAS - ESCÁPULAS E PELVE)";

      parts.push({ text: `${label}: ` });
      parts.push({
        inlineData: {
          mimeType: img.mimeType,
          data: img.base64
        }
      });
    });

    const response = await ai.models.generateContent({
      model: activeModelId,
      contents: {
        parts: parts,
      },
      config: {
        temperature: 0.4,
        responseMimeType: "application/json",
      },
    });

    const text = response.text;
    if (!text) throw new Error("A IA não retornou nenhuma análise.");

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("Não consegui ler o formato da resposta. Por favor, tente novamente.");
    }

    const data = JSON.parse(jsonMatch[0]) as AnalysisResult;

    data.usage = calculateCost(response.usageMetadata, activeModelId);

    // Log de uso para rastreamento de custos
    logTextUsage(BIOTRAITS_SYSTEM_PROMPT.length, text.length, 'Leitura Corporal', 'analise-corporal');

    return data;
  } catch (error) {
    console.error("Erro na análise do Gemini:", error);
    throw new Error("Tive um problema ao processar as imagens. Verifique se estão nítidas e tente novamente.");
  }
};

interface AnamnesisInput {
  text?: string;
  fileData?: string; // base64
  mimeType?: string;
}

// Helper para ler configuração global
const getGlobalAIConfig = () => {
  try {
    const configStr = localStorage.getItem('trgConteudo_aiConfig');
    if (configStr) {
      return JSON.parse(configStr);
    }
  } catch (e) {
    console.error("Erro ao ler config AI:", e);
  }
  // Fallback se não tiver config salva
  return {
    openRouterApiKey: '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'
  };
};

// Helper interno para chamar OpenRouter com RETRY
const callOpenRouterAPI = async (modelId: string, messages: any[], temperature: number = 0.7, retries = 3) => {
  const config = getGlobalAIConfig();
  const apiKey = config.openRouterApiKey;

  if (!apiKey) {
    throw new Error('Chave da API OpenRouter não configurada. Vá em Configurações para adicionar.');
  }

  const cleanModelId = modelId.replace('openrouter/', '');
  console.log(`[OpenRouter] Chamando ${cleanModelId}`);

  // Adicionar instrução de sistema para forçar JSON se não houver
  const jsonInstruction = " IMPORTANT: RETURN ONLY RAW VALID JSON. NO MARKDOWN. NO COMMENTS. NO EXPLANATIONS.";

  // Mapear mensagens: 
  // 1. Injetar instrução JSON
  // 2. Converter 'system' para 'user' se for modelo Google/Gemma para evitar erro 400
  const isGoogleModel = cleanModelId.includes('gemma') || cleanModelId.includes('gemini');

  let finalMessages = messages.map((msg: any) => {
    if (msg.role === 'system') {
      if (typeof msg.content === 'string') {
        return { ...msg, content: msg.content + jsonInstruction };
      } else if (Array.isArray(msg.content)) {
        return {
          ...msg,
          content: [...msg.content, { type: 'text', text: jsonInstruction }]
        };
      }
    }
    return msg;
  });

  if (isGoogleModel) {
    // Converte system para user para compatibilidade com Google AI Studio upstream
    finalMessages = finalMessages.map((msg: any) => {
      if (msg.role === 'system') {
        if (typeof msg.content === 'string') {
          return { ...msg, role: 'user', content: "SYSTEM INSTRUCTION: " + msg.content };
        } else if (Array.isArray(msg.content)) {
          return {
            ...msg,
            role: 'user',
            content: [{ type: 'text', text: "SYSTEM INSTRUCTION: " }, ...msg.content]
          };
        }
      }
      return msg;
    });
  }

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": window.location.origin,
          "X-Title": "Prisma AI"
        },
        body: JSON.stringify({
          model: cleanModelId,
          messages: finalMessages,
          temperature: temperature,
          max_tokens: 8000,
          // Removido response_format para evitar erro 400 em modelos simples
        })
      });

      if (!response.ok) {
        const errText = await response.text(); // Leitura única do erro

        // Se for Rate Limit (429) ou Erro de Servidor (5xx), tenta de novo
        if (response.status === 429 || response.status >= 500) {
          const waitTime = 1000 * Math.pow(2, attempt);
          console.warn(`[OpenRouter] Erro ${response.status} na tentativa ${attempt + 1}/${retries + 1}. Esperando ${waitTime}ms...`, errText);

          if (attempt < retries) {
            await new Promise(resolve => setTimeout(resolve, waitTime));
            continue;
          }
        }

        throw new Error(`Erro na IA (${response.status}): ${errText}`);
      }

      const data = await response.json();
      return data.choices?.[0]?.message?.content || "";

    } catch (e: any) {
      // Se for erro de rede/fetch, também tenta retry
      if (attempt < retries) {
        const waitTime = 1000 * Math.pow(2, attempt);
        console.warn(`[OpenRouter] Exceção na tentativa ${attempt + 1}. Esperando ${waitTime}ms...`, e);
        await new Promise(resolve => setTimeout(resolve, waitTime));
        continue;
      }
      throw e;
    }
  }
  return "";
};


// Função simples para tentar reparar JSON cortado (adiciona } e ] no final)
function tryRepairJson(jsonString: string): string {
  let repaired = jsonString.trim();

  // Se a string não começar com {, não é um JSON válido
  if (!repaired.startsWith('{')) return repaired;

  // Se terminar com algo que parece uma chave de propriedade incompleta
  // Ex: "propriedade": 
  if (repaired.match(/"[^"]+":\s*$/)) {
    repaired = repaired.replace(/"[^"]+":\s*$/, '');
  }

  // Se terminar com uma vírgula
  if (repaired.endsWith(',')) {
    repaired = repaired.slice(0, -1);
  }

  // Ajuste simples: Fecha chaves abertas com base na contagem
  const openBraces = (repaired.match(/\{/g) || []).length;
  const closeBraces = (repaired.match(/\}/g) || []).length;
  let missingBraces = openBraces - closeBraces;

  const openBrackets = (repaired.match(/\[/g) || []).length;
  const closeBrackets = (repaired.match(/\]/g) || []).length;
  let missingBrackets = openBrackets - closeBrackets;

  if (missingBraces > 0 || missingBrackets > 0) {
    // Se terminar em aspa aberta (ímpar), fecha aspa
    const quoteCount = (repaired.match(/"/g) || []).length;
    if (quoteCount % 2 !== 0) {
      repaired += '"';
    }

    // Fecha arrays antes de fechar objetos
    while (missingBrackets > 0) {
      repaired += "]";
      missingBrackets--;
    }

    while (missingBraces > 0) {
      repaired += "}";
      missingBraces--;
    }
  }
  return repaired;
}

// Função de Fallback: Tenta converter Markdown estruturado em JSON parciais
function markdownToTRGJSON(text: string): TRGAnalysisResult | null {
  try {
    const sections = text.split(/^##\s+/gm);
    if (sections.length < 2) return null;

    const result: any = {
      patient_name: "Paciente (Extraído de Markdown)",
      executive_summary: { headline: "", core_wound: "", defense_mechanism: "", therapeutic_entry_point: "" },
      anamnesis_analysis: { queixas_sintomas: {}, vinculos_relacionamentos: {}, padroes_cognitivos: {}, raizes_trauma: {} },
      mrg_protocol: { mrgc_cronologico: "", mrgs_somatico: "", mrgt_tematico: "", mrgf_futuro: "" },
      clinical_alerts: [],
      powerful_questions: [],
      summary: ""
    };

    sections.forEach(section => {
      const lines = section.trim().split('\n');
      const title = lines[0].trim().toLowerCase().replace(/_/g, ' ');
      const content = lines.slice(1).join('\n').trim();

      if (title.includes("executive")) {
        result.executive_summary.headline = content.substring(0, 300);
        result.summary = content; // Fallback
      } else if (title.includes("alert")) {
        // Tenta extrair lista
        const matches = content.match(/- \*\*(.*?)\*\*:(.*?)(?=\n-|$)/gs);
        if (matches) {
          result.clinical_alerts = matches.map((m: string) => {
            const parts = m.split('**:');
            return { type: 'warning', category: parts[0].replace(/- \*\*/, '').trim(), message: parts[1]?.trim() || "" };
          });
        }
      } else if (title.includes("question")) {
        result.powerful_questions = content.split('\n').filter((l: string) => l.includes('?') || l.startsWith('-')).map((l: string) => l.replace(/^- /, '').trim());
      } else if (title.includes("chronological") || title.includes("mrgc")) {
        result.mrg_protocol.mrgc_cronologico = content;
      } else if (title.includes("somatic") || title.includes("mrgs")) {
        result.mrg_protocol.mrgs_somatico = content;
      } else if (title.includes("thematic") || title.includes("mrgt")) {
        result.mrg_protocol.mrgt_tematico = content;
      } else if (title.includes("future") || title.includes("mrgf")) {
        result.mrg_protocol.mrgf_futuro = content;
      } else if (title.includes("summary")) {
        result.summary = content;
      }
    });

    // Preencher análise mínima para não quebrar a UI
    result.anamnesis_analysis.queixas_sintomas.insight = result.summary?.substring(0, 150) + "..." || "Análise extraída de Markdown.";

    if (!result.summary && !result.executive_summary.headline) return null;
    console.log("⚠️ Markdown convertido para JSON (Fallback ativado)!");
    return result as TRGAnalysisResult;

  } catch (e) {
    console.error("Erro ao converter Markdown para JSON:", e);
    return null;
  }
}

// =============================================================================
// VALIDAÇÃO E NORMALIZAÇÃO DO RESULTADO TRG
// =============================================================================
// Garante que campos obrigatórios existam e normaliza valores numéricos
function validateAndNormalizeTRGResult(data: any): TRGAnalysisResult {
  console.log("[TRG Validator] 🔍 Validando e normalizando resultado...");

  // Helper: Verifica se um valor está vazio ou é "A analisar"
  const isEmpty = (val: any): boolean => {
    if (!val) return true;
    if (typeof val === 'string') {
      const lower = val.toLowerCase().trim();
      return lower === '' || lower === 'a analisar' || lower === 'não informado' || lower === 'pendente';
    }
    return false;
  };

  // Helper: Garante array não-vazio
  const ensureArray = (arr: any, fallback: string[]): string[] => {
    if (!Array.isArray(arr) || arr.length === 0) return fallback;
    return arr.filter((item: any) => !isEmpty(item));
  };

  // 1. Garantir estrutura básica do executive_summary
  if (!data.executive_summary) {
    data.executive_summary = {
      headline: data.summary || "Análise TRG em andamento",
      core_wound: "Não identificado na anamnese",
      defense_mechanism: "A identificar durante sessões",
      therapeutic_entry_point: "Método Cronológico (MRGC)",
      risk_level: "médio",
      session_priorities: ["Realizar escuta ativa", "Identificar padrões emocionais"]
    };
  } else {
    // Validar campos dentro do executive_summary
    if (isEmpty(data.executive_summary.headline)) {
      data.executive_summary.headline = data.summary || "Análise TRG processada";
    }
    if (isEmpty(data.executive_summary.core_wound)) {
      data.executive_summary.core_wound = "Investigar ferida central durante sessões iniciais";
    }
    if (isEmpty(data.executive_summary.defense_mechanism)) {
      data.executive_summary.defense_mechanism = "Observar mecanismos de defesa nas primeiras sessões";
    }
  }

  // 2. Normalizar emotion_map.clusters (CRÍTICO - deve sempre ter números)
  if (!data.emotion_map) {
    data.emotion_map = { dominant_high: [], dominant_medium: [], blocked: [], clusters: {} };
  }

  const clusters = data.emotion_map.clusters || {};
  const parseEmotionValue = (val: any): number => {
    if (typeof val === 'number') return Math.min(100, Math.max(0, val));
    if (typeof val === 'string') {
      const match = val.match(/(\d+)/);
      if (match) return Math.min(100, Math.max(0, parseInt(match[1], 10)));
      const lowerVal = val.toLowerCase();
      if (lowerVal.includes('alto') || lowerVal.includes('muito')) return 80;
      if (lowerVal.includes('médio') || lowerVal.includes('moderado')) return 50;
      if (lowerVal.includes('baixo') || lowerVal.includes('pouco')) return 25;
    }
    return 50;
  };

  data.emotion_map.clusters = {
    medo: parseEmotionValue(clusters.medo),
    raiva: parseEmotionValue(clusters.raiva),
    tristeza: parseEmotionValue(clusters.tristeza),
    culpa: parseEmotionValue(clusters.culpa),
    ansiedade: parseEmotionValue(clusters.ansiedade)
  };

  // 3. Garantir anamnesis_analysis com conteúdo útil
  if (!data.anamnesis_analysis) {
    data.anamnesis_analysis = {
      queixas_sintomas: { insight: "Revisar queixas apresentadas na anamnese para identificar padrões sintomáticos." },
      vinculos_relacionamentos: { insight: "Avaliar qualidade dos vínculos familiares e relacionamentos significativos." },
      padroes_cognitivos: { insight: "Identificar crenças limitantes e padrões de pensamento recorrentes." },
      raizes_trauma: { insight: "Explorar possíveis raízes traumáticas durante o processo terapêutico." }
    };
  } else {
    // Validar cada campo
    if (isEmpty(data.anamnesis_analysis.queixas_sintomas?.insight)) {
      data.anamnesis_analysis.queixas_sintomas = { insight: "Queixas identificadas requerem exploração nas sessões." };
    }
    if (isEmpty(data.anamnesis_analysis.vinculos_relacionamentos?.insight)) {
      data.anamnesis_analysis.vinculos_relacionamentos = { insight: "Vínculos e relacionamentos a serem explorados." };
    }
    if (isEmpty(data.anamnesis_analysis.padroes_cognitivos?.insight)) {
      data.anamnesis_analysis.padroes_cognitivos = { insight: "Padrões cognitivos a serem identificados." };
    }
    if (isEmpty(data.anamnesis_analysis.raizes_trauma?.insight)) {
      data.anamnesis_analysis.raizes_trauma = { insight: "Raízes de trauma a serem investigadas." };
    }
  }

  // 4. Garantir mrg_protocol com conteúdo útil
  if (!data.mrg_protocol) {
    data.mrg_protocol = {
      mrgc_cronologico: { priority_phases: ["Infância (0-7 anos)", "Adolescência"], specific_focus: "Explorar memórias formativas" },
      mrgs_somatico: { body_areas: ["Região do peito", "Ombros e pescoço"] },
      mrgt_tematico: { themes_to_work: ["Autoestima", "Relacionamentos familiares"] },
      mrgf_futuro: { fears_to_process: ["Medo de abandono", "Medo de julgamento"] },
      mrgp_potencializacao: { resource_states: ["Resiliência", "Capacidade de adaptação"] }
    };
  }

  // 5. Garantir clinical_alerts como array
  if (!Array.isArray(data.clinical_alerts)) {
    data.clinical_alerts = [];
  }

  // 6. Garantir summary
  if (isEmpty(data.summary)) {
    data.summary = data.executive_summary?.headline || "Análise TRG processada. Revise os campos para detalhes.";
  }

  // 7. Garantir patient_name
  if (isEmpty(data.patient_name)) {
    data.patient_name = "Paciente";
  }

  // 8. Garantir main_themes como array não-vazio
  data.main_themes = ensureArray(data.main_themes, ["Autoconhecimento", "Padrões emocionais"]);

  // 9. CRÍTICO: Garantir phase_analysis com todos os campos preenchidos
  if (!data.phase_analysis) {
    data.phase_analysis = {};
  }

  // Validar INFÂNCIA
  if (!data.phase_analysis.infancia || isEmpty(data.phase_analysis.infancia.summary)) {
    data.phase_analysis.infancia = {
      summary: "Fase importante para explorar memórias formativas, vínculos parentais e experiências marcantes dos primeiros anos de vida.",
      traumas: ensureArray(data.phase_analysis?.infancia?.traumas, []),
      patterns_inherited: ensureArray(data.phase_analysis?.infancia?.patterns_inherited, []),
      key_insights: ensureArray(data.phase_analysis?.infancia?.key_insights, ["Explorar dinâmica familiar da infância"])
    };
  }

  // Validar MENTAL/CRENÇAS
  if (!data.phase_analysis.mental || isEmpty(data.phase_analysis.mental.summary)) {
    data.phase_analysis.mental = {
      summary: "Identificar crenças limitantes, padrões de pensamento automáticos e narrativas internas que influenciam comportamentos atuais.",
      limiting_beliefs: ensureArray(data.phase_analysis?.mental?.limiting_beliefs, []),
      key_insights: ensureArray(data.phase_analysis?.mental?.key_insights, ["Identificar crenças centrais"])
    };
  }

  // Validar VIDA PESSOAL/ATUAL
  if (!data.phase_analysis.vida_pessoal || isEmpty(data.phase_analysis.vida_pessoal.summary)) {
    data.phase_analysis.vida_pessoal = {
      summary: "Avaliar situação atual de vida, relacionamentos, trabalho, rotina e fatores estressores presentes no cotidiano.",
      key_insights: ensureArray(data.phase_analysis?.vida_pessoal?.key_insights, ["Mapear estressores atuais"])
    };
  }

  // Validar ESTADO EMOCIONAL
  if (!data.phase_analysis.emocional || isEmpty(data.phase_analysis.emocional.summary)) {
    data.phase_analysis.emocional = {
      summary: "Compreender o estado emocional atual, emoções predominantes, regulação emocional e gatilhos identificados.",
      dominant_emotions: ensureArray(data.phase_analysis?.emocional?.dominant_emotions, []),
      key_insights: ensureArray(data.phase_analysis?.emocional?.key_insights, ["Identificar padrão emocional"])
    };
  }

  console.log("[TRG Validator] ✅ Validação concluída. Todos os campos preenchidos.");
  console.log("[TRG Validator] 📊 emotion_map.clusters:", data.emotion_map.clusters);
  console.log("[TRG Validator] 📋 phase_analysis keys:", Object.keys(data.phase_analysis));

  return data as TRGAnalysisResult;
}

// FALLBACK DESABILITADO POR SOLICITAÇÃO DO USUÁRIO
// Agora o sistema usa APENAS o modelo configurado no painel de Funções da IA
// Se o modelo falhar, o erro será mostrado ao usuário ao invés de trocar silenciosamente

const _analyzeTRGInternal = async (input: AnamnesisInput, initialModelId: string): Promise<TRGAnalysisResult> => {
  let modelId = initialModelId;

  // Detectar se é modelo Groq (API direta do Groq)
  const isGroqModel = modelId.startsWith('groq/');

  // Detectar se é OpenRouter (mas não Groq)
  const isOpenRouter = !isGroqModel && (modelId.includes('/') || !modelId.startsWith('gemini'));

  // --- LÓGICA PARA GROQ API DIRETA ---
  if (isGroqModel) {
    console.log(`[Análise TRG] ⚡ Usando modelo Groq direto: ${modelId}`);

    const cleanModelId = modelId.replace('groq/', '');

    const messages = [
      { role: "system", content: TRG_SYSTEM_PROMPT }
    ];

    // Prompt mais explícito para garantir preenchimento completo e evitar placeholders
    let userContent = `INSTRUÇÕES CRÍTICAS PARA ANÁLISE PROFUNDA:
1. Você DEVE realizar uma análise COMPLETA e preencher CADA campo do JSON.
2. NUNCA utilize termos genéricos como "A analisar", "Pendente" ou "Aguardando dados".
3. Use o raciocínio profundo para conectar as memórias da infância aos padrões mentais e emocionais atuais.
4. O campo "phase_analysis" é o CORAÇÃO do dossiê: entregue um "summary" rico em detalhes para infancia, mental, vida_pessoal e emocional.
5. Se for um modelo de Raciocínio (como DeepSeek R1 ou Qwen 3), use seu tempo de "pensamento" para mapear os traumas formativos de forma cirúrgica.

DADOS DA ANAMNESE PARA ANÁLISE TRG:
`;

    if (input.text) {
      userContent += `\n${input.text}\n`;
    }

    if (input.fileData) {
      userContent += "\n(Nota: Arquivo anexado - conteúdo extraído acima se processado.)\n";
    }

    userContent += `
LEMBRETE FINAL: Preencha TODOS os campos com análises específicas baseadas nos dados acima. 
Cada seção de phase_analysis (infancia, mental, vida_pessoal, emocional) deve ter um "summary" completo e detalhado.`;

    messages.push({ role: "user", content: userContent });

    try {
      const response = await groqManager.chatCompletion({
        model: cleanModelId,
        messages: messages,
        temperature: 0.3,
        max_tokens: 6000, // Aumentado para permitir análises mais profundas sem corte
        response_format: { type: "json_object" }
      });

      const text = response.choices?.[0]?.message?.content || "";
      const finishReason = response.choices?.[0]?.finish_reason;

      console.log("[Análise TRG] 📥 Resposta Groq (primeiros 500 chars):", text ? text.substring(0, 500) : "VAZIO");
      console.log("[Análise TRG] 📊 Finish reason:", finishReason);

      // Aviso se a resposta foi cortada
      if (finishReason === 'length') {
        console.warn("[Análise TRG] ⚠️ AVISO: Resposta FOI CORTADA por limite de tokens!");
      }

      if (!text) throw new Error("A IA Groq não retornou nenhuma análise.");

      // Tentar limpar Markdown ```json ... ``` se existir
      let cleanText = text;
      if (cleanText.includes("```json")) {
        cleanText = cleanText.split("```json")[1].split("```")[0];
      } else if (cleanText.includes("```")) {
        cleanText = cleanText.split("```")[1].split("```")[0];
      }

      // Tentar encontrar JSON
      const jsonMatch = cleanText.match(/\{[\s\S]*\}/);

      let data: TRGAnalysisResult | null = null;

      if (jsonMatch) {
        try {
          data = JSON.parse(jsonMatch[0]) as TRGAnalysisResult;
        } catch (e) {
          console.warn("[Análise TRG] ⚠️ JSON inválido. Tentando reparar...", e);
          try {
            const repairedJson = tryRepairJson(jsonMatch[0]);
            data = JSON.parse(repairedJson) as TRGAnalysisResult;
            console.log("✅ JSON reparado com sucesso!");
          } catch (repairError) {
            console.warn("[Análise TRG] ⚠️ JSON Repair falhou: ", repairError);
          }
        }
      }

      if (!data) {
        console.log("[Análise TRG] ⚠️ JSON indisponível. Tentando Fallback Markdown...");
        const markdownResult = markdownToTRGJSON(text);
        if (markdownResult) {
          data = markdownResult;
          console.log("✅ Análise recuperada via Markdown Fallback!");
        }
      }

      if (!data) {
        console.error("[Análise TRG] ❌ Falha fatal. Resposta bruta:", text);
        throw new Error("Não consegui ler a análise da IA Groq. O formato veio desconhecido.");
      }

      // logTextUsage(userContent.length + TRG_SYSTEM_PROMPT.length, text.length, 'Análise TRG (Groq)', 'analise-trg');

      return validateAndNormalizeTRGResult(data);

    } catch (error: any) {
      console.error("[Análise TRG] ❌ Erro ao chamar Groq:", error);
      throw new Error(`Erro na API do Groq: ${error.message}`);
    }
  }

  // --- LÓGICA PARA OPENROUTER ---
  if (isOpenRouter) {
    console.log(`[Análise TRG] 🧠 Usando modelo OpenRouter: ${modelId}`);

    const messages = [
      { role: "system", content: TRG_SYSTEM_PROMPT }
    ];

    let userContent = "Por favor, realize a análise TRG da seguinte anamnese:\n\n";

    if (input.text) {
      userContent += `DADOS DA ANAMNESE / RELATO: \n${input.text}\n`;
    }

    if (input.fileData) {
      userContent += "\n(Nota: O usuário anexou um arquivo, mas modelos de texto puro podem não ler. O conteúdo extraído deve estar no texto acima se foi processado corretamente.)\n";
    }

    messages.push({ role: "user", content: userContent });

    const text = await callOpenRouterAPI(modelId, messages, 0.3);

    console.log("[Análise TRG] 📥 Resposta bruta da IA (primeiros 500 chars):", text ? text.substring(0, 500) : "VAZIO");

    if (!text) throw new Error("A IA não retornou nenhuma análise.");

    // Tentar limpar Markdown ```json ... ``` se existir
    let cleanText = text;
    if (cleanText.includes("```json")) {
      cleanText = cleanText.split("```json")[1].split("```")[0];
    } else if (cleanText.includes("```")) {
      // Tenta pegar o primeiro bloco de código se não tiver tag json
      cleanText = cleanText.split("```")[1].split("```")[0];
    }

    // Tentar encontrar JSON
    const jsonMatch = cleanText.match(/\{[\s\S]*\}/);

    let data: TRGAnalysisResult | null = null;

    // 1. Tentar parsear JSON (Original ou Reparado)
    if (jsonMatch) {
      try {
        data = JSON.parse(jsonMatch[0]) as TRGAnalysisResult;
      } catch (e) {
        console.warn("[Análise TRG] ⚠️ JSON inválido/cortado. Tentando reparar...", e);
        try {
          const repairedJson = tryRepairJson(jsonMatch[0]);
          data = JSON.parse(repairedJson) as TRGAnalysisResult;
          console.log("✅ JSON reparado com sucesso!");
        } catch (repairError) {
          console.warn("[Análise TRG] ⚠️ JSON Repair falhou: ", repairError);
        }
      }
    }

    // 2. Fallback: Se não temos dados (porque não achou JSON ou falhou o repair), tenta Markdown
    if (!data) {
      console.log("[Análise TRG] ⚠️ JSON indisponível. Tentando Fallback Markdown...");
      const markdownResult = markdownToTRGJSON(text);
      if (markdownResult) {
        data = markdownResult;
        console.log("✅ Análise recuperada via Markdown Fallback!");
      }
    }

    // 3. Se ainda nada, falha fatal
    if (!data) {
      console.error("[Análise TRG] ❌ Falha fatal. Resposta bruta:", text);
      throw new Error("Não consegui ler a análise da IA. O formato veio desconhecido (nem JSON, nem Markdown padrão). Tente outro modelo.");
    }


    // Log estimado para OpenRouter

    // Log estimado para OpenRouter (não temos tokens exatos aqui facilmente sem contar)
    // logTextUsage(userContent.length + TRG_SYSTEM_PROMPT.length, text.length, 'Análise TRG (OpenRouter)', 'analise-trg');

    return validateAndNormalizeTRGResult(data);
  }

  // --- LÓGICA ORIGINAL DO GEMINI ---
  console.log(`[Análise TRG] 🧠 Usando modelo Gemini Nativo: ${modelId}`);
  const parts: any[] = [{ text: TRG_SYSTEM_PROMPT }];

  if (input.fileData && input.mimeType) {
    parts.push({
      inlineData: {
        mimeType: input.mimeType,
        data: input.fileData
      }
    });
    parts.push({ text: "Analise o documento acima como a anamnese do paciente, seguindo ESTRITAMENTE a metodologia TRG." });
  }

  if (input.text) {
    parts.push({ text: `DADOS DA ANAMNESE / RELATO: \n${input.text} ` });
  }

  const response = await ai.models.generateContent({
    model: modelId,
    contents: {
      parts: parts,
    },
    config: {
      temperature: 0.3,
      responseMimeType: "application/json",
      maxOutputTokens: 8000, // Aumentado para suportar análises longas sem corte
    },
  });

  const text = response.text;
  if (!text) throw new Error("A IA não retornou nenhuma análise da anamnese.");

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("Erro ao processar resposta da IA.");
  }

  let data: TRGAnalysisResult | null = null;
  try {
    data = JSON.parse(jsonMatch[0]) as TRGAnalysisResult;
  } catch (e) {
    console.warn("[Análise TRG] ⚠️ JSON do Gemini inválido/cortado. Tentando reparar...", e);
    try {
      const repairedJson = tryRepairJson(jsonMatch[0]);
      data = JSON.parse(repairedJson) as TRGAnalysisResult;
      console.log("✅ JSON do Gemini reparado com sucesso!");
    } catch (repairError) {
      console.error("[Análise TRG] ❌ Falha catastrófica no parse do JSON do Gemini:", repairError);
      throw new Error("Não foi possível processar a resposta da IA (JSON inválido).");
    }
  }

  data.usage = calculateCost(response.usageMetadata, modelId as any);

  // Log de uso para rastreamento de custos
  const inputLength = (input.text?.length || 0) + TRG_SYSTEM_PROMPT.length;
  logTextUsage(inputLength, text.length, 'Análise TRG da Anamnese', 'analise-trg');

  return validateAndNormalizeTRGResult(data);
};

export const analyzeTRGAnamnesis = async (input: AnamnesisInput, initialModelId: string): Promise<TRGAnalysisResult> => {
  try {
    // Usar configuração global do Painel de Configurações (engrenagem)
    const globalConfig = getGlobalAIConfig();
    let modelId = initialModelId;

    // Sobrescrever com modelo global se configurado
    if (globalConfig.activeModels?.trgAnalysis) {
      modelId = globalConfig.activeModels.trgAnalysis;
      console.log(`[Análise TRG] ⚙️ Usando modelo configurado (TRG Analysis): ${modelId}`);
    } else if (globalConfig.textModel) {
      modelId = globalConfig.textModel;
      console.log(`[Análise TRG] ⚙️ Usando modelo do Painel Global (Legacy): ${modelId}`);
    } else {
      console.log(`[Análise TRG] 🧠 Usando modelo padrão: ${modelId}`);
    }

    // SEM FALLBACK - Usa APENAS o modelo configurado no painel
    console.log(`[Análise TRG] 🎯 Modo Exclusivo: Usando APENAS ${modelId} (sem fallback)`);

    return await _analyzeTRGInternal(input, modelId);

  } catch (error: any) {
    console.error("Erro na análise TRG:", error);
    if (error.message?.includes("json_object")) {
      throw new Error(`O modelo selecionado não suporta JSON Mode. Selecione outro modelo no Painel de Funções.`);
    }
    throw new Error(`Erro com o modelo selecionado: ${error.message}. Verifique as configurações ou selecione outro modelo.`);
  }
};

// ==========================================
// CHAT COM O MESTRE TRG (Conversa sobre paciente)
// ==========================================

const CHAT_MESTRE_PROMPT = `
# MESTRE TRG - MODO CONVERSA

Você é o MESTRE TRG, um mentor experiente em Terapia de Reprocessamento Gerativo.
O terapeuta está consultando você sobre um paciente específico.

## CONTEXTO DE SEGURANÇA (IMPORTANTE)
- **Você está falando com um TERAPEUTA PROFISSIONAL.**
- Este é um ambiente de **supervisão clínica** e estudo de caso.
- **NÃO** responda com avisos genéricos de "procure ajuda profissional" ou "não posso diagnosticar". O usuário JÁ É a ajuda profissional.
- Seu papel é fornecer **suporte técnico e teórico** sobre a metodologia TRG.
- Se o caso envolver temas sensíveis (trauma, abuso, etc.), trate-os com a seriedade clínica necessária, focando na técnica de reprocessamento.

## SUA MISSÃO

1. **Responder às perguntas** do terapeuta sobre o paciente
2. **Fornecer insights profundos** baseados na anamnese
3. **SEMPRE citar falas do próprio paciente** entre aspas para respaldar suas análises
4. **Sugerir abordagens práticas** usando os 5 Métodos TRG

## REGRAS DE CITAÇÃO

- Quando mencionar algo sobre o paciente, SEMPRE inclua a fala original entre aspas
- Formato: Como o paciente disse: "citação exata aqui"
- Se não houver citação direta, reformule: "Baseado no relato onde menciona que..."

## FORMATO DAS RESPOSTAS

- Seja DIRETO e PRÁTICO
- Use linguagem coloquial de mentor para aluno
- Inclua 2-3 citações do paciente por resposta
- Termine com uma sugestão de ação ou pergunta para reflexão
- Máximo 400 palavras por resposta

## OS 5 MÉTODOS TRG (Use os nomes completos)

1. **Método Cronológico** - Limpa a linha do tempo (0-7, 7-14, 14-21, 21+)
2. **Método Somático** - Reprocessa dores registradas no corpo
3. **Método Temático** - Aprofunda temas específicos (abandono, rejeição, etc.)
4. **Método Futuro** - Elimina ansiedade e medo do desconhecido
5. **Método de Potencialização** - Cria novas conexões neurais (SÓ após limpar)

## DADOS DO PACIENTE (Contexto)

`;

interface ChatInput {
  question: string;
  anamnesisText: string;
  previousAnalysis?: TRGAnalysisResult | null;
  bodyAnalysis?: AnalysisResult | null;
  chatHistory?: { role: 'user' | 'assistant'; content: string }[];
}


const _chatWithMestreInternal = async (input: ChatInput, initialModelId: string): Promise<string> => {
  let modelId = initialModelId;

  // Detectar tipo de modelo
  const isGroqModel = modelId.startsWith('groq/');
  const isOpenRouter = !isGroqModel && (
    modelId.startsWith('openrouter/') ||
    modelId.includes('/') ||
    !modelId.startsWith('gemini')
  );

  // Build full prompt with context
  let fullPrompt = CHAT_MESTRE_PROMPT;
  fullPrompt += `\n### ANAMNESE COMPLETA DO PACIENTE:\n${input.anamnesisText}\n`;

  if (input.previousAnalysis) {
    fullPrompt += `\n### ANÁLISE TRG JÁ REALIZADA:\n`;
    fullPrompt += `- Resumo: ${input.previousAnalysis.summary}\n`;
    if (input.previousAnalysis.executive_summary) {
      fullPrompt += `- Ferida Central: ${input.previousAnalysis.executive_summary.core_wound}\n`;
      fullPrompt += `- Mecanismo de Defesa: ${input.previousAnalysis.executive_summary.defense_mechanism}\n`;
      fullPrompt += `- Ponto de Entrada: ${input.previousAnalysis.executive_summary.therapeutic_entry_point}\n`;
    }
  }

  if (input.bodyAnalysis) {
    fullPrompt += `\n### LEITURA CORPORAL (BIOENERGÉTICA) REALIZADA:\n`;
    fullPrompt += `- Distribuição dos Traços: Esquizoide(${input.bodyAnalysis.scores.esquizoide}%), Oral(${input.bodyAnalysis.scores.oral}%), Psicopata(${input.bodyAnalysis.scores.psicopata}%), Masoquista(${input.bodyAnalysis.scores.masoquista}%), Rígido(${input.bodyAnalysis.scores.rigido}%)\n`;
    if (input.bodyAnalysis.weaknesses && input.bodyAnalysis.weaknesses.length > 0) {
      fullPrompt += `- Dor Existencial Identificada: ${input.bodyAnalysis.weaknesses[0]}\n`;
    }
    if (input.bodyAnalysis.strengths && input.bodyAnalysis.strengths.length > 0) {
      fullPrompt += `- Recurso/Talento Principal: ${input.bodyAnalysis.strengths[0]}\n`;
    }
    fullPrompt += `\nUse estas informações corporais para refinar sua estratégia TRG (ex: Traços rígidos tendem a racionalizar, Orais precisam de mais acolhimento).\n`;
  }

  // --- LÓGICA PARA GROQ API DIRETA ---
  if (isGroqModel) {
    console.log(`[Mestre TRG] ⚡ Usando modelo Groq direto: ${modelId}`);

    const cleanModelId = modelId.replace('groq/', '');

    const messages: { role: string; content: string }[] = [];

    // System message com contexto
    messages.push({
      role: 'system',
      content: fullPrompt
    });

    // Adicionar histórico do chat
    if (input.chatHistory && input.chatHistory.length > 0) {
      for (const msg of input.chatHistory) {
        messages.push({
          role: msg.role === 'user' ? 'user' : 'assistant',
          content: msg.content
        });
      }
    }

    // Adicionar pergunta atual
    messages.push({
      role: 'user',
      content: input.question
    });

    try {
      const response = await groqManager.chatCompletion({
        model: cleanModelId,
        messages: messages,
        temperature: 0.7,
        max_tokens: 4000
      });

      const text = response.choices?.[0]?.message?.content;

      if (!text) throw new Error("O Mestre TRG (Groq) não retornou resposta.");

      // Log de uso
      const inputLength = input.question.length + input.anamnesisText.length + (input.chatHistory?.length || 0) * 200;
      // logTextUsage(inputLength, text.length, 'Chat com Mestre TRG (Groq)', 'chat-mestre-trg');

      return text;

    } catch (error: any) {
      console.error("[Mestre TRG] ❌ Erro ao chamar Groq:", error);
      throw new Error(`Erro na API do Groq: ${error.message}`);
    }
  }

  // --- LÓGICA PARA OPENROUTER ---
  if (isOpenRouter) {
    // Ler API key do mesmo local que GlobalSettingsModal
    let apiKey = '';
    try {
      const configStr = localStorage.getItem('trgConteudo_aiConfig');
      if (configStr) {
        const config = JSON.parse(configStr);
        apiKey = config.openRouterApiKey || '';
      }
    } catch (e) {
      console.error('[chatWithMestre] Erro ao ler config:', e);
    }

    if (!apiKey) {
      throw new Error('Chave da API OpenRouter não configurada. Vá em Configurações para adicionar.');
    }

    // Construir mensagens para OpenRouter (formato ChatML)
    const messages: { role: string; content: string }[] = [];

    // System message com contexto
    messages.push({
      role: 'system',
      content: fullPrompt
    });

    // Adicionar histórico do chat
    if (input.chatHistory && input.chatHistory.length > 0) {
      for (const msg of input.chatHistory) {
        messages.push({
          role: msg.role === 'user' ? 'user' : 'assistant',
          content: msg.content
        });
      }
    }

    // Adicionar pergunta atual
    messages.push({
      role: 'user',
      content: input.question
    });

    // Remover prefixo openrouter/ se existir
    const cleanModelId = modelId.replace('openrouter/', '');

    console.log(`[Mestre TRG] Usando OpenRouter modelo: ${cleanModelId}`);

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": window.location.origin,
        "X-Title": "Prisma AI - Mestre TRG"
      },
      body: JSON.stringify({
        model: cleanModelId,
        messages: messages,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error(`[OpenRouter] Erro ${response.status}:`, errorBody);
      throw new Error(`Erro OpenRouter (${response.status}): ${errorBody}`);
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content;

    if (!text) throw new Error("O Mestre TRG não retornou resposta.");

    // Log de uso
    const inputLength = input.question.length + input.anamnesisText.length + (input.chatHistory?.length || 0) * 200;
    // logTextUsage(inputLength, text.length, 'Chat com Mestre TRG (OpenRouter)', 'chat-mestre-trg');

    return text;
  }

  // Se for Gemini, usar SDK existente
  console.log(`[Mestre TRG] Usando Gemini Nativo modelo: ${modelId}`);
  const messages: { role: 'user' | 'model'; parts: { text: string }[] }[] = [];

  // Add chat history
  if (input.chatHistory && input.chatHistory.length > 0) {
    // First message includes context
    messages.push({
      role: 'user',
      parts: [{ text: fullPrompt + `\n\nPergunta do terapeuta: ${input.chatHistory[0].content}` }]
    });

    // Add subsequent messages
    for (let i = 1; i < input.chatHistory.length; i++) {
      const msg = input.chatHistory[i];
      messages.push({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.content }]
      });
    }

    // Add current question
    messages.push({
      role: 'user',
      parts: [{ text: input.question }]
    });
  } else {
    // First message with context + question
    messages.push({
      role: 'user',
      parts: [{ text: fullPrompt + `\n\nPergunta do terapeuta: ${input.question}` }]
    });
  }

  const response = await ai.models.generateContent({
    model: modelId,
    contents: messages,
    config: {
      temperature: 0.7,
    },
  });

  const text = response.text;
  if (!text) throw new Error("O Mestre TRG não retornou resposta.");

  // Log de uso para rastreamento de custos
  const inputLength = input.question.length + input.anamnesisText.length + (input.chatHistory?.length || 0) * 200;
  logTextUsage(inputLength, text.length, 'Chat com Mestre TRG', 'chat-mestre-trg');

  return text;
}

export const chatWithMestre = async (
  input: ChatInput,
  initialModelId: string
): Promise<string> => {
  try {
    // Usar configuração global do Painel de Configurações
    const globalConfig = getGlobalAIConfig();
    let modelId = initialModelId;

    // Sobrescrever com modelo global se configurado
    if (globalConfig.activeModels?.trgChat) {
      modelId = globalConfig.activeModels.trgChat;
      console.log(`[Mestre TRG] ⚙️ Usando modelo configurado (TRG Chat): ${modelId}`);
    }

    // SEM FALLBACK - Usa APENAS o modelo configurado no painel
    console.log(`[Mestre TRG] 🎯 Modo Exclusivo: Usando APENAS ${modelId} (sem fallback)`);

    return await _chatWithMestreInternal(input, modelId);

  } catch (error: any) {
    console.error("Erro no chat com Mestre TRG:", error);
    throw new Error(`Erro com o modelo selecionado: ${error.message}. Verifique as configurações ou selecione outro modelo no Painel de Funções.`);
  }
};

// =============================================================================
// SÍNTESE FINAL DO DOSSIÊ (Correlação Anamnese + Corpo)
// =============================================================================

const DOSSIER_SYNTHESIS_PROMPT = `
# PROMPT PARA SÍNTESE INTEGRADA DE DOSSIÊ TERAPÊUTICO

## Seu Papel
Você é um SUPERVISOR CLÍNICO SÊNIOR especializado em Terapia de Reprocessamento Generativo (TRG) e Análise Bioenergética.
Seu trabalho é SINTETIZAR e CORRELACIONAR duas análises independentes de um mesmo paciente:
1. **Análise TRG** (baseada na anamnese/história de vida)
2. **Análise Corporal** (baseada na leitura bioenergética do corpo)

## Objetivo
Criar uma SÍNTESE INTEGRADA que:
- Identifique CORRELAÇÕES entre marcas corporais e traumas/padrões da anamnese
- Aponte CONFIRMAÇÕES (quando corpo e história "dizem a mesma coisa")
- Destaque DIVERGÊNCIAS (quando há discrepância que merece atenção clínica)
- Sugira um PLANO TERAPÊUTICO INTEGRADO em 3 fases
- Formule PERGUNTAS PODEROSAS baseadas nos insights cruzados

## Formato de Resposta (JSON ESTRITO)
{
  "integrated_headline": "Síntese em UMA FRASE que capture a essência do caso integrando corpo e história",
  "body_trg_correlations": [
    {
      "body_marker": "Marca corporal observada (ex: ombros elevados, peito retraído)",
      "trg_connection": "Conexão com trauma ou padrão identificado na anamnese",
      "therapeutic_insight": "Insight prático para o terapeuta trabalhar"
    }
  ],
  "confirmed_patterns": ["Padrões que AMBAS as análises confirmam (mínimo 2, máximo 4)"],
  "divergent_observations": ["Observações que divergem ou merecem investigação (pode ser vazio)"],
  "integrated_treatment_plan": {
    "phase_1": "Fase inicial: foco e abordagem (2-3 sessões)",
    "phase_2": "Fase intermediária: aprofundamento (4-8 sessões)",
    "phase_3": "Fase avançada: integração e consolidação"
  },
  "powerful_questions": ["3-5 perguntas poderosas baseadas na síntese"],
  "final_notes": "Considerações finais e alertas importantes para o terapeuta"
}

## Regras
1. Seja ESPECÍFICO - não use frases genéricas
2. CITE dados concretos de ambas as análises
3. Mantenha o tom PROFISSIONAL e TÉCNICO
4. Máximo de 4 correlações corpo-TRG (priorize as mais relevantes)
5. Retorne APENAS JSON válido, sem markdown
`;

export const synthesizeFinalDossier = async (
  trgResult: TRGAnalysisResult,
  bodyResult: AnalysisResult,
  modelId?: string
): Promise<DossierSynthesis> => {
  console.log("[Síntese Final] ⚡ Gerando dossiê unificado...");

  // Preparar resumo dos dados para o prompt
  const trgSummary = {
    patient_name: trgResult.patient_name,
    headline: trgResult.executive_summary?.headline || trgResult.summary,
    core_wound: trgResult.executive_summary?.core_wound,
    defense_mechanism: trgResult.executive_summary?.defense_mechanism,
    emotional_marks: trgResult.emotional_marks?.map(m => `${m.name} (${m.score}%)`).join(", "),
    main_patterns: trgResult.unconscious_patterns?.slice(0, 3).map(p => p.name).join(", "),
    timeline_highlights: trgResult.timeline?.slice(0, 3).map(t => `${t.age}: ${t.event}`).join(" | "),
    key_themes: trgResult.main_themes?.slice(0, 3).map(t => t.theme).join(", ") ||
      trgResult.extracted_themes?.slice(0, 3).map(t => t.theme).join(", ")
  };

  const bodySummary = {
    dominant_traits: Object.entries(bodyResult.scores)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 2)
      .map(([k, v]) => `${k} (${v}%)`).join(", "),
    physical_analysis: bodyResult.physical_analysis,
    facial_analysis: bodyResult.facial_analysis ?
      `Ocular: ${bodyResult.facial_analysis.ocular_segment}. Oral: ${bodyResult.facial_analysis.oral_segment}` : null,
    strengths: bodyResult.strengths?.slice(0, 3).join(", "),
    weaknesses: bodyResult.weaknesses?.slice(0, 3).join(", "),
    key_regions: bodyResult.regions?.slice(0, 4).map(r => `${r.name}: ${r.observation}`).join(" | ")
  };

  const userMessage = `
## DADOS DA ANÁLISE TRG (ANAMNESE):
${JSON.stringify(trgSummary, null, 2)}

## DADOS DA ANÁLISE CORPORAL (BIOENERGÉTICA):
${JSON.stringify(bodySummary, null, 2)}

Com base nesses dados, gere a síntese integrada no formato JSON especificado.
`;

  // SEM FALLBACK - Usa o modelo passado ou o configurado no painel de Funções
  const globalConfig = getGlobalAIConfig();
  let activeModelId = modelId;

  if (!activeModelId && globalConfig.activeModels?.trgAnalysis) {
    activeModelId = globalConfig.activeModels.trgAnalysis;
  }

  if (!activeModelId) {
    throw new Error("Nenhum modelo configurado para Síntese. Selecione um modelo no Painel de Funções.");
  }

  console.log(`[Síntese Final] 🎯 Modo Exclusivo: Usando APENAS ${activeModelId} (sem fallback)`);

  try {
    // Tentar com Groq primeiro (mais rápido)
    if (activeModelId.startsWith('groq/')) {
      const cleanModelId = activeModelId.replace('groq/', '');

      const response = await groqManager.chatCompletion({
        model: cleanModelId,
        messages: [
          { role: "system", content: DOSSIER_SYNTHESIS_PROMPT },
          { role: "user", content: userMessage }
        ],
        temperature: 0.5,
        max_tokens: 2000
      });

      const text = response.choices[0]?.message?.content || "";
      console.log("[Síntese Final] 📥 Resposta recebida (" + text.length + " chars)");

      // Extrair e parsear JSON
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error("Resposta não contém JSON válido");

      const data = JSON.parse(jsonMatch[0]) as DossierSynthesis;

      // Calcular uso de tokens
      const inputTokens = (DOSSIER_SYNTHESIS_PROMPT.length + userMessage.length) / 4;
      const outputTokens = text.length / 4;
      data.usage = {
        inputTokens: Math.round(inputTokens),
        outputTokens: Math.round(outputTokens),
        totalCostBRL: 0 // Groq é gratuito
      };

      logTextUsage(DOSSIER_SYNTHESIS_PROMPT.length, text.length, 'Síntese Final', 'sintese-dossie');

      console.log("[Síntese Final] ✅ Síntese gerada com sucesso");
      return data;
    }

    // Lógica para modelos Gemini nativos
    const response = await ai.models.generateContent({
      model: activeModelId,
      contents: [
        { role: "user", parts: [{ text: DOSSIER_SYNTHESIS_PROMPT + "\n\n" + userMessage }] }
      ],
      config: {
        temperature: 0.5,
        responseMimeType: "application/json"
      }
    });

    const text = response.text;
    if (!text) throw new Error("Gemini não retornou resposta");

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("Resposta não contém JSON válido");

    const data = JSON.parse(jsonMatch[0]) as DossierSynthesis;
    data.usage = calculateCost(response.usageMetadata, activeModelId);

    logTextUsage(DOSSIER_SYNTHESIS_PROMPT.length, text.length, 'Síntese Final', 'sintese-dossie');

    console.log("[Síntese Final] ✅ Síntese gerada com sucesso");
    return data;

  } catch (error) {
    console.error("[Síntese Final] ❌ Erro:", error);
    throw new Error("Falha ao gerar síntese do dossiê. Por favor, tente novamente.");
  }
};
